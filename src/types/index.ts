export interface StyleTags {
  items: string[];
  colors: string[];
  style: string[];
  gender: "homme" | "femme" | "mixte" | "unknown";
}

export interface VintedItem {
  id: number;
  title: string;
  price: string;
  currency: string;
  url: string;
  photo: string;
  size: string;
  brand: string;
}

export interface AnalysisResult {
  tags: StyleTags;
  rawDescription: string;
}

export interface SearchResult {
  platform: string;
  items: VintedItem[];
}
