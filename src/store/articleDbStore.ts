// ============================================================================
// Article Store — IndexedDB-backed article management
// ============================================================================

import { create } from 'zustand'
import { db, type Article, type Category, type Tag, type Collection, type Note } from '../db/database'

interface ArticleState {
  articles: Article[]
  currentArticle: Article | null
  categories: Category[]
  tags: Tag[]
  collections: Collection[]
  loading: boolean
  error: string | null

  // Actions
  loadArticles: () => Promise<void>
  loadArticle: (slug: string) => Promise<void>
  createArticle: (data: Partial<Article>) => Promise<Article>
  updateArticle: (id: string, data: Partial<Article>) => Promise<void>
  deleteArticle: (id: string) => Promise<void>
  toggleFavorite: (id: string) => Promise<void>
  searchArticles: (query: string) => Promise<Article[]>

  // Categories
  loadCategories: () => Promise<void>
  createCategory: (data: Partial<Category>) => Promise<Category>

  // Tags
  loadTags: () => Promise<void>
  createTag: (name: string, color?: string) => Promise<Tag>

  // Collections
  loadCollections: () => Promise<void>
  createCollection: (data: Partial<Collection>) => Promise<Collection>
}

export const useArticleDbStore = create<ArticleState>((set, get) => ({
  articles: [],
  currentArticle: null,
  categories: [],
  tags: [],
  collections: [],
  loading: false,
  error: null,

  loadArticles: async () => {
    set({ loading: true, error: null })
    try {
      const articles = await db.articles.orderBy('updatedAt').reverse().toArray()
      set({ articles, loading: false })
    } catch (e: any) {
      set({ error: e.message, loading: false })
    }
  },

  loadArticle: async (slug: string) => {
    set({ loading: true, error: null })
    try {
      const article = await db.articles.where('slug').equals(slug).first()
      if (article) {
        // Update last viewed
        await db.articles.update(article.id, { lastViewedAt: Date.now() })
        set({ currentArticle: { ...article, lastViewedAt: Date.now() }, loading: false })
      } else {
        set({ error: 'Article not found', loading: false })
      }
    } catch (e: any) {
      set({ error: e.message, loading: false })
    }
  },

  createArticle: async (data) => {
    const now = Date.now()
    const article: Article = {
      id: `art_${now}_${Math.random().toString(36).slice(2, 8)}`,
      slug: data.slug || data.title?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'untitled',
      title: data.title || 'Untitled',
      subtitle: data.subtitle,
      categoryId: data.categoryId || 'general',
      tags: data.tags || [],
      collectionIds: data.collectionIds || [],
      isFavorite: false,
      isDraft: data.isDraft ?? true,
      rawHtml: data.rawHtml || '',
      rawHtmlHash: '',
      createdAt: now,
      updatedAt: now,
    }
    await db.articles.add(article)
    set((s) => ({ articles: [article, ...s.articles] }))
    return article
  },

  updateArticle: async (id, data) => {
    await db.articles.update(id, { ...data, updatedAt: Date.now() })
    set((s) => ({
      articles: s.articles.map((a) => a.id === id ? { ...a, ...data, updatedAt: Date.now() } : a),
      currentArticle: s.currentArticle?.id === id ? { ...s.currentArticle, ...data, updatedAt: Date.now() } : s.currentArticle,
    }))
  },

  deleteArticle: async (id) => {
    await db.articles.delete(id)
    await db.notes.where('articleId').equals(id).delete()
    await db.highlights.where('articleId').equals(id).delete()
    await db.references.where('articleId').equals(id).delete()
    await db.internalLinks.where('sourceArticleId').equals(id).delete()
    set((s) => ({
      articles: s.articles.filter((a) => a.id !== id),
      currentArticle: s.currentArticle?.id === id ? null : s.currentArticle,
    }))
  },

  toggleFavorite: async (id) => {
    const article = get().articles.find((a) => a.id === id)
    if (!article) return
    const newFav = !article.isFavorite
    await db.articles.update(id, { isFavorite: newFav })
    set((s) => ({
      articles: s.articles.map((a) => a.id === id ? { ...a, isFavorite: newFav } : a),
      currentArticle: s.currentArticle?.id === id ? { ...s.currentArticle, isFavorite: newFav } : s.currentArticle,
    }))
  },

  searchArticles: async (query) => {
    if (!query.trim()) return []
    const lower = query.toLowerCase()
    return db.articles
      .filter((a) =>
        a.title.toLowerCase().includes(lower) ||
        a.tags.some((t) => t.toLowerCase().includes(lower))
      )
      .toArray()
  },

  loadCategories: async () => {
    const categories = await db.categories.toArray()
    set({ categories })
  },

  createCategory: async (data) => {
    const cat: Category = {
      id: `cat_${Date.now()}`,
      name: data.name || 'Untitled',
      slug: data.slug || data.name?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'untitled',
      parentId: data.parentId,
      icon: data.icon,
      order: data.order ?? 0,
    }
    await db.categories.add(cat)
    set((s) => ({ categories: [...s.categories, cat] }))
    return cat
  },

  loadTags: async () => {
    const tags = await db.tags.toArray()
    set({ tags })
  },

  createTag: async (name, color) => {
    const tag: Tag = { id: `tag_${Date.now()}`, name, color, createdAt: Date.now() }
    await db.tags.add(tag)
    set((s) => ({ tags: [...s.tags, tag] }))
    return tag
  },

  loadCollections: async () => {
    const collections = await db.collections.toArray()
    set({ collections })
  },

  createCollection: async (data) => {
    const col: Collection = {
      id: `col_${Date.now()}`,
      name: data.name || 'Untitled',
      description: data.description,
      parentId: data.parentId,
      icon: data.icon,
      order: data.order ?? 0,
      createdAt: Date.now(),
    }
    await db.collections.add(col)
    set((s) => ({ collections: [...s.collections, col] }))
    return col
  },
}))
