import { test, expect } from "@playwright/test";
import { items, collections, stories } from "../catalog";
const paths = [
  "",
  "shop",
  "collections",
  "about",
  "gallery",
  "custom",
  "custom/process",
  "custom/resize",
  "cart",
  "privacy",
  "journal",
  "contact",
  "search?q=نوا",
  ...stories.map((a) => "journal/" + a.slug),
  ...collections.map((a) => "collections/" + a.slug),
  ...items.slice(0, 3).map((p) => "shop/" + p.category),
  ...items.map((p) => "product/" + p.slug),
];
for (const width of [390, 1440]) {
  test("storefront " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 880 });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await page.locator(".arrows button").last().click();
    await expect(page.locator(".hero h1")).toContainText("شمسه");
    await page.locator(".hero a").click();
    await page.locator(".products a").first().click();
    await expect(page.locator(".info .btn")).toBeDisabled();
    await page.locator(".info .chip").first().click();
    await page.locator(".info .btn").click();
    await expect(page.locator(".item")).toHaveCount(1);
    await page.getByLabel("افزایش").click();
    await page.reload();
    await expect(page.locator("aside")).toContainText("۲٬۳۰۰٬۰۰۰");
    await page.getByText("مرور سفارش", { exact: true }).click();
    await page.keyboard.press("Escape");
    await page.getByText("حذف", { exact: true }).click();
    await expect(page.locator("main")).toContainText("خالی");
    await page.locator('header [aria-label="جستجو"]').click();
    await page.locator("dialog input").fill("انگشتر");
    await page.locator("dialog .btn").click();
    await expect(page.locator(".products a")).toHaveCount(3);
    await page.locator("select").selectOption("asc");
    await expect(page.locator(".products a").first()).toContainText("مهر");
    await page.locator(".products a").first().click();
    await page.locator(".opt .link").click();
    await expect(page.locator("dialog")).toContainText("قطر");
    await page.keyboard.press("Escape");
    await page.goto("/gallery");
    await page.locator(".shots button").first().click();
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator("dialog")).toContainText("شمسه");
    await page.keyboard.press("Escape");
    if (width === 390) await page.locator("header .mobile").click();
    await page.locator('nav:visible a[href="/contact"]').click();
    await page.locator("form input").first().fill("آزمایش");
    await page.locator("[type=email]").fill("demo@example.org");
    await page.locator("textarea").fill("آزمایش");
    await page.locator("form .btn").click();
    await expect(page.locator("main [role=status]")).toContainText(
      "درخواست ثبت شد",
    );
    expect(errors).toEqual([]);
  });
}
test("all pages and responsive boundaries", async ({ page }) => {
  for (const path of paths) {
    const response = await page.goto("/" + path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator("main")).not.toBeEmpty();
    for (const width of [320, 390, 690, 768, 1000, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + " " + width,
      ).toBe(true);
    }
  }
  expect((await page.goto("/unknown"))?.status()).toBe(404);
});
