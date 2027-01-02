import { CornerDownLeft, Search, Star } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { getEntries } from '../api/devhubApi'
import type { EntryDto, EntryType } from '../types/devhub'

interface CommandPaletteProps {
  onClose: () => void
  onSelectEntry: (entry: EntryDto) => void
}

const TYPE_BADGE: Record<EntryType, string> = {
  Snippet: 'bg-sky-500/10 text-sky-300 border-sky-500/20',
  Prompt: 'bg-violet-500/10 text-violet-300 border-violet-500/20',
  ADR: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
}

export function CommandPalette({ onClose, onSelectEntry }: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [searchResult, setSearchResult] = useState<{
    key: string
    items: EntryDto[]
  }>({ key: '', items: [] })

  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim())
    }, 150)
    return () => window.clearTimeout(timer)
  }, [query])

  const queryKey = debouncedQuery || '__all__'

  useEffect(() => {
    const controller = new AbortController()

    getEntries({ q: debouncedQuery || undefined }, controller.signal)
      .then((data) => {
        setSearchResult({ key: queryKey, items: data })
        setActiveIndex(0)
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setSearchResult({ key: queryKey, items: [] })
      })

    return () => controller.abort()
  }, [debouncedQuery, queryKey])

  const loading = searchResult.key !== queryKey
  const results = loading ? [] : searchResult.items
  const safeActiveIndex = results.length === 0 ? 0 : Math.min(activeIndex, results.length - 1)

  useEffect(() => {
    const activeEl = listRef.current?.querySelector<HTMLElement>(
      `[data-palette-index="${safeActiveIndex}"]`,
    )
    activeEl?.scrollIntoView({ block: 'nearest' })
  }, [safeActiveIndex])

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (results.length > 0) {
        setActiveIndex((prev) => (prev + 1) % results.length)
      }
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (results.length > 0) {
        setActiveIndex((prev) => (prev - 1 + results.length) % results.length)
      }
      return
    }
    if (e.key === 'Enter' && results[safeActiveIndex]) {
      e.preventDefault()
      onSelectEntry(results[safeActiveIndex])
      onClose()
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Buscador rápido"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-xs pt-[12vh] px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="w-full max-w-xl rounded-xl border border-[#272d3a] bg-[#101319] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[#1f242d]">
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar snippets, prompts o decisiones..."
            className="flex-1 bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
          <kbd className="rounded border border-[#272d3a] bg-[#161a23] px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
            ESC
          </kbd>
        </div>

        <div ref={listRef} className="max-h-80 overflow-y-auto p-2 space-y-1">
          {loading ? (
            <p className="px-3 py-6 text-center text-xs text-slate-500">Buscando...</p>
          ) : results.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-slate-500">
              No se encontraron coincidencias.
            </p>
          ) : (
            results.map((item, idx) => {
              const active = idx === safeActiveIndex
              return (
                <button
                  key={item.id}
                  type="button"
                  data-palette-index={idx}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onSelectEntry(item)
                    onClose()
                  }}
                  className={`w-full text-left flex items-center justify-between gap-3 rounded-lg px-3 py-2 transition-colors ${
                    active ? 'bg-[#1b202c] text-white' : 'text-slate-300 hover:bg-[#151923]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`inline-flex shrink-0 items-center rounded px-1.5 py-0.5 text-[10px] font-medium border ${TYPE_BADGE[item.type]}`}
                    >
                      {item.type}
                    </span>
                    <span className="truncate text-[13px] font-medium">{item.title}</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.isFavorite && (
                      <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                    )}
                    {active && <CornerDownLeft className="h-3.5 w-3.5 text-slate-400" />}
                  </div>
                </button>
              )
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-[#1f242d] bg-[#0d1015] flex items-center justify-between text-[11px] text-slate-500">
          <span>↑/↓ para navegar</span>
          <span>Enter para abrir</span>
        </div>
      </div>
    </div>
  )
}
