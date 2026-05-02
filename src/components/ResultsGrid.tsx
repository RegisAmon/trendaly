import { SearchResult } from "@/types";
import { ExternalLink } from "lucide-react";

interface ResultsGridProps {
  results: SearchResult[];
}

export default function ResultsGrid({ results }: ResultsGridProps) {
  const totalItems = results.reduce((sum, r) => sum + r.items.length, 0);

  if (totalItems === 0) {
    return (
      <p className="text-stone-400 text-sm text-center">
        Aucun résultat trouvé. Essaie une autre photo.
      </p>
    );
  }

  return (
    <div className="w-full max-w-6xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-stone-800">
          {totalItems} articles trouvés
        </h2>
        <div className="flex gap-2">
          {results.map((r) => (
            <span
              key={r.platform}
              className="px-3 py-1 rounded-full bg-stone-100 text-xs font-medium text-stone-600"
            >
              {r.platform}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {results.flatMap((result) =>
        result.items.map((item) => (
          <a
            key={`${result.platform}-${item.id}`}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-1"
          >
            <div className="aspect-[3/4] overflow-hidden bg-stone-100 relative">
              {item.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.photo}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-stone-300 text-xs">
                  Pas de photo
                </div>
              )}
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <ExternalLink className="w-4 h-4 text-white drop-shadow" />
              </div>
            </div>

            <div className="p-3">
              <p className="text-sm font-medium text-stone-800 line-clamp-2 leading-tight">
                {item.title}
              </p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-base font-bold text-orange-600">
                  {item.price} {item.currency}
                </span>
                {item.size && (
                  <span className="text-xs text-stone-400">{item.size}</span>
                )}
              </div>
              {item.brand && (
                <p className="text-xs text-stone-400 mt-1 truncate">
                  {item.brand}
                </p>
              )}
            </div>
          </a>
        ))
      )}
      </div>
    </div>
  );
}
