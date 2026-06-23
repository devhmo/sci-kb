import { create } from 'zustand'

export interface Section {
  id: string
  title: string
  level: 1 | 2 | 3
  isExpanded: boolean
  condensedLevel: 'none' | 'step-1' | 'step-2'
  hasSubsections: boolean
  children: Section[]
  href: string
}

export interface ArticleData {
  id: string
  slug: string
  title: string
  breadcrumbs: string[]
  sections: Section[]
  rawHtml: string
  lastUpdated?: string
}

interface ArticleState {
  currentArticle: ArticleData | null
  activeSectionId: string | null
  expandedSections: Set<string>

  setArticle: (article: ArticleData) => void
  setActiveSection: (id: string) => void
  toggleSection: (id: string) => void
  expandAll: () => void
  collapseAll: () => void
}

export const useArticleStore = create<ArticleState>((set, get) => ({
  currentArticle: null,
  activeSectionId: null,
  expandedSections: new Set(),

  setArticle: (article) => {
    const expanded = new Set<string>()
    const collectExpanded = (sections: Section[]) => {
      for (const s of sections) {
        if (s.isExpanded) expanded.add(s.id)
        collectExpanded(s.children)
      }
    }
    collectExpanded(article.sections)
    set({ currentArticle: article, expandedSections: expanded, activeSectionId: article.sections[0]?.id ?? null })
  },

  setActiveSection: (id) => set({ activeSectionId: id }),

  toggleSection: (id) => {
    const { expandedSections } = get()
    const next = new Set(expandedSections)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    set({ expandedSections: next })
  },

  expandAll: () => {
    const { currentArticle } = get()
    if (!currentArticle) return
    const ids = new Set<string>()
    const collect = (sections: Section[]) => {
      for (const s of sections) { ids.add(s.id); collect(s.children) }
    }
    collect(currentArticle.sections)
    set({ expandedSections: ids })
  },

  collapseAll: () => set({ expandedSections: new Set() }),
}))
