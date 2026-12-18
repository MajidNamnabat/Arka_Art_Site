import { test, expect } from "@playwright/test";
type AxeStatic = typeof import("axe-core");
test("template accessibility", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of [
    "",
    "shop",
    "product/wave",
    "about",
    "journal/guide",
    "custom",
    "contact",
    "gallery",
    "cart",
    "admin",
    "collections",
    "journal",
  ]) {
    await page.goto("/" + path);
    await expect(page.locator("h1")).toHaveCount(1);
    await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
    const violations = await page.evaluate(async () =>
      (
        await (
          window as Window & typeof globalThis & { axe: AxeStatic }
        ).axe.run()
      ).violations.map((v) => [v.id, v.nodes[0].target]),
    );
    expect.soft(violations, path).toEqual([]);
  }
});
test("search restores keyboard focus", async ({ page }) => {
  await page.goto("/");
  const open = page.locator('header [aria-label="جستجو"]');
  await open.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
});
test("preview indexing, product metadata and headers", async ({
  page,
  request,
}) => {
  const r = await page.goto("/product/wave");
  expect(r?.headers()["x-content-type-options"]).toBe("nosniff");
  expect(r?.headers()["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
  await expect(page.locator("meta[name=robots]")).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
    "href",
    "https://nava.test/product/wave",
  );
  const data = JSON.parse(
    await page.locator('script[type="application/ld+json"]').innerText(),
  );
  expect(data.offers.priceCurrency).toBe("IRR");
  expect(data.offers.price).toBeGreaterThan(0);
  expect(await (await request.get("/robots.txt")).text()).toContain(
    "Disallow: /",
  );
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(
    "<loc>",
  );
});
