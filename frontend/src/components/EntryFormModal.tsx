import { AlertCircle, Hash, Loader2, Star, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ApiError, type ValidationErrors } from '../api/devhubApi'
import type { EntryDto, EntryPayload, EntryType, TagDto } from '../types/devhub'

interface EntryFormModalProps {
  entry: EntryDto | null
  availableTags: TagDto[]
  onClose: () => void
  onSave: (payload: EntryPayload, entryId?: number) => Promise<void>
}

const ENTRY_TYPES: Array<{ value: EntryType; label: string }> = [
  { value: 'Snippet', label: 'Snippet' },
  { value: 'Prompt', label: 'Prompt' },
  { value: 'ADR', label: 'ADR' },
]

const LANGUAGE_SUGGESTIONS = ['csharp', 'sql', 'typescript', 'markdown', 'bash', 'json']

export function EntryFormModal({
  entry,
  availableTags,
  onClose,
  onSave,
}: EntryFormModalProps) {
  const isEditing = entry !== null

  const [type, setType] = useState<EntryType>(entry?.type ?? 'Snippet')
  const [title, setTitle] = useState(entry?.title ?? '')
  const [language, setLanguage] = useState(entry?.language ?? '')
  const [tags, setTags] = useState<string[]>(entry?.tags ?? [])
  const [tagInput, setTagInput] = useState('')
  const [notes, setNotes] = useState(entry?.notes ?? '')
  const [content, setContent] = useState(entry?.content ?? '')
  const [isFavorite, setIsFavorite] = useState(entry?.isFavorite ?? false)

  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({})

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !saving) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, saving])

  const normalizedTagInput = tagInput.trim().toLowerCase()
  const tagSuggestions = availableTags
    .map((t) => t.name)
    .filter(
      (name) =>
        !tags.includes(name) &&
        (normalizedTagInput.length === 0 || name.includes(normalizedTagInput)),
    )
    .slice(0, 6)

  function addTag(raw: string) {
    const normalized = raw.trim().toLowerCase()
    if (!normalized) return
    if (!tags.includes(normalized)) {
      setTags((prev) => [...prev, normalized])
    }
    setTagInput('')
  }

  function removeTag(tagToRemove: string) {
    setTags((prev) => prev.filter((t) => t !== tagToRemove))
  }

  function handleTagKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag(tagInput)
      return
    }
    if (e.key === 'Backspace' && tagInput.length === 0 && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1))
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (saving) return

    const finalTags = [...tags]
    const pendingTag = tagInput.trim().toLowerCase()
    if (pendingTag && !finalTags.includes(pendingTag)) {
      finalTags.push(pendingTag)
    }

    setSaving(true)
    setFormError(null)
    setValidationErrors({})

    try {
      await onSave(
        {
          type,
          title,
          content,
          notes: notes.trim() ? notes.trim() : null,
          language: language.trim() ? language.trim() : null,
          isFavorite,
          tags: finalTags,
        },
        entry?.id,
      )
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message)
        if (err.validationErrors) {
          setValidationErrors(err.validationErrors)
        }
      } else {
        setFormError('No se pudo guardar la entrada. Inténtalo de nuevo.')
      }
      setSaving(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="entry-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) {
          onClose()
        }
      }}
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl border border-[#252b37] bg-[#101319] shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#1f242d] flex items-center justify-between">
          <h2 id="entry-modal-title" className="text-base font-semibold text-white">
            {isEditing ? 'Editar entrada' : 'Nueva entrada'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Cerrar modal"
            className="rounded-md p-1 text-slate-400 hover:text-white hover:bg-[#1a1e28] disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {formError && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-400">Tipo</span>
              <div className="inline-flex rounded-lg border border-[#232834] bg-[#0b0d11] p-0.5">
                {ENTRY_TYPES.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setType(option.value)}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                      type === option.value
                        ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-500/30'
                        : 'text-slate-400 hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsFavorite((prev) => !prev)}
              aria-pressed={isFavorite}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                isFavorite
                  ? 'bg-amber-500/15 text-amber-200 border-amber-500/30'
                  : 'bg-[#0b0d11] text-slate-400 border-[#232834] hover:text-slate-200'
              }`}
            >
              <Star
                className={`h-3.5 w-3.5 ${
                  isFavorite ? 'text-amber-400 fill-amber-400' : 'text-slate-500'
                }`}
              />
              Favorito
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="entry-title" className="block text-xs font-medium text-slate-400">
                Título <span className="text-rose-400">*</span>
              </label>
              <input
                id="entry-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Consulta EF Core con AsNoTracking"
                className="w-full rounded-md bg-[#0b0d11] border border-[#232834] px-3 py-1.5 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/60"
              />
              {validationErrors.title?.map((msg) => (
                <p key={msg} className="text-xs text-rose-400">
                  {msg}
                </p>
              ))}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="entry-language" className="block text-xs font-medium text-slate-400">
                Lenguaje
              </label>
              <input
                id="entry-language"
                type="text"
                list="language-suggestions"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                placeholder="csharp, sql..."
                className="w-full rounded-md bg-[#0b0d11] border border-[#232834] px-3 py-1.5 text-sm font-mono text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/60"
              />
              <datalist id="language-suggestions">
                {LANGUAGE_SUGGESTIONS.map((lang) => (
                  <option key={lang} value={lang} />
                ))}
              </datalist>
              {validationErrors.language?.map((msg) => (
                <p key={msg} className="text-xs text-rose-400">
                  {msg}
                </p>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="entry-tags" className="block text-xs font-medium text-slate-400">
              Etiquetas
            </label>
            <div className="rounded-md bg-[#0b0d11] border border-[#232834] px-2.5 py-1.5 flex flex-wrap items-center gap-1.5 focus-within:border-indigo-500/60">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded bg-[#181c26] border border-[#262c3a] px-2 py-0.5 text-xs text-slate-200"
                >
                  <Hash className="h-3 w-3 text-slate-500" />
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    aria-label={`Quitar etiqueta ${tag}`}
                    className="text-slate-400 hover:text-white ml-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <input
                id="entry-tags"
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="Escribe una etiqueta y pulsa Enter o coma..."
                className="flex-1 min-w-[180px] bg-transparent py-0.5 text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none"
              />
            </div>

            {tagSuggestions.length > 0 && (
              <div className="flex flex-wrap items-center gap-1 pt-0.5">
                <span className="text-[11px] text-slate-500 mr-1">Sugeridas:</span>
                {tagSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => addTag(suggestion)}
                    className="rounded border border-[#222733] bg-[#131620] hover:bg-[#1b202e] px-2 py-0.5 text-[11px] text-slate-300 transition-colors"
                  >
                    + #{suggestion}
                  </button>
                ))}
              </div>
            )}

            {validationErrors.tags?.map((msg) => (
              <p key={msg} className="text-xs text-rose-400">
                {msg}
              </p>
            ))}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="entry-notes" className="block text-xs font-medium text-slate-400">
              Notas de uso (opcional)
            </label>
            <textarea
              id="entry-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Cuándo usar este snippet, advertencias o contexto..."
              className="w-full rounded-md bg-[#0b0d11] border border-[#232834] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/60"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="entry-content" className="block text-xs font-medium text-slate-400">
              Contenido <span className="text-rose-400">*</span>
            </label>
            <textarea
              id="entry-content"
              rows={8}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Pega aquí el código, prompt o contenido del ADR..."
              className="w-full rounded-md bg-[#0b0d11] border border-[#232834] px-3 py-2 text-[13px] font-mono text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/60"
            />
            {validationErrors.content?.map((msg) => (
              <p key={msg} className="text-xs text-rose-400">
                {msg}
              </p>
            ))}
          </div>

          <div className="pt-2 border-t border-[#1f242d] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-md border border-[#252b38] bg-[#141720] hover:bg-[#1a1e29] px-3.5 py-1.5 text-xs font-medium text-slate-300 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 px-4 py-1.5 text-xs font-medium text-white disabled:opacity-60 transition-colors"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {isEditing ? 'Guardar cambios' : 'Crear entrada'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
