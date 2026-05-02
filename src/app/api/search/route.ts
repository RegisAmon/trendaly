import { NextRequest, NextResponse } from "next/server";
import { StyleTags, VintedItem } from "../../../types";

const VINTED_BASE = "https://www.vinted.fr/catalog";

// Construire une query Vinted à partir des tags
function buildVintedQuery(tags: StyleTags): string {
  const parts: string[] = [];

  if (tags.items.length > 0) {
    parts.push(...tags.items.slice(0, 3));
  }
  if (tags.colors.length > 0) {
    parts.push(...tags.colors.slice(0, 2));
  }
  if (tags.style.length > 0) {
    parts.push(...tags.style.slice(0, 2));
  }

  return parts.slice(0, 6).join(" ");
}

// Fetch Vinted avec les bons headers
async function fetchVinted(query: string): Promise<VintedItem[]> {
  const url = `${VINTED_BASE}?q=${encodeURIComponent(query)}&order=recency`;

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "fr-FR,fr;q=0.9",
        Referer: "https://www.vinted.fr/",
      },
    });

  if (!response.ok) {
    throw new Error(`Vinted fetch failed: ${response.status}`);
  }

  const html = await response.text();

  // Extraire les données JSON embarquées (Vinted envoie du SSR avec JSON)
  // Chercher le pattern "items":[ ... ] dans le HTML
  const items: VintedItem[] = [];
  const itemMatch = html.match(/"items":\s*\[([\s\S]*?)\]\s*,\s*"catalog"/);

  if (itemMatch) {
    try {
      const itemsJson = `[${itemMatch[1]}]`;
      const parsed = JSON.parse(itemsJson);

      for (const item of parsed.slice(0, 20)) {
        const photo =
          item.photos?.[0]?.url || item.photo || item.images?.[0]?.url || "";
        items.push({
          id: item.id,
          title: item.title || "Sans titre",
          price: item.price?.toString() || "?",
          currency: item.currency || "EUR",
          url: `https://www.vinted.fr/items/${item.id}`,
          photo: photo.replace(/\/[0-9]+_[0-9]+/, "/400_600"),
          size: item.size || "",
          brand: item.brand || "",
        });
      }
    } catch {
      // Parse failed, on retourne vide
    }
  }

  return items;
}

export async function POST(req: NextRequest) {
  try {
    const { tags } = await req.json() as { tags: StyleTags };

    if (!tags) {
      return NextResponse.json({ error: "No tags" }, { status: 400 });
    }

    const query = buildVintedQuery(tags);
    const items = await fetchVinted(query);

    return NextResponse.json([
      {
        platform: "Vinted",
        items,
      },
    ]);
  } catch (e) {
    console.error("Search error:", e);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
