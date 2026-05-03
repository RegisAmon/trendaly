import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { SearchResult } from "../../../types";

// ─── Google Lens via SerpAPI ─────────────────────────────────────────────────
async function fetchGoogleLens(imageUrl: string, serpApiKey: string): Promise<SearchResult> {
  try {
    const params = new URLSearchParams({
      api_key: serpApiKey,
      engine: "google_lens",
      url: imageUrl,
      num: "20",
    });

    const res = await fetch(`https://serpapi.com/search.json?${params}`, {
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`SerpAPI ${res.status}`);

    const data = await res.json();
    const matches = data.visual_matches || [];

    const items = matches.map((m: any) => ({
      id: m.position || Math.random(),
      title: m.title || "",
      price: m.price?.value?.replace("*", "") || m.price?.extracted_value?.toString() || "?",
      currency: m.price?.currency || "EUR",
      url: m.link || "",
      photo: m.thumbnail || m.image || "",
      size: "",
      brand: m.source || "",
    }));

    return { platform: "Google Lens", items };
  } catch (e) {
    console.error("[Lens] error:", e instanceof Error ? e.message : String(e));
    return { platform: "Google Lens", items: [] };
  }
}

// ─── Main ────────────────────────────────────────────────────────────────────
// POST FormData (image file) → upload to Vercel Blob → SerpAPI Lens
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const image = formData.get("image") as File | null;
    const serpApiKey = process.env.SERPAPI_API_KEY || "";

    if (!image) {
      return NextResponse.json({ error: "Missing image" }, { status: 400 });
    }
    if (!serpApiKey) {
      return NextResponse.json({ error: "Missing API key" }, { status: 500 });
    }

    // 1. Upload image to Vercel Blob → get public URL
    const blob = await put(image.name || `upload-${Date.now()}.jpg`, image, {
      access: "public",
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });

    // 2. Call Google Lens with the blob URL
    const results = await fetchGoogleLens(blob.url, serpApiKey);

    return NextResponse.json([results]);
  } catch (e) {
    console.error("[Search] Error:", e);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
