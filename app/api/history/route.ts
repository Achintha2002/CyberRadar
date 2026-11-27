import { readRecentEvents } from "@/lib/eventHistory";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit") ?? "120");

  const payload = await readRecentEvents(Number.isFinite(limit) ? limit : 120);

  return Response.json(payload, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
