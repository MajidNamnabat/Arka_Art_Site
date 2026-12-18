import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
test("private inbox, media, publishing and admin logout", async ({
  page,
  request,
}) => {
  const origin = "http://localhost:3095";
  const headers = { origin };
  const file = {
    name: "piece.webp",
    mimeType: "image/webp",
    buffer: readFileSync("public/images/2.webp"),
  };
  expect(
    (
      await request.post("/api/save", { headers, form: { kind: "product" } })
    ).status(),
  ).toBe(401);
  const submit = await request.post("/api/inquiry", {
    headers,
    multipart: {
      image: file,
      name: "test",
      email: "test@example.com",
      subject: "test",
      message: "private note",
    },
  });
  expect(submit.status()).toBe(200);
  await page.goto("/admin");
  await page.locator("[type=password]").fill(process.env.NAVA_TEST_PASSWORD!);
  await page.locator(".cms .btn").click();
  await expect(page.locator(".cms h1")).toContainText("مدیریت");
  const attachment = page.locator('a[href^="/media/"]').first();
  const url = (await attachment.getAttribute("href"))!;
  expect((await request.get(url)).status()).toBe(404);
  expect((await page.request.get(url)).status()).toBe(200);
  const up = await page.request.post("/api/upload", {
    headers,
    multipart: { image: file, caption: "demo" },
  });
  expect(up.status()).toBe(200);
  const image = (await up.json()).id;
  const form = {
    kind: "story",
    slug: "test-story",
    version: 0,
    title: "طرح تازه",
    excerpt: "آزمون",
    category: "نوا",
    content: "<p>یادداشت</p><script>bad()</script>",
    image,
    published: "on",
  };
  expect(
    (await page.request.post("/api/save", { headers, form })).status(),
  ).toBe(200);
  expect(
    (await page.request.post("/api/save", { headers, form })).status(),
  ).toBe(409);
  const post = await request.get("/journal/test-story");
  expect(post.status()).toBe(200);
  expect(await post.text()).not.toContain("bad()");
  expect((await request.get("/media/" + image)).status()).toBe(200);
  await page.getByText("خروج", { exact: true }).click();
  await expect(page.locator("[type=password]")).toBeVisible();
  expect((await page.request.get(url)).status()).toBe(404);
});
test("unpaid orders validate totals, deduplicate retries and restore inventory on cancellation", async ({
  request,
}) => {
  const headers = { origin: "http://localhost:3095" };
  const order = (price: number, qty: number, key = randomUUID()) =>
    request.post("/api/order", {
      headers,
      form: {
        name: "demo",
        email: "orders@example.org",
        key,
        lines: JSON.stringify([{ id: 9, opt: "", price, qty }]),
      },
    });
  expect((await order(1, 1)).status()).toBe(409);
  const key = randomUUID();
  const first = await order(2190000, 20, key);
  expect(first.status()).toBe(200);
  const id = (await first.json()).id;
  expect((await (await order(2190000, 20, key)).json()).id).toBe(id);
  expect((await order(2190000, 1)).status()).toBe(409);
  expect(
    (
      await request.post("/api/login", {
        headers,
        form: { password: process.env.NAVA_TEST_PASSWORD! },
      })
    ).ok(),
  ).toBeTruthy();
  const cancel = () =>
    request.post("/api/status", { headers, form: { id, status: "cancelled" } });
  expect((await cancel()).ok()).toBeTruthy();
  expect((await cancel()).status()).toBe(409);
  expect((await order(2190000, 20)).status()).toBe(200);
});
test("admin edits reach product page and order inbox", async ({ page }) => {
  await page.goto("/admin");
  await page.locator("[type=password]").fill(process.env.NAVA_TEST_PASSWORD!);
  await page.locator(".cms .btn").click();
  await page.getByText("محصولات", { exact: true }).click();
  const editor = page
    .locator("details")
    .filter({ hasText: "گوشواره ستاره" })
    .first();
  await editor.locator("summary").click();
  await editor.locator("[name=price]").fill("1700000");
  const saved = page.waitForResponse((r) => r.url().endsWith("/api/save"));
  await editor.locator("button").click();
  expect((await saved).status()).toBe(200);
  await page.goto("/product/star");
  await expect(page.locator(".info .price")).toContainText("۱٬۷۰۰٬۰۰۰");
  await page.locator(".info .btn").click();
  await page.locator("aside .btn").click();
  await page.locator("dialog input[name=name]").fill("آزمون سفارش");
  await page.locator("dialog input[name=email]").fill("demo@example.org");
  await page.locator("dialog .btn").click();
  await expect(page.locator("main [role=status]")).toContainText("کد پیگیری");
  await page.goto("/admin");
  await expect(
    page.locator("summary").filter({ hasText: "آزمون سفارش" }),
  ).toHaveCount(1);
});
