'use client';

interface QuickRequestProps {
  recentItems: string[];
  onRecentItemClick: (itemName: string) => void;
}

export function QuickRequest({ recentItems, onRecentItemClick }: QuickRequestProps) {
  return (
    <div className="bg-gradient-to-br from-violet-50 to-indigo-100 p-4 rounded-2xl border border-violet-200 mb-4">
      <h3 className="text-base font-bold text-violet-800 mb-2">Artículos Recientes</h3>
      <p className="text-xs text-violet-600 mb-3">
        Toca un artículo de solicitudes anteriores para agregarlo rápidamente.
      </p>
      {recentItems.length === 0 ? (
        <p className="text-xs text-violet-400 italic">
          No hay artículos recientes aún. Crea tu primera solicitud para que aparezcan aquí.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2 mb-3">
          {recentItems.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onRecentItemClick(item)}
              className="bg-white/70 hover:bg-white text-violet-700 font-medium text-xs px-3 py-1.5 rounded-full border border-violet-200 transition-colors"
            >
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
