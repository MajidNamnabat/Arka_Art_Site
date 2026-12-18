import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export function GET() {
  let ready = false;
  try {
    ready = Boolean(
      db()
        .prepare("SELECT 1 FROM docs WHERE kind='settings' AND slug='site'")
        .get(),
    );
  } catch {
    console.error("Store database unavailable");
  }
  return Response.json(
    { ready },
    {
      status: ready ? 200 : 503,
      headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
    },
  );
}
