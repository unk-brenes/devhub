import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ApiError,
  createEntry,
  deleteEntry,
  getEntries,
  getTags,
  updateEntry,
} from './api/devhubApi'
import { CommandPalette } from './components/CommandPalette'
import { EntryDetail } from './components/EntryDetail'
import { EntryFormModal } from './components/EntryFormModal'
import { EntryList } from './components/EntryList'
import { Sidebar } from './components/Sidebar'
import type { EntryDto, EntryPayload, EntryType, TagDto } from './types/devhub'

function App() {
  const [selectedType, setSelectedType] = useState<EntryType | undefined>(undefined)
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [selectedTag, setSelectedTag] = useState<string | undefined>(undefined)
  const [searchInput, setSearchInput] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  const [entriesResult, setEntriesResult] = useState<{
    key: string
    items: EntryDto[]
    error: string | null
  }>({
    key: '',
    items: [],
    error: null,
  })

  const [tagsResult, setTagsResult] = useState<{
    token: number
    items: TagDto[]
  }>({
    token: -1,
    items: [],
  })

  const [selectedEntryId, setSelectedEntryId] = useState<number | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<EntryDto | null>(null)
  const [isPaletteOpen, setIsPaletteOpen] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim())
    }, 250)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    function handleGlobalKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsPaletteOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    getTags(controller.signal)
      .then((data) => {
        setTagsResult({ token: reloadToken, items: data })
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setTagsResult({ token: reloadToken, items: [] })
      })

    return () => controller.abort()
  }, [reloadToken])

  const entriesQueryKey = useMemo(
    () =>
      JSON.stringify({
        type: selectedType ?? null,
        tag: selectedTag ?? null,
        q: debouncedQuery || null,
        favorite: onlyFavorites,
        reloadToken,
      }),
    [selectedType, selectedTag, debouncedQuery, onlyFavorites, reloadToken],
  )

  useEffect(() => {
    const controller = new AbortController()

    getEntries(
      {
        type: selectedType,
        tag: selectedTag,
        q: debouncedQuery || undefined,
        favorite: onlyFavorites || undefined,
      },
      controller.signal,
    )
      .then((data) => {
        setEntriesResult({ key: entriesQueryKey, items: data, error: null })
        setSelectedEntryId((current) => {
          if (current !== null && data.some((item) => item.id === current)) {
            return current
          }
          return data[0]?.id ?? null
        })
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        const message =
          err instanceof ApiError
            ? err.message
            : 'Ocurrió un error inesperado al cargar las entradas.'
        setEntriesResult({ key: entriesQueryKey, items: [], error: message })
        setSelectedEntryId(null)
      })

    return () => controller.abort()
  }, [entriesQueryKey, selectedType, selectedTag, debouncedQuery, onlyFavorites])

  const entriesLoading = entriesResult.key !== entriesQueryKey
  const entries = entriesLoading ? [] : entriesResult.items
  const entriesError = entriesLoading ? null : entriesResult.error

  const tagsLoading = tagsResult.token !== reloadToken
  const tags = tagsResult.items

  const hasActiveFilters = Boolean(
    selectedType || onlyFavorites || selectedTag || searchInput.trim(),
  )

  const handleClearFilters = useCallback(() => {
    setSelectedType(undefined)
    setOnlyFavorites(false)
    setSelectedTag(undefined)
    setSearchInput('')
    setDebouncedQuery('')
  }, [])

  const handleRetry = useCallback(() => {
    setReloadToken((n) => n + 1)
  }, [])

  const handleOpenCreate = useCallback(() => {
    setActionError(null)
    setEditingEntry(null)
    setIsFormOpen(true)
  }, [])

  const handleOpenEdit = useCallback((entry: EntryDto) => {
    setActionError(null)
    setEditingEntry(entry)
    setIsFormOpen(true)
  }, [])

  const handleSaveEntry = useCallback(
    async (payload: EntryPayload, entryId?: number) => {
      const saved = entryId ? await updateEntry(entryId, payload) : await createEntry(payload)
      setIsFormOpen(false)
      setEditingEntry(null)
      setActionError(null)
      setSelectedEntryId(saved.id)
      setReloadToken((n) => n + 1)
    },
    [],
  )

  const handleDeleteEntry = useCallback(async (entry: EntryDto) => {
    setActionError(null)
    try {
      await deleteEntry(entry.id)
      setSelectedEntryId((current) => (current === entry.id ? null : current))
      setReloadToken((n) => n + 1)
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'No se pudo eliminar la entrada.'
      setActionError(message)
      throw err
    }
  }, [])

  const handleToggleFavorite = useCallback(async (entry: EntryDto) => {
    setActionError(null)
    try {
      const updated = await updateEntry(entry.id, {
        type: entry.type,
        title: entry.title,
        content: entry.content,
        notes: entry.notes,
        language: entry.language,
        isFavorite: !entry.isFavorite,
        tags: entry.tags,
      })
      setSelectedEntryId(updated.id)
      setReloadToken((n) => n + 1)
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'No se pudo actualizar el estado de favorito.'
      setActionError(message)
    }
  }, [])

  const handleSelectFromPalette = useCallback((entry: EntryDto) => {
    setSelectedType(undefined)
    setOnlyFavorites(false)
    setSelectedTag(undefined)
    setSearchInput('')
    setDebouncedQuery('')
    setSelectedEntryId(entry.id)
  }, [])

  const selectedEntry = entries.find((item) => item.id === selectedEntryId) ?? null

  return (
    <div className="min-h-screen lg:h-screen w-full bg-[#0b0d11] text-slate-100 flex flex-col lg:flex-row lg:overflow-hidden">
      <Sidebar
        selectedType={selectedType}
        onSelectType={setSelectedType}
        onlyFavorites={onlyFavorites}
        onToggleFavorites={() => setOnlyFavorites((prev) => !prev)}
        selectedTag={selectedTag}
        onSelectTag={setSelectedTag}
        tags={tags}
        tagsLoading={tagsLoading}
        onCreateNew={handleOpenCreate}
        onOpenPalette={() => setIsPaletteOpen(true)}
      />

      <EntryList
        entries={entries}
        selectedId={selectedEntryId}
        onSelect={setSelectedEntryId}
        searchQuery={searchInput}
        onSearchChange={setSearchInput}
        loading={entriesLoading}
        error={entriesError}
        onRetry={handleRetry}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
      />

      <EntryDetail
        entry={selectedEntry}
        loading={entriesLoading}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteEntry}
        onToggleFavorite={handleToggleFavorite}
        actionError={actionError}
      />

      {isFormOpen && (
        <EntryFormModal
          entry={editingEntry}
          availableTags={tags}
          onClose={() => {
            setIsFormOpen(false)
            setEditingEntry(null)
          }}
          onSave={handleSaveEntry}
        />
      )}

      {isPaletteOpen && (
        <CommandPalette
          onClose={() => setIsPaletteOpen(false)}
          onSelectEntry={handleSelectFromPalette}
        />
      )}
    </div>
  )
}

export default App
