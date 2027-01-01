import { useCallback, useEffect, useMemo, useState } from 'react'
import { ApiError, getEntries, getTags } from './api/devhubApi'
import { EntryDetail } from './components/EntryDetail'
import { EntryList } from './components/EntryList'
import { Sidebar } from './components/Sidebar'
import type { EntryDto, EntryType, TagDto } from './types/devhub'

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

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim())
    }, 250)
    return () => window.clearTimeout(timer)
  }, [searchInput])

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

      <EntryDetail entry={selectedEntry} loading={entriesLoading} />
    </div>
  )
}

export default App
