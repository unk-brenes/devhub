import { Calendar, FileCode2, Hash, Star } from 'lucide-react'
import type { EntryDto, EntryType } from '../types/devhub'
import { CodeBlock } from './CodeBlock'

interface EntryDetailProps {
  entry: EntryDto | null
  loading: boolean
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

export function EntryDetail({ entry, loading }: EntryDetailProps) {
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
          <header className="space-y-3 border-b border-[#1f242d] pb-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium border ${TYPE_STYLES[entry.type]}`}
              >
                {entry.type}
              </span>

              {entry.isFavorite && (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 text-xs text-amber-300">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  Favorito
                </span>
              )}

              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 ml-auto">
                <Calendar className="h-3.5 w-3.5" />
                Actualizado: {formatDate(entry.updatedAt)}
              </span>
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
            <section aria-label="Notas de uso" className="rounded-lg border border-[#1f242d] bg-[#111319] p-4">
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
