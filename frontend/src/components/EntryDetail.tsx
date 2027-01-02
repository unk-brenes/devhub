import { Calendar, FileCode2, Hash, Loader2, Pencil, Star, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { EntryDto, EntryType } from '../types/devhub'
import { CodeBlock } from './CodeBlock'

interface EntryDetailProps {
  entry: EntryDto | null
  loading: boolean
  onEdit: (entry: EntryDto) => void
  onDelete: (entry: EntryDto) => Promise<void>
  onToggleFavorite: (entry: EntryDto) => Promise<void>
  actionError: string | null
}

const TYPE_STYLES: Record<EntryType, string> = {
  Snippet: 'bg-sky-500/10 text-sky-300 border-sky-500/25',
  Prompt: 'bg-violet-500/10 text-violet-300 border-violet-500/25',
  ADR: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
}

function formatDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('es-ES', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function EntryDetail({
  entry,
  loading,
  onEdit,
  onDelete,
  onToggleFavorite,
  actionError,
}: EntryDetailProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [togglingFavorite, setTogglingFavorite] = useState(false)

  const isConfirmingDelete = entry !== null && confirmDeleteId === entry.id

  async function handleFavoriteClick() {
    if (!entry || togglingFavorite) return
    setTogglingFavorite(true)
    try {
      await onToggleFavorite(entry)
    } finally {
      setTogglingFavorite(false)
    }
  }

  async function handleConfirmDelete() {
    if (!entry || deleting) return
    setDeleting(true)
    try {
      await onDelete(entry)
      setConfirmDeleteId(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <main className="flex-1 min-w-0 bg-[#0b0d11] lg:h-full lg:overflow-y-auto">
      {loading && !entry ? (
        <div className="max-w-4xl mx-auto p-6 lg:p-8 space-y-6 animate-pulse">
          <div className="h-5 w-24 rounded bg-[#161923]" />
          <div className="h-8 w-3/4 rounded bg-[#161923]" />
          <div className="h-16 rounded-lg bg-[#12151c]" />
          <div className="h-64 rounded-lg bg-[#12151c]" />
        </div>
      ) : !entry ? (
        <div className="h-full min-h-[280px] flex flex-col items-center justify-center p-8 text-center">
          <div className="h-11 w-11 rounded-xl border border-[#1f242d] bg-[#111319] flex items-center justify-center text-slate-500 mb-3">
            <FileCode2 className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-slate-300">Selecciona una entrada</p>
          <p className="mt-1 text-xs text-slate-500 max-w-xs">
            Elige un snippet, prompt o ADR de la lista para ver su contenido, notas y copiarlo.
          </p>
        </div>
      ) : (
        <article className="max-w-4xl mx-auto p-6 lg:p-8 space-y-6">
          {actionError && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200">
              {actionError}
            </div>
          )}

          <header className="space-y-3 border-b border-[#1f242d] pb-5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium border ${TYPE_STYLES[entry.type]}`}
                >
                  {entry.type}
                </span>

                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  Actualizado: {formatDate(entry.updatedAt)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleFavoriteClick}
                  disabled={togglingFavorite}
                  aria-pressed={entry.isFavorite}
                  title={entry.isFavorite ? 'Quitar de favoritos' : 'Marcar como favorito'}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-60 ${
                    entry.isFavorite
                      ? 'bg-amber-500/12 text-amber-200 border-amber-500/30 hover:bg-amber-500/20'
                      : 'bg-[#131620] text-slate-300 border-[#232834] hover:bg-[#1a1f2d]'
                  }`}
                >
                  {togglingFavorite ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Star
                      className={`h-3.5 w-3.5 ${
                        entry.isFavorite ? 'text-amber-400 fill-amber-400' : 'text-slate-400'
                      }`}
                    />
                  )}
                  Favorito
                </button>

                <button
                  type="button"
                  onClick={() => onEdit(entry)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#232834] bg-[#131620] hover:bg-[#1a1f2d] px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors"
                >
                  <Pencil className="h-3.5 w-3.5 text-slate-400" />
                  Editar
                </button>

                {isConfirmingDelete ? (
                  <div className="inline-flex items-center gap-1 rounded-md border border-rose-500/35 bg-rose-500/10 px-2 py-0.5">
                    <span className="text-[11px] text-rose-200 mr-1">¿Eliminar?</span>
                    <button
                      type="button"
                      onClick={handleConfirmDelete}
                      disabled={deleting}
                      className="rounded bg-rose-600 hover:bg-rose-500 px-2 py-0.5 text-[11px] font-medium text-white disabled:opacity-60"
                    >
                      {deleting ? 'Eliminando...' : 'Confirmar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      disabled={deleting}
                      className="rounded px-1.5 py-0.5 text-[11px] text-slate-300 hover:text-white"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(entry.id)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#232834] bg-[#131620] hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200 px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Eliminar
                  </button>
                )}
              </div>
            </div>

            <h1 className="text-xl lg:text-2xl font-semibold tracking-tight text-white">
              {entry.title}
            </h1>

            {entry.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {entry.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-md border border-[#222734] bg-[#131620] px-2 py-0.5 text-xs text-slate-300"
                  >
                    <Hash className="h-3 w-3 text-slate-500" />
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </header>

          {entry.notes && (
            <section
              aria-label="Notas de uso"
              className="rounded-lg border border-[#1f242d] bg-[#111319] p-4"
            >
              <h2 className="text-[11px] font-medium uppercase tracking-wider text-slate-500 mb-1.5">
                Notas de uso
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                {entry.notes}
              </p>
            </section>
          )}

          <section aria-label="Contenido">
            <CodeBlock code={entry.content} language={entry.language} />
          </section>
        </article>
      )}
    </main>
  )
}
