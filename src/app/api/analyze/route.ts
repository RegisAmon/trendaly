import { NextRequest, NextResponse } from "next/server";
import { StyleTags } from "../../../types";

// MiniMax Vision — endpoint coding_plan/vlm (used by mmx-cli)
const VISION_URL = "https://api.minimax.io/v1/coding_plan/vlm";

const VISION_PROMPT = `Analyze this fashion photo and extract structured style information. Return ONLY valid JSON in this exact format, no markdown, no explanation:
{
  "items": ["list of clothing items detected: jacket, jeans, sneakers, bag, hat, etc."],
  "colors": ["dominant colors: navy, white, black, camel, etc."],
  "style": ["style descriptors: casual, streetwear, minimalist, vintage, oversized, etc."],
  "gender": "homme|femme|mixte|unknown",
  "rawDescription": "1-2 sentence description of the overall look"
}`;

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

    const apiKey = process.env.MINIMAX_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Missing API key" }, { status: 500 });
    }

    const response = await fetch(VISION_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "vision-01",
        image_url: dataUrl,
        prompt: VISION_PROMPT,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("MiniMax Vision error:", response.status, err);
      return NextResponse.json(
        { error: "Vision analysis failed" },
        { status: 500 }
      );
    }

    const data = await response.json();
    const raw = data.content || "";

    // Parse JSON from response
    let tags: StyleTags;
    try {
      // Response is wrapped in ```json ... ``` markdown
      const cleaned = raw.replace(/```json\n?|```\n?/g, "").trim();
      tags = JSON.parse(cleaned);
    } catch {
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
