import { AlertCircle, RefreshCw, Search, Star, X } from 'lucide-react'
import type { EntryDto, EntryType } from '../types/devhub'

interface EntryListProps {
  entries: EntryDto[]
  selectedId: number | null
  onSelect: (id: number) => void
  searchQuery: string
  onSearchChange: (value: string) => void
  loading: boolean
  error: string | null
  onRetry: () => void
  hasActiveFilters: boolean
  onClearFilters: () => void
}

const TYPE_STYLES: Record<EntryType, string> = {
  Snippet: 'bg-sky-500/10 text-sky-300 border-sky-500/20',
  Prompt: 'bg-violet-500/10 text-violet-300 border-violet-500/20',
  ADR: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
}

export function EntryList({
  entries,
  selectedId,
  onSelect,
  searchQuery,
  onSearchChange,
  loading,
  error,
  onRetry,
  hasActiveFilters,
  onClearFilters,
}: EntryListProps) {
  return (
    <section
      aria-label="Lista de entradas"
      className="w-full lg:w-96 lg:shrink-0 border-b lg:border-b-0 lg:border-r border-[#1f242d] bg-[#0b0d11] flex flex-col lg:h-full"
    >
      <div className="p-3 border-b border-[#1f242d] space-y-2">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar snippets, prompts o ADRs..."
            aria-label="Buscar entradas"
            className="w-full rounded-md bg-[#12151c] border border-[#222733] pl-9 pr-8 py-1.5 text-[13px] text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between px-0.5 text-[11px] text-slate-500">
          <span>
            {loading
              ? 'Cargando entradas...'
              : `${entries.length} ${entries.length === 1 ? 'resultado' : 'resultados'}`}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="text-indigo-400 hover:text-indigo-300 font-medium"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </div>

      <div className="lg:flex-1 lg:overflow-y-auto p-2.5 space-y-1.5">
        {loading ? (
          <div className="space-y-2 p-1">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="rounded-lg border border-[#1b1f29] bg-[#111319] p-3.5 space-y-2.5 animate-pulse"
              >
                <div className="flex items-center justify-between">
                  <div className="h-4 w-16 rounded bg-[#1d222e]" />
                  <div className="h-3 w-12 rounded bg-[#1d222e]" />
                </div>
                <div className="h-4 w-4/5 rounded bg-[#1d222e]" />
                <div className="h-3 w-2/5 rounded bg-[#1d222e]" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="m-2 rounded-lg border border-rose-500/25 bg-rose-500/10 p-4 text-sm text-rose-200 space-y-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-medium text-rose-100">Error de conexión</p>
                <p className="text-xs text-rose-200/80 leading-relaxed">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-md bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 px-2.5 py-1 text-xs font-medium text-rose-100 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reintentar
            </button>
          </div>
        ) : entries.length === 0 ? (
          <div className="px-4 py-12 text-center space-y-2.5">
            <p className="text-sm font-medium text-slate-300">No se encontraron entradas</p>
            <p className="text-xs text-slate-500">
              {hasActiveFilters
                ? 'Prueba ajustando o limpiando los filtros actuales.'
                : 'Aún no hay entradas registradas en la base de datos.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="mt-1 inline-flex items-center rounded-md border border-[#252b38] bg-[#141720] hover:bg-[#1a1e29] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors"
              >
                Restablecer filtros
              </button>
            )}
          </div>
        ) : (
          entries.map((entry) => {
            const isSelected = entry.id === selectedId
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => onSelect(entry.id)}
                className={`w-full text-left rounded-lg border p-3 transition-colors ${
                  isSelected
                    ? 'bg-[#161923] border-indigo-500/45 shadow-sm'
                    : 'bg-[#101218] border-[#1c202a] hover:border-[#2a303f] hover:bg-[#13161e]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium border ${TYPE_STYLES[entry.type]}`}
                    >
                      {entry.type}
                    </span>
                    {entry.language && (
                      <span className="text-[11px] font-mono text-slate-500 truncate">
                        {entry.language}
                      </span>
                    )}
                  </div>
                  {entry.isFavorite && (
                    <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400 shrink-0" />
                  )}
                </div>

                <h3 className="text-[13px] font-medium text-slate-100 leading-snug line-clamp-2">
                  {entry.title}
                </h3>

                {entry.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {entry.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-[#1a1e29] px-1.5 py-0.5 text-[11px] text-slate-400"
                      >
                        #{tag}
                      </span>
                    ))}
                    {entry.tags.length > 3 && (
                      <span className="px-1 py-0.5 text-[11px] text-slate-500">
                        +{entry.tags.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </button>
            )
          })
        )}
      </div>
    </section>
  )
}
