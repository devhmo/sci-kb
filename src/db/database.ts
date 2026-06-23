// ============================================================================
// Database — Dexie schema for local-first storage
// ============================================================================

import Dexie, { type EntityTable } from 'dexie'

export interface Article {
  id: string
  slug: string
  title: string
  subtitle?: string
  categoryId: string
  tags: string[]
  collectionIds: string[]
  isFavorite: boolean
  isDraft: boolean
  rawHtml: string
  rawHtmlHash: string
  domTreeJson?: string // Serialized DomNode tree (stored as JSON string)
  lastViewedAt?: number
  createdAt: number
  updatedAt: number
}

export interface Category {
  id: string
  name: string
  slug: string
  parentId?: string
  icon?: string
  order: number
}

export interface Tag {
  id: string
  name: string
  color?: string
  createdAt: number
}

export interface Collection {
  id: string
  name: string
  description?: string
  parentId?: string
  icon?: string
  order: number
  createdAt: number
}

export interface Note {
  id: string
  articleId: string
  sectionId: string
  content: string
  createdAt: number
  updatedAt: number
}

export interface Highlight {
  id: string
  articleId: string
  sectionId: string
  text: string
  startOffset: number
  endOffset: number
  color: 'yellow' | 'green' | 'blue' | 'pink' | 'orange'
  note?: string
  createdAt: number
}

export interface Reference {
  id: string
  articleId: string
  index: number
  authors: string
  title: string
  journal?: string
  year?: number
  doi?: string
  url?: string
}

export interface InternalLink {
  id: string
  sourceArticleId: string
  targetArticleId: string
  sourceSectionId: string
  context: string
}

const db = new Dexie('SciKB') as Dexie & {
  articles: EntityTable<Article, 'id'>
  categories: EntityTable<Category, 'id'>
  tags: EntityTable<Tag, 'id'>
  collections: EntityTable<Collection, 'id'>
  notes: EntityTable<Note, 'id'>
  highlights: EntityTable<Highlight, 'id'>
  references: EntityTable<Reference, 'id'>
  internalLinks: EntityTable<InternalLink, 'id'>
}

db.version(1).stores({
  articles: 'id, slug, title, categoryId, *tags, *collectionIds, isFavorite, createdAt, updatedAt, lastViewedAt',
  categories: 'id, slug, name, parentId',
  tags: 'id, name',
  collections: 'id, name, parentId',
  notes: 'id, articleId, sectionId, [articleId+sectionId]',
  highlights: 'id, articleId, sectionId',
  references: 'id, articleId, index',
  internalLinks: 'id, sourceArticleId, targetArticleId',
})

// Image cache table (separate version for schema evolution)
db.version(2).stores({
  articles: 'id, slug, title, categoryId, *tags, *collectionIds, isFavorite, createdAt, updatedAt, lastViewedAt',
  categories: 'id, slug, name, parentId',
  tags: 'id, name',
  collections: 'id, name, parentId',
  notes: 'id, articleId, sectionId, [articleId+sectionId]',
  highlights: 'id, articleId, sectionId',
  references: 'id, articleId, index',
  internalLinks: 'id, sourceArticleId, targetArticleId',
  imageCache: 'url, cachedAt',
})

export { db }
