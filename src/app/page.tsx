"use client";

import { useState } from "react";
import UploadZone from "@/components/UploadZone";
import ResultsGrid from "@/components/ResultsGrid";
import { AnalysisResult, SearchResult } from "@/types";

export default function Home() {
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelected = async (file: File) => {
    setAnalyzing(true);
    setError(null);
    setAnalysis(null);
    setSearchResults([]);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Analyse échouée");
      const data: AnalysisResult = await res.json();
      setAnalysis(data);

      // Lancer la recherche automatiquement
      setSearching(true);
      const searchRes = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tags: data.tags }),
      });

      if (!searchRes.ok) throw new Error("Recherche échouée");
      const results: SearchResult[] = await searchRes.json();
      setSearchResults(results);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setAnalyzing(false);
      setSearching(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-12 gap-10">
      <header className="text-center">
        <h1 className="text-5xl font-bold tracking-tight text-stone-900">
          Trendaly
        </h1>
        <p className="mt-3 text-lg text-stone-500 max-w-md mx-auto">
          Envoie une photo, on te trouve les articles similaires sur Vinted
        </p>
      </header>

      <UploadZone onFileSelected={handleFileSelected} loading={analyzing} />

      {analyzing && (
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-stone-300 border-t-orange-500 rounded-full animate-spin" />
          <p className="text-sm text-stone-400">Analyse du style en cours…</p>
        </div>
      )}

      {analysis && (
        <div className="w-full max-w-5xl">
          <div className="flex flex-wrap gap-2 justify-center mb-6">
            {analysis.tags.items.map((item) => (
              <span
                key={item}
                className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-sm font-medium"
              >
                {item}
              </span>
            ))}
            {analysis.tags.colors.map((color) => (
              <span
                key={color}
                className="px-3 py-1 rounded-full bg-stone-200 text-stone-700 text-sm"
              >
                {color}
              </span>
            ))}
            {analysis.tags.style.map((s) => (
              <span
                key={s}
                className="px-3 py-1 rounded-full bg-stone-100 text-stone-600 text-sm italic"
              >
                {s}
              </span>
            ))}
          </div>

          <p className="text-center text-xs text-stone-400 mb-4 italic">
            &ldquo;{analysis.rawDescription}&rdquo;
          </p>
        </div>
      )}

      {searching && (
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-stone-300 border-t-orange-500 rounded-full animate-spin" />
          <p className="text-sm text-stone-400">Recherche sur Vinted…</p>
        </div>
      )}

      {searchResults.length > 0 && (
        <ResultsGrid results={searchResults} />
      )}

      {error && (
        <p className="text-red-500 text-sm mt-4">{error}</p>
      )}
    </main>
  );
}
