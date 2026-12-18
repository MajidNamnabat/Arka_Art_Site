import { db, session } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = Number((await params).id) - 100;
  if (!Number.isSafeInteger(id) || id < 1)
    return new Response(null, { status: 404 });
  const row = db()
    .prepare(
      "SELECT bytes,private FROM media WHERE id=? AND (private=0 OR ?=1)",
    )
    .get(id, (await session()) ? 1 : 0);
  if (!row) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(row.bytes as Uint8Array), {
    headers: {
      "Content-Type": "image/webp",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": row.private
        ? "private, no-store"
        : "public, max-age=86400",
    },
  });
}
