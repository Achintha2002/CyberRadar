const feedUrl = "https://www.bleepingcomputer.com/feed/";

export async function GET() {
  try {
    const response = await fetch(feedUrl, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Publisher unavailable");
    const xml = await response.text();
    if (!xml.includes("<rss")) throw new Error("Invalid publisher feed");
    return new Response(xml, {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=60",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch {
    return Response.json({ error: "Publisher feed unavailable" }, { status: 503 });
  }
}
