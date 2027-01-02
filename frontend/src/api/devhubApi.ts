import type { EntriesFilter, EntryDto, EntryPayload, TagDto } from '../types/devhub'

const rawApiUrl = import.meta.env.VITE_API_URL?.trim()
export const API_BASE_URL = (rawApiUrl && rawApiUrl.length > 0 ? rawApiUrl : 'http://localhost:5171').replace(
  /\/+$/,
  '',
)

export type ValidationErrors = Record<string, string[]>

export class ApiError extends Error {
  readonly status?: number
  readonly isNetworkError: boolean
  readonly validationErrors?: ValidationErrors

  constructor(
    message: string,
    options?: {
      status?: number
      isNetworkError?: boolean
      validationErrors?: ValidationErrors
    },
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = options?.status
    this.isNetworkError = options?.isNetworkError ?? false
    this.validationErrors = options?.validationErrors
  }
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  if (response.status === 400) {
    try {
      const body = (await response.json()) as {
        title?: string
        errors?: Record<string, string[]>
      }

      if (body.errors && typeof body.errors === 'object') {
        const normalized: ValidationErrors = {}
        for (const [key, messages] of Object.entries(body.errors)) {
          if (Array.isArray(messages) && messages.length > 0) {
            normalized[key.toLowerCase()] = messages
          }
        }
        return new ApiError(body.title ?? 'Revisa los campos marcados antes de guardar.', {
          status: 400,
          validationErrors: normalized,
        })
      }
    } catch {
      // Fallback to generic HTTP error below
    }
  }

  return new ApiError(`Error del servidor (${response.status} ${response.statusText}).`, {
    status: response.status,
  })
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...init?.headers,
      },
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
    throw await parseErrorResponse(response)
  }

  if (response.status === 204) {
    return undefined as T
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
  return request<EntryDto[]>(`/api/entries${query ? `?${query}` : ''}`, { signal })
}

export function getEntryById(id: number, signal?: AbortSignal): Promise<EntryDto> {
  return request<EntryDto>(`/api/entries/${id}`, { signal })
}

export function createEntry(payload: EntryPayload): Promise<EntryDto> {
  return request<EntryDto>('/api/entries', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateEntry(id: number, payload: EntryPayload): Promise<EntryDto> {
  return request<EntryDto>(`/api/entries/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteEntry(id: number): Promise<void> {
  return request<void>(`/api/entries/${id}`, {
    method: 'DELETE',
  })
}

export function getTags(signal?: AbortSignal): Promise<TagDto[]> {
  return request<TagDto[]>('/api/tags', { signal })
}
