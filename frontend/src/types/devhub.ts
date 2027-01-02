export type EntryType = 'Snippet' | 'Prompt' | 'ADR'

export interface EntryDto {
  id: number
  type: EntryType
  title: string
  content: string
  notes: string | null
  language: string | null
  isFavorite: boolean
  createdAt: string
  updatedAt: string
  tags: string[]
}

export interface EntryPayload {
  type: EntryType
  title: string
  content: string
  notes: string | null
  language: string | null
  isFavorite: boolean
  tags: string[]
}

export interface TagDto {
  id: number
  name: string
  entryCount: number
}

export interface EntriesFilter {
  type?: EntryType
  tag?: string
  q?: string
  favorite?: boolean
}
