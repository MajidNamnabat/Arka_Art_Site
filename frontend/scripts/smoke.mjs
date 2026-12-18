import assert from "node:assert/strict";
const origin = new URL(process.argv[2] || "http://127.0.0.1:3000").origin;
async function get(path, status = 200) {
  const response = await fetch(new URL(path, origin), {
    redirect: "manual",
    signal: AbortSignal.timeout(10000),
  });
  assert.equal(response.status, status, path);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  console.log(response.status, path);
  return response;
}
assert.equal((await (await get("/healthz")).json()).ready, true);
const home = await (await get("/")).text();
assert.match(home, /dir="rtl"/);
const asset = home.match(/src="(\/_next\/static\/[^"]+\.js)"/)?.[1];
assert.ok(asset);
await get(asset);
await get("/images/0.webp");
for (const path of [
  "/shop",
  "/cart",
  "/contact",
  "/admin",
  "/robots.txt",
  "/sitemap.xml",
])
  await get(path);
await get("/missing-release-check", 404);
