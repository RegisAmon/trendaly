import { NextRequest, NextResponse } from "next/server";
import { StyleTags } from "../../../types";

const MINIMAX_KEY = process.env.MINIMAX_API_KEY!;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const image = formData.get("image") as File;

    if (!image) {
      return NextResponse.json({ error: "No image" }, { status: 400 });
    }

    const buffer = await image.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");
    const mimeType = image.type || "image/jpeg";
    const dataUrl = `data:${mimeType};base64,${base64}`;

    const prompt = `Analyze this fashion photo and extract structured style information. Return ONLY valid JSON in this exact format, no markdown, no explanation:
{
  "items": ["list of clothing items detected: jacket, jeans, sneakers, bag, hat, etc."],
  "colors": ["dominant colors: navy, white, black, camel, etc."],
  "style": ["style descriptors: casual, streetwear, minimalist, vintage, oversized, etc."],
  "gender": "homme|femme|mixte|unknown",
  "rawDescription": "1-2 sentence description of the overall look"
}`;

    const response = await fetch(
      "https://api.minimax.io/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${MINIMAX_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "MiniMax-Image-01",
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: prompt },
                { type: "image_url", image_url: { url: dataUrl } },
              ],
            },
          ],
          max_tokens: 512,
        }),
      }
    );

    if (!response.ok) {
      const err = await response.text();
      console.error("MiniMax error:", err);
      return NextResponse.json(
        { error: "Vision analysis failed" },
        { status: 500 }
      );
    }

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content || "";

    // Parse JSON from response
    let tags: StyleTags;
    try {
      const cleaned = raw.replace(/```json\n?|```\n?/g, "").trim();
      tags = JSON.parse(cleaned);
    } catch {
      // Fallback: try to extract with regex
      tags = {
        items: [],
        colors: [],
        style: [],
        gender: "unknown",
      };
    }

    return NextResponse.json({
      tags,
      rawDescription: (tags as any).rawDescription || raw.slice(0, 200),
    });
  } catch (e) {
    console.error("Analyze error:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
