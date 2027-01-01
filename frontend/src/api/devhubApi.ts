import type { EntriesFilter, EntryDto, TagDto } from '../types/devhub'

const rawApiUrl = import.meta.env.VITE_API_URL?.trim()
export const API_BASE_URL = (rawApiUrl && rawApiUrl.length > 0 ? rawApiUrl : 'http://localhost:5171').replace(
  /\/+$/,
  '',
)

export class ApiError extends Error {
  readonly status?: number
  readonly isNetworkError: boolean

  constructor(message: string, options?: { status?: number; isNetworkError?: boolean }) {
    super(message)
    this.name = 'ApiError'
    this.status = options?.status
    this.isNetworkError = options?.isNetworkError ?? false
  }
}

async function requestJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Accept: 'application/json' },
      signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }
    throw new ApiError(
      `No se pudo conectar con el backend en ${API_BASE_URL}. Verifica que la API esté ejecutándose.`,
      { isNetworkError: true },
    )
  }

  if (!response.ok) {
    throw new ApiError(`Error del servidor (${response.status} ${response.statusText}).`, {
      status: response.status,
    })
  }

  return (await response.json()) as T
}

export function getEntries(filters: EntriesFilter = {}, signal?: AbortSignal): Promise<EntryDto[]> {
  const params = new URLSearchParams()

  if (filters.type) {
    params.set('type', filters.type)
  }
  if (filters.tag?.trim()) {
    params.set('tag', filters.tag.trim())
  }
  if (filters.q?.trim()) {
    params.set('q', filters.q.trim())
  }
  if (filters.favorite) {
    params.set('favorite', 'true')
  }

  const query = params.toString()
  return requestJson<EntryDto[]>(`/api/entries${query ? `?${query}` : ''}`, signal)
}

export function getEntryById(id: number, signal?: AbortSignal): Promise<EntryDto> {
  return requestJson<EntryDto>(`/api/entries/${id}`, signal)
}

export function getTags(signal?: AbortSignal): Promise<TagDto[]> {
  return requestJson<TagDto[]>('/api/tags', signal)
}
