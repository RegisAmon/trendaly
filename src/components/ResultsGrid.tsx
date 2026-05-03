import { SearchResult } from "@/types";
import { ExternalLink, ShoppingBag } from "lucide-react";

interface ResultsGridProps {
  results: SearchResult[];
}

export default function ResultsGrid({ results }: ResultsGridProps) {
  const totalItems = results.reduce((sum, r) => sum + r.items.length, 0);

  if (totalItems === 0) {
    return (
      <div className="w-full max-w-6xl text-center py-12">
        <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto mb-4" />
        <p className="text-stone-500 text-base">Aucun résultat trouvé.</p>
        <p className="text-stone-400 text-sm mt-1">Essaie une autre photo ou un autre angle.</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl px-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-stone-900">
            {totalItems} articles trouvés
          </h2>
          <p className="text-sm text-stone-400 mt-0.5">
            Comparés depuis {results.length} source{results.length > 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap justify-end">
          {results.map((r) => (
            <span
              key={r.platform}
              className="px-3 py-1 rounded-full bg-stone-100 text-xs font-semibold text-stone-600 border border-stone-200"
            >
              {r.platform} · {r.items.length}
            </span>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {results.flatMap((result) =>
          result.items.map((item) => (
            <a
              key={`${result.platform}-${item.id}`}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col border border-stone-100"
            >
              {/* Photo — 4:5 aspect ratio, larger */}
              <div className="aspect-[4/5] overflow-hidden bg-stone-50 relative">
                {item.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.photo}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-stone-300 gap-2">
                    <ShoppingBag className="w-8 h-8" />
                    <span className="text-xs">Pas de photo</span>
                  </div>
                )}
                {/* Buy button overlay */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <span className="flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold py-2 px-4 rounded-lg w-full">
                    <ShoppingBag className="w-4 h-4" />
                    Acheter
                    <ExternalLink className="w-3 h-3 opacity-70" />
                  </span>
                </div>
              </div>

              {/* Info */}
              <div className="p-3 flex flex-col gap-1 flex-1">
                {item.brand && (
                  <p className="text-xs font-semibold text-orange-600 uppercase tracking-wide">
                    {item.brand}
                  </p>
                )}
                <p className="text-sm text-stone-800 font-medium leading-snug line-clamp-2 flex-1">
                  {item.title}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-base font-bold text-stone-900">
                    {item.price}
                  </span>
                  {item.size && (
                    <span className="text-xs text-stone-400 bg-stone-50 px-2 py-0.5 rounded">
                      {item.size}
                    </span>
                  )}
                </div>
                {/* Source badge */}
                <div className="flex items-center gap-1 mt-1">
                  <span className="text-[10px] text-stone-400">
                    {result.platform}
                  </span>
                  <ExternalLink className="w-3 h-3 text-stone-300" />
                </div>
              </div>
            </a>
          ))
        )}
      </div>
    </div>
  );
}
