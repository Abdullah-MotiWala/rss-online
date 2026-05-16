/**
 * 🔥 MARKETAUX API PROXY (Vercel function)
 * 
 * Hides the API key + handles caching.
 * 
 * Usage from AWS:
 *   fetch('https://YOUR-VERCEL.vercel.app/api/marketaux?industries=Energy')
 */

import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  // 🔥 Optional API key check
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

  const apiKey = process.env.MARKETAUX_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "MARKETAUX_API_KEY not configured on Vercel" },
      { status: 500 },
    );
  }

  const industries = searchParams.get("industries") || "Energy";
  const limit = searchParams.get("limit") || "20";

  try {
    const params = new URLSearchParams({
      industries,
      filter_entities: "true",
      language: "en",
      limit,
      api_token: apiKey,
    });

    const res = await fetch(
      `https://api.marketaux.com/v1/news/all?${params}`,
      { signal: AbortSignal.timeout(15000) },
    );

    if (!res.ok) {
      return Response.json(
        { error: `Marketaux returned ${res.status}` },
        { status: 200 },
      );
    }

    const json = await res.json();
    return Response.json(json, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (err: any) {
    return Response.json(
      { error: err?.message || "Fetch error" },
      { status: 200 },
    );
  }
}
