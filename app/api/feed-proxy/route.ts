import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const ALLOWED_HOSTS = [
  "www.hellenicshippingnews.com",
  "hellenicshippingnews.com",
  "www.world-grain.com",
  "world-grain.com",
  "www.energyconnects.com",
  "energyconnects.com",
  "shipandbunker.com",
  "www.shipandbunker.com",
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const targetUrl = searchParams.get("url");

  const requiredKey = process.env.PROXY_SECRET;
  if (requiredKey) {
    const providedKey = request.headers.get("x-proxy-key") || searchParams.get("key");
    if (providedKey !== requiredKey) {
      return Response.json(
        { error: "Invalid or missing proxy key" },
        { status: 401 },
      );
    }
  }

  if (!targetUrl) {
    return Response.json(
      { error: "Missing 'url' query parameter" },
      { status: 400 },
    );
  }

  if (!/^https?:\/\//i.test(targetUrl)) {
    return Response.json(
      { error: "Only http(s) URLs are allowed" },
      { status: 400 },
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(targetUrl);
  } catch {
    return Response.json({ error: "Invalid URL" }, { status: 400 });
  }
  if (!ALLOWED_HOSTS.includes(parsedUrl.hostname)) {
    return Response.json(
      {
        error: `Host not in allowlist: ${parsedUrl.hostname}`,
        allowedHosts: ALLOWED_HOSTS,
      },
      { status: 403 },
    );
  }

  const start = Date.now();
  try {
    const upstreamRes = await fetch(targetUrl, {
      method: "GET",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
        "Accept":
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept-Encoding": "gzip, deflate, br",
        "Cache-Control": "no-cache",
      },
      signal: AbortSignal.timeout(15000),
    });

    const durationMs = Date.now() - start;

    if (!upstreamRes.ok) {
      return Response.json(
        {
          success: false,
          error: `Upstream returned ${upstreamRes.status}`,
          status: upstreamRes.status,
          durationMs,
        },
        { status: 200 },
      );
    }

    const xml = await upstreamRes.text();

    return Response.json(
      {
        success: true,
        xml,
        status: upstreamRes.status,
        durationMs,
        sizeBytes: xml.length,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      },
    );
  } catch (err: any) {
    return Response.json(
      {
        success: false,
        error: err?.message || "Unknown fetch error",
        errorType: err?.name,
        durationMs: Date.now() - start,
      },
      { status: 200 },
    );
  }
}