import { Code2, FileText, Hash, Layers, Plus, Search, Sparkles, Star } from 'lucide-react'
import type { EntryType, TagDto } from '../types/devhub'

interface SidebarProps {
  selectedType: EntryType | undefined
  onSelectType: (type: EntryType | undefined) => void
  onlyFavorites: boolean
  onToggleFavorites: () => void
  selectedTag: string | undefined
  onSelectTag: (tag: string | undefined) => void
  tags: TagDto[]
  tagsLoading: boolean
  onCreateNew: () => void
  onOpenPalette: () => void
}

const CATEGORIES: Array<{
  label: string
  type: EntryType | undefined
  icon: typeof Layers
}> = [
  { label: 'Todos', type: undefined, icon: Layers },
  { label: 'Snippets', type: 'Snippet', icon: Code2 },
  { label: 'Prompts', type: 'Prompt', icon: Sparkles },
  { label: 'Decisiones (ADR)', type: 'ADR', icon: FileText },
]

export function Sidebar({
  selectedType,
  onSelectType,
  onlyFavorites,
  onToggleFavorites,
  selectedTag,
  onSelectTag,
  tags,
  tagsLoading,
  onCreateNew,
  onOpenPalette,
}: SidebarProps) {
  return (
    <aside className="w-full lg:w-64 lg:shrink-0 border-b lg:border-b-0 lg:border-r border-[#1f242d] bg-[#0e1015] flex flex-col lg:h-full">
      <div className="px-4 py-3 border-b border-[#1f242d] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-6 w-6 rounded-md bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center text-indigo-300 text-xs font-semibold">
            D
          </div>
          <span className="text-sm font-semibold tracking-tight text-slate-100">DevHub</span>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center gap-1 rounded-md bg-indigo-600 hover:bg-indigo-500 px-2.5 py-1 text-xs font-medium text-white transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          Nuevo
        </button>
      </div>

      <div className="p-3 space-y-5 lg:flex-1 lg:overflow-y-auto">
        <button
          type="button"
          onClick={onOpenPalette}
          className="w-full flex items-center justify-between rounded-md border border-[#222733] bg-[#13161f] hover:border-[#2e3546] px-2.5 py-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-slate-500" />
            Búsqueda rápida...
          </span>
          <kbd className="rounded border border-[#272d3a] bg-[#0e1015] px-1.5 py-0.5 text-[10px] font-mono text-slate-500">
            Ctrl+K
          </kbd>
        </button>

        <nav aria-label="Categorías" className="space-y-1">
          <p className="px-2.5 pb-1 text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Biblioteca
          </p>
          {CATEGORIES.map(({ label, type, icon: Icon }) => {
            const active = selectedType === type
            return (
              <button
                key={label}
                type="button"
                onClick={() => onSelectType(type)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] font-medium transition-colors ${
                  active
                    ? 'bg-[#1b1f29] text-white'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#151821]'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-indigo-400' : 'text-slate-500'}`} />
                <span className="truncate">{label}</span>
              </button>
            )
          })}
        </nav>

        <div className="space-y-1">
          <p className="px-2.5 pb-1 text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Vistas rápidas
          </p>
          <button
            type="button"
            onClick={onToggleFavorites}
            aria-pressed={onlyFavorites}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[13px] font-medium transition-colors ${
              onlyFavorites
                ? 'bg-amber-500/12 text-amber-200 border border-amber-500/25'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#151821] border border-transparent'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Star
                className={`h-4 w-4 ${
                  onlyFavorites ? 'text-amber-400 fill-amber-400' : 'text-slate-500'
                }`}
              />
              Favoritos
            </span>
          </button>
        </div>

        <div className="space-y-1">
          <div className="px-2.5 pb-1 flex items-center justify-between">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Etiquetas
            </p>
            {selectedTag && (
              <button
                type="button"
                onClick={() => onSelectTag(undefined)}
                className="text-[11px] text-indigo-400 hover:text-indigo-300"
              >
                Limpiar
              </button>
            )}
          </div>

          {tagsLoading ? (
            <div className="space-y-1.5 px-2.5 py-1">
              <div className="h-5 rounded bg-[#171a23] animate-pulse" />
              <div className="h-5 rounded bg-[#171a23] animate-pulse w-4/5" />
              <div className="h-5 rounded bg-[#171a23] animate-pulse w-3/5" />
            </div>
          ) : tags.length === 0 ? (
            <p className="px-2.5 py-1 text-xs text-slate-500">Sin etiquetas disponibles.</p>
          ) : (
            <div className="space-y-0.5">
              {tags.map((tag) => {
                const active = selectedTag === tag.name
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => onSelectTag(active ? undefined : tag.name)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[13px] transition-colors ${
                      active
                        ? 'bg-[#1b1f29] text-white font-medium'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-[#151821]'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Hash className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-indigo-400' : 'text-slate-500'}`} />
                      <span className="truncate">{tag.name}</span>
                    </span>
                    <span className="ml-2 text-[11px] tabular-nums text-slate-500">
                      {tag.entryCount}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
