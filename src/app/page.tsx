"use client";

import { useState } from "react";
import UploadZone from "@/components/UploadZone";
import ResultsGrid from "@/components/ResultsGrid";
import { AnalysisResult, SearchResult } from "@/types";
import { Shirt, Palette, Sparkles } from "lucide-react";

export default function Home() {
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelected = async (file: File) => {
    setAnalyzing(true);
    setError(null);
    setAnalysis(null);
    setSearchResults([]);

    try {
      const formData = new FormData();
      formData.append("image", file);

      // Run analyze + search in parallel
      // analyze: MiniMax Vision (style tags)
      // search: Vercel Blob upload → SerpAPI Lens (visual matches)
      const [analyzeRes, searchRes] = await Promise.all([
        fetch("/api/analyze", { method: "POST", body: formData }),
        fetch("/api/search", { method: "POST", body: formData }),
      ]);

      if (!analyzeRes.ok) throw new Error("Analyse échouée");
      const analyzeData: AnalysisResult = await analyzeRes.json();
      setAnalysis(analyzeData);

      if (!searchRes.ok) throw new Error("Recherche échouée");
      const searchData: SearchResult[] = await searchRes.json();
      setSearchResults(searchData);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-12 gap-10">
      {/* Header */}
      <header className="text-center">
        <h1 className="text-5xl font-bold tracking-tight text-stone-900">
          Trendaly
        </h1>
        <p className="mt-3 text-lg text-stone-500 max-w-md mx-auto">
          Envoie une photo, on te trouve les articles visuellement similaires
        </p>
      </header>

      {/* Upload */}
      <UploadZone onFileSelected={handleFileSelected} loading={analyzing} />

      {/* Loading */}
      {analyzing && (
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-stone-200 border-t-orange-500 rounded-full animate-spin" />
          <p className="text-sm text-stone-400">Analyse et recherche visuelle…</p>
        </div>
      )}

      {/* Tags détectés */}
      {analysis && !analyzing && (
        <div className="w-full max-w-5xl">
          <div className="flex flex-wrap gap-2 justify-center mb-4">
            {analysis.tags.items.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-sm font-medium"
              >
                <Shirt className="w-3.5 h-3.5" />
                {item}
              </span>
            ))}
            {analysis.tags.colors.map((color) => (
              <span
                key={color}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm"
              >
                <Palette className="w-3.5 h-3.5" />
                {color}
              </span>
            ))}
            {analysis.tags.style.map((s) => (
              <span
                key={s}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 text-stone-600 text-sm italic"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {s}
              </span>
            ))}
          </div>
          <p className="text-center text-xs text-stone-400 italic">
            &ldquo;{analysis.rawDescription}&rdquo;
          </p>
        </div>
      )}

      {/* Résultats */}
      {searchResults.length > 0 && !analyzing && (
        <ResultsGrid results={searchResults} />
      )}

      {/* Erreur */}
      {error && (
        <p className="text-red-500 text-sm mt-4 bg-red-50 px-4 py-2 rounded-lg">
          {error}
        </p>
      )}
    </main>
  );
}
