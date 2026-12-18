import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import seed from "@/data.json";
export const root = process.env.NAVA_DATA || join(process.cwd(), ".data");
const settings = {
  brand: "NAVA",
  title: "نوا",
  description: "استودیوی زیورآلات دست‌ساز نوا",
  index: false,
  headline: "رقصِ منحنی‌ها",
  intro: "زیورآلات دست‌ساز از مجموعه‌ی سیال",
  about:
    "طراحی هر قطعه را با یک خط شروع می‌کنیم. گاهی آن خط روی کاغذ به یک شمسه می‌رسد و گاهی با پیچش یک نوار فلزی به حلقه تبدیل می‌شود.",
};
let connection: DatabaseSync | undefined;
export function db() {
  if (connection) return connection;
  mkdirSync(root, { recursive: true, mode: 0o700 });
  const c = new DatabaseSync(join(root, "shop.sqlite"));
  c.exec(`PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS docs(kind TEXT,slug TEXT,body TEXT NOT NULL,version INTEGER DEFAULT 1,PRIMARY KEY(kind,slug));
 CREATE TABLE IF NOT EXISTS media(id INTEGER PRIMARY KEY AUTOINCREMENT,private INTEGER,caption TEXT,bytes BLOB);
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,expires INTEGER);
 CREATE TABLE IF NOT EXISTS limits(bucket TEXT PRIMARY KEY,count INTEGER,expires INTEGER);
 CREATE TABLE IF NOT EXISTS inbox(id TEXT PRIMARY KEY,kind TEXT,payload TEXT,attachment INTEGER REFERENCES media(id),status TEXT DEFAULT 'new',created INTEGER,requestHash TEXT UNIQUE);
 BEGIN IMMEDIATE;`);
  try {
    if (!c.prepare("SELECT 1 FROM docs WHERE kind='settings'").get()) {
      const insert = c.prepare(
        "INSERT INTO docs(kind,slug,body) VALUES(?,?,?)",
      );
      insert.run("settings", "site", JSON.stringify(settings));
      for (const p of seed.items)
        insert.run(
          "product",
          p.slug,
          JSON.stringify({ ...p, image: p.id, stock: 20, published: true }),
        );
      for (const p of seed.collections)
        insert.run("collection", p.slug, JSON.stringify(p));
      for (const p of seed.stories)
        insert.run("story", p.slug, JSON.stringify({ ...p, published: true }));
    }
    c.exec("COMMIT");
  } catch (e) {
    c.exec("ROLLBACK");
    c.close();
    throw e;
  }
  connection = c;
  return c;
}
export function atomic<T>(fn: () => T) {
  const c = db();
  c.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    c.exec("COMMIT");
    return result;
  } catch (e) {
    c.exec("ROLLBACK");
    throw e;
  }
}
export function documents<T>(kind: string): (T & { version: number })[] {
  return db()
    .prepare("SELECT body,version FROM docs WHERE kind=? ORDER BY rowid")
    .all(kind)
    .map((r) => ({ ...JSON.parse(String(r.body)), version: r.version }));
}
export const site = cache(function site() {
  return documents<typeof settings>("settings")[0];
});
export const catalog = cache(function catalog(all = false) {
  const collections =
    documents<(typeof seed.collections)[number]>("collection");
  const items = documents<
    (typeof seed.items)[number] & {
      stock: number;
      image: number;
      published: boolean;
    }
  >("product")
    .filter((p) => all || p.published)
    .map((p) => ({
      ...p,
      style: collections.find((c) => c.slug === p.collection)!.name,
    }));
  const stories = documents<
    (typeof seed.stories)[number] & { published: boolean }
  >("story").filter((s) => all || s.published);
  return { items, collections, stories };
});
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export async function session() {
  const token = (await cookies()).get("nava-admin")?.value;
  return token &&
    db()
      .prepare("SELECT 1 FROM sessions WHERE token=? AND expires>?")
      .get(hash(token), Date.now())
    ? hash(token)
    : null;
}
export function dashboard() {
  const c = db();
  return {
    ...catalog(true),
    settings: site(),
    media: c
      .prepare("SELECT id,caption FROM media WHERE private=0 ORDER BY id DESC")
      .all()
      .map((r) => ({ id: Number(r.id) + 100, caption: String(r.caption) })),
    requests: c
      .prepare(
        "SELECT id,kind,payload,attachment,status,created FROM inbox ORDER BY created DESC",
      )
      .all()
      .map((r) => ({
        id: String(r.id),
        kind: String(r.kind),
        data: JSON.parse(String(r.payload)),
        image: r.attachment ? Number(r.attachment) + 100 : null,
        status: String(r.status),
        date: Number(r.created),
      })),
  };
}
export function saveRequest(
  kind: string,
  data: object,
  attachment: number | null,
  requestHash: string,
) {
  const id = randomUUID();
  db()
    .prepare(
      "INSERT INTO inbox(id,kind,payload,attachment,created,requestHash) VALUES (?,?,?,?,?,?)",
    )
    .run(id, kind, JSON.stringify(data), attachment, Date.now(), requestHash);
  return id;
}
