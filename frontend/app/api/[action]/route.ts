import { NextRequest, NextResponse } from "next/server";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import sharp from "sharp";
import sanitize from "sanitize-html";
import {
  db,
  session,
  atomic,
  hash,
  root,
  catalog,
  saveRequest,
} from "@/lib/db";

const str = (n: number) => z.string().trim().min(1).max(n);
const slug = str(70).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const number = z.coerce.number().int().nonnegative().max(1e9);
const base = { slug, version: number, image: number };
const schemas = {
  product: z.object({
    ...base,
    name: str(100),
    category: z.enum(["rings", "earrings", "necklaces"]),
    collection: slug,
    text: str(4000),
    price: number.min(1),
    stock: number.max(100000),
    opts: z.string().max(500),
    published: z.boolean(),
  }),
  story: z.object({
    ...base,
    title: str(150),
    category: str(80),
    excerpt: str(600),
    content: str(30000),
    published: z.boolean(),
  }),
  collection: z.object({ ...base, name: str(100), text: str(1500) }),
  settings: z.object({
    version: number,
    slug: z.literal("site"),
    brand: str(20),
    title: str(60),
    description: str(250),
    index: z.boolean(),
    headline: str(60),
    intro: str(120),
    about: str(3000),
  }),
};
class Conflict extends Error {}
const conflict = () => {
  throw new Conflict();
};
function save(kind: keyof typeof schemas, input: object) {
  const doc = schemas[kind].parse(input),
    c = db();
  if (
    "image" in doc &&
    doc.image > 12 &&
    !c
      .prepare("SELECT 1 FROM media WHERE private=0 AND id=?")
      .get(doc.image - 100)
  )
    conflict();
  const { version, ...fields } = doc;
  let body: object = fields;
  if (kind === "product") {
    const doc = schemas.product.parse(input);
    const { items, collections } = catalog(true);
    if (!collections.some((x) => x.slug === doc.collection)) conflict();
    const id =
      items.find((p) => p.slug === doc.slug)?.id ??
      Math.max(0, ...items.map((p) => p.id)) + 1;
    body = {
      ...fields,
      id,
      type: { rings: "انگشتر", necklaces: "گردنبند", earrings: "گوشواره" }[
        doc.category
      ],
      opts: [
        ...new Set(
          doc.opts
            .split(/[,،]/)
            .map((s) => s.trim())
            .filter(Boolean),
        ),
      ],
    };
  }
  if ("content" in doc) {
    const content = sanitize(doc.content, {
      allowedTags: [
        "p",
        "strong",
        "h2",
        "h3",
        "ul",
        "ol",
        "li",
        "br",
        "table",
        "thead",
        "tbody",
        "tr",
        "th",
        "td",
        "em",
      ],
      allowedAttributes: {},
    });
    if (!content.trim()) conflict();
    body = { ...fields, content };
  }
  const result = version
    ? c
        .prepare(
          "UPDATE docs SET body=?,version=version+1 WHERE kind=? AND slug=? AND version=?",
        )
        .run(JSON.stringify(body), kind, doc.slug, version)
    : c
        .prepare("INSERT OR IGNORE INTO docs(kind,slug,body) VALUES(?,?,?)")
        .run(kind, doc.slug, JSON.stringify(body));
  if (!result.changes) conflict();
}
const who = { name: str(70), email: z.string().trim().email().max(254) };
const order = z.object({
  ...who,
  key: z.string().uuid(),
  lines: z
    .array(
      z.object({
        id: number,
        qty: number.min(1).max(99),
        price: number,
        opt: z.string().max(500),
      }),
    )
    .min(1)
    .max(100),
});
function reserve(input: object) {
  const { key, lines, ...customer } = order.parse(input);
  const fingerprint = hash(JSON.stringify([key, customer, lines]));
  const c = db(),
    prior = c
      .prepare("SELECT id FROM inbox WHERE requestHash=?")
      .get(fingerprint);
  if (prior) return prior.id;
  const { items } = catalog();
  const rows = lines.map((l) => {
    const p = items.find((p) => p.id === l.id);
    if (
      !p ||
      p.price !== l.price ||
      p.stock < l.qty ||
      !(p.opts.length ? p.opts.includes(l.opt) : l.opt === "")
    )
      throw new Conflict();
    p.stock -= l.qty;
    c.prepare(
      "UPDATE docs SET body=json_set(body,'$.stock',?),version=version+1 WHERE kind='product' AND slug=?",
    ).run(p.stock, p.slug);
    return { ...l, name: p.name, price: p.price };
  });
  return saveRequest(
    "order",
    {
      ...customer,
      lines: rows,
      total: rows.reduce((s, l) => s + l.price * l.qty, 0),
    },
    null,
    fingerprint,
  );
}
async function convert(file: FormDataEntryValue | null) {
  if (!file || (file instanceof File && !file.size)) return null;
  if (!(file instanceof File) || file.size > 5242880) throw new Error();
  const img = sharp(Buffer.from(await file.arrayBuffer()), {
    limitInputPixels: 20000000,
  });
  const meta = await img.metadata();
  if (!["jpeg", "webp", "png"].includes(meta.format)) throw new Error();
  return img
    .rotate()
    .resize(1800, 1800, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86 })
    .toBuffer();
}
function limit(bucket: string, max: number) {
  const c = db(),
    now = Date.now();
  c.prepare("DELETE FROM limits WHERE expires<=?").run(now);
  const row = c
    .prepare(
      "INSERT INTO limits VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1 RETURNING count",
    )
    .get(bucket, now + 60000)!;
  return Number(row.count) > max;
}
const fail = (status: number, error: string) =>
  NextResponse.json({ error }, { status });
