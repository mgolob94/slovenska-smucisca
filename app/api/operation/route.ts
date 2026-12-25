import { getOperation } from "@/lib/operation";

export const dynamic = "force-dynamic";

export async function GET() {
  const report = await getOperation();
  // Brez podatka vrnemo null; stran takrat pokaže povezavo na vir.
  return Response.json(report, { headers: { "Cache-Control": report ? "public, max-age=300" : "no-store", "X-Robots-Tag": "noindex" } });
}
