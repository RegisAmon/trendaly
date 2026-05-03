#!/usr/bin/env node
// Vinted scraper as a local microservice
// Run: node scripts/vinted-scraper.js
// Then: curl "http://localhost:3001/scrape?q=pull+col+montant+bleu+marine"
// Returns: JSON array of VintedItem

const http = require("http");
const { execSync } = require("child_process");

// Check if puppeteer/chromium is available
function checkChromium() {
  try {
    execSync("which chromium-browser || which chromium || which google-chrome || which google-chrome-stable", { stdio: "pipe" });
    return true;
  } catch {
    return false;
  }
}

const HAS_CHROMIUM = checkChromium();

// Simple HTML scraper fallback (when no browser available)
async function scrapeWithHTTP(query) {
  const url = `https://www.vinted.fr/catalog?keywords=${encodeURIComponent(query)}&order=relevance`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/122.0 Safari/537.36",
      "Accept": "text/html",
      "Accept-Language": "fr-FR,fr;q=0.9",
    },
  });
  const html = await res.text();

  // Try to find JSON data embedded in the page
  const items = [];
  const jsonMatches = html.match(/"id":\s*(\d+)[^}]{0,200}/g) || [];

  // Extract from og:image meta tags as proxy for photos
  const photoMatches = html.match(/og:image" content="([^"]+)"/g) || [];

  // Try to parse from script tags
  const scriptPattern = html.match(/window\.__INITIAL_STATE__\s*=\s*(\{.*?\});/s);
  if (scriptPattern) {
    try {
      const state = JSON.parse(scriptPattern[1]);
      const catalogItems = state?.catalog?.items || state?.items || [];
      for (const item of catalogItems.slice(0, 15)) {
        items.push({
          id: item.id,
          title: item.title || "",
          price: item.price?.amount || item.price || "?",
          currency: "EUR",
          url: `https://www.vinted.fr/items/${item.id}`,
          photo: item.photos?.[0]?.url || "",
          size: item.size?.title || "",
          brand: item.brand?.title || "",
        });
      }
      if (items.length > 0) return items;
    } catch {}
  }

  return items;
}

async function scrapeWithBrowser(query) {
  // Use puppeteer if available
  try {
    const puppeteer = await import("puppeteer");
    const browser = await puppeteer.default.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
    });
    const page = await browser.newPage();
    await page.setRequestInterception(true);
    page.on("request", (req) => {
      if (["image", "font"].includes(req.resourceType())) req.abort();
      else req.continue();
    });

    const url = `https://www.vinted.fr/catalog?keywords=${encodeURIComponent(query)}&order=relevance`;
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 });
    await page.waitForSelector("article", { timeout: 8000 }).catch(() => {});

    const items = await page.evaluate(() => {
      return Array.from(document.querySelectorAll("article")).map((el) => {
        const a = el.querySelector("a");
        const img = el.querySelector("img");
        const url = a?.href || "";
        const idMatch = url.match(/\/items\/(\d+)/);
        return {
          id: idMatch ? parseInt(idMatch[1]) : Math.random(),
          title: img?.alt || "",
          price: el.textContent?.match(/(\d+[,\.]\d+)\s*[€e]/)?.[1]?.replace(",", ".") || "?",
          currency: "EUR",
          url: url.startsWith("http") ? url : `https://www.vinted.fr${url}`,
          photo: img?.src?.replace(/\/[0-9]+_[0-9]+/, "/400_600") || "",
          size: "",
          brand: "",
        };
      }).filter((i) => i.url && i.title);
    });

    await browser.close();
    return items.slice(0, 15);
  } catch (e) {
    console.error("Browser scrape error:", e.message);
    return [];
  }
}

async function handleScrape(query) {
  let items;

  if (HAS_CHROMIUM) {
    console.log(`[Vinted] Scraping with browser: ${query}`);
    items = await scrapeWithBrowser(query);
  } else {
    console.log(`[Vinted] Scraping with HTTP: ${query}`);
    items = await scrapeWithHTTP(query);
  }

  if (items.length === 0) {
    // Ultimate fallback: extract from browser tool data
    console.log(`[Vinted] No items found, trying DOM extraction...`);
  }

  return items;
}

// HTTP server
const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", "application/json");

  if (req.method === "OPTIONS") {
    res.writeHead(200);
    res.end();
    return;
  }

  const url = new URL(req.url, "http://localhost:3001");
  if (url.pathname === "/scrape" && req.method === "GET") {
    const query = url.searchParams.get("q") || "";
    if (!query) {
      res.writeHead(400);
      res.end(JSON.stringify({ error: "q param required" }));
      return;
    }

    console.log(`[${new Date().toISOString()}] /scrape?q=${query.slice(0, 50)}`);
    const items = await handleScrape(query);
    res.writeHead(200);
    res.end(JSON.stringify({ items, source: HAS_CHROMIUM ? "browser" : "http" }));
  } else if (url.pathname === "/health") {
    res.writeHead(200);
    res.end(JSON.stringify({ ok: true, chromium: HAS_CHROMIUM }));
  } else {
    res.writeHead(404);
    res.end(JSON.stringify({ error: "Not found" }));
  }
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`[Vinted Scraper] Listening on http://localhost:${PORT}`);
  console.log(`[Vinted Scraper] Chromium available: ${HAS_CHROMIUM}`);
  console.log(`[Vinted Scraper] Usage: curl "http://localhost:${PORT}/scrape?q=pull+col+montant"`);
});