const ok = (id: unknown = null) => NextResponse.json({ ok: true, id });
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ action: string }> },
) {
  const { action } = await params;
  const origin = req.headers.get("origin");
  if (
    !origin ||
    ![
      "https://" + req.headers.get("host"),
      "http://" + req.headers.get("host"),
    ].includes(origin) ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return fail(403, "مبدأ نامعتبر");
  const token = await session();
  if (!["login", "inquiry", "order"].includes(action) && !token)
    return fail(401, "ابتدا وارد شوید");
  if (!token && limit(action, action === "login" ? 8 : 60))
    return fail(429, "یک دقیقه دیگر تلاش کنید");
  const size = Number(req.headers.get("content-length"));
  if (
    !size ||
    size > (["inquiry", "upload"].includes(action) ? 5400000 : 180000)
  )
    return fail(413, "حجم درخواست مجاز نیست");
  try {
    const form = await req.formData(),
      input = Object.fromEntries(form),
      c = db();
    if (action === "login") {
      const file = join(root, "admin.json");
      if (!existsSync(file)) return fail(503, "حساب مدیر پیکربندی نشده است");
      const { salt, digest } = JSON.parse(readFileSync(file, "utf8"));
      if (
        !timingSafeEqual(
          scryptSync(str(200).parse(input.password), salt, 64),
          Buffer.from(digest, "hex"),
        )
      )
        return fail(401, "رمز نادرست است");
      const secret = randomBytes(32).toString("hex"),
        res = ok();
      c.prepare("DELETE FROM sessions WHERE expires<?").run(Date.now());
      c.prepare("INSERT INTO sessions VALUES (?,?)").run(
        hash(secret),
        Date.now() + 28800000,
      );
      res.cookies.set("nava-admin", secret, {
        httpOnly: true,
        sameSite: "strict",
        secure:
          origin.startsWith("https:") ||
          !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin),
        maxAge: 28800,
        path: "/",
      });
      return res;
    }
    if (action === "logout") {
      c.prepare("DELETE FROM sessions WHERE token=?").run(token);
      const res = ok();
      res.cookies.delete("nava-admin");
      return res;
    }
    if (action === "order")
      return ok(
        atomic(() =>
          reserve({ ...input, lines: JSON.parse(String(input.lines)) }),
        ),
      );
    if (action === "inquiry" || action === "upload") {
      const bytes = await convert(form.get("image"));
      return atomic(() => {
        const privateFile = action === "inquiry";
        const id = bytes
          ? Number(
              c
                .prepare(
                  "INSERT INTO media(private,caption,bytes) VALUES(?,?,?)",
                )
                .run(
                  +privateFile,
                  privateFile ? "" : str(120).parse(input.caption),
                  bytes,
                ).lastInsertRowid,
            )
          : null;
        if (!privateFile) {
          if (!id) throw new Error();
          return ok(id + 100);
        }
        const data = z
          .object({ ...who, subject: str(100), message: str(5000) })
          .parse(input);
        return ok(
          saveRequest(
            "inquiry",
            data,
            id,
            hash(JSON.stringify([data, randomBytes(16)])),
          ),
        );
      });
    }
    if (action === "save") {
      const kind = z
        .enum(["settings", "product", "story", "collection"])
        .parse(input.kind);
      atomic(() =>
        save(kind, {
          ...input,
          index: form.has("index"),
          published: form.has("published"),
        }),
      );
      return ok();
    }
    if (action === "status") {
      const id = z.string().uuid().parse(input.id),
        status = z
          .enum(["new", "processing", "done", "cancelled"])
          .parse(input.status);
      atomic(() => {
        const row = c.prepare("SELECT * FROM inbox WHERE id=?").get(id);
        if (!row || row.status === "cancelled") throw new Conflict();
        if (status === "cancelled" && row.kind === "order") {
          for (const line of JSON.parse(String(row.payload)).lines)
            c.prepare(
              "UPDATE docs SET body=json_set(body,'$.stock',json_extract(body,'$.stock')+?),version=version+1 WHERE kind='product' AND json_extract(body,'$.id')=?",
            ).run(line.qty, line.id);
        }
        c.prepare("UPDATE inbox SET status=? WHERE id=?").run(status, id);
      });
      return ok();
    }
    if (action === "remove") {
      const id = number.parse(input.image);
      if (
        id <= 100 ||
        c
          .prepare("SELECT 1 FROM docs WHERE json_extract(body,'$.image')=?")
          .get(id)
      )
        throw new Conflict();
      c.prepare("DELETE FROM media WHERE private=0 AND id=?").run(id - 100);
      return ok();
    }
    return fail(404, "یافت نشد");
  } catch (e) {
    if (e instanceof Conflict)
      return fail(
        409,
        action === "order"
          ? "موجودی، قیمت یا گزینه‌ها تغییر کرده‌اند. صفحه را تازه کنید."
          : "اطلاعات تغییر کرده، تکراری یا در حال استفاده است. صفحه را تازه کنید.",
      );
    return fail(400, "اطلاعات یا فایل را بررسی کنید.");
  }
}
