// ============================================================================
// Article Page — Full article view with interactive components
// ============================================================================

import { useEffect, useState, useMemo, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useArticleStore } from '@/store/articleStore'
import { useArticleDbStore } from '@/store/articleDbStore'
import { useAppStore } from '@/store/appStore'
import ArticleHeader from '@/components/article/ArticleHeader'
import SectionBlock from '@/components/article/SectionBlock'
import TableOfContents from '@/components/article/TableOfContents'
import DataTable from '@/components/article/DataTable'
import { HighlightsPanel, HighlightPopover } from '@/components/article/HighlightsNotes'
import { extractSectionsFromHtml, extractTables, extractReferences } from '@/importers/content-extractor'
import { sampleHtml } from '@/data/sample-article'
import { db, type Highlight, type Note } from '@/db/database'
import type { Section } from '@/store/articleStore'

export default function ArticlePage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { currentArticle, setArticle } = useArticleStore()
  const { currentArticle: dbArticle, loadArticle, toggleFavorite } = useArticleDbStore()
  const { sidebarOpen } = useAppStore()

  const [highlights, setHighlights] = useState<Highlight[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [showHighlightsPanel, setShowHighlightsPanel] = useState(false)

  // Extract structured content from HTML
  const rawHtml = currentArticle?.rawHtml || sampleHtml

  const extractedSections = useMemo(() => extractSectionsFromHtml(rawHtml), [rawHtml])
  const tables = useMemo(() => extractTables(rawHtml), [rawHtml])
  const references = useMemo(() => extractReferences(rawHtml), [rawHtml])

  // Load article on mount
  useEffect(() => {
    if (currentArticle?.slug === slug) return

    if (slug) {
      loadArticle(slug).catch(() => {})
    }

    // Build sections from extracted data
    const sections: Section[] = extractedSections.map((s) => ({
      id: s.id,
      title: s.title,
      level: s.level,
      isExpanded: s.isExpanded,
      condensedLevel: s.condensedLevel,
      hasSubsections: s.children.length > 0,
      children: s.children.map((c) => ({
        id: c.id,
        title: c.title,
        level: c.level,
        isExpanded: c.isExpanded,
        condensedLevel: c.condensedLevel,
        hasSubsections: c.children.length > 0,
        children: c.children.map((cc) => ({
          id: cc.id,
          title: cc.title,
          level: cc.level,
          isExpanded: cc.isExpanded,
          condensedLevel: cc.condensedLevel,
          hasSubsections: false,
          children: [],
          href: '',
        })),
        href: '',
      })),
      href: '',
    }))

    setArticle({
      id: `article_${slug || 'sample'}`,
      slug: slug || 'foreign-body-aspiration',
      title: 'Foreign body aspiration',
      breadcrumbs: ['Clinical Care', 'Foreign body aspiration'],
      sections,
      rawHtml: sampleHtml,
      lastUpdated: 'Apr 15, 2025',
    })
  }, [slug, setArticle, currentArticle?.slug, extractedSections, loadArticle])

  // Load highlights and notes
  useEffect(() => {
    if (!currentArticle) return

    const articleId = currentArticle.id
    db.highlights.where('articleId').equals(articleId).toArray().then(setHighlights)
    db.notes.where('articleId').equals(articleId).toArray().then(setNotes)
  }, [currentArticle])

  // Text selection for highlighting
  const handleTextSelect = useCallback(() => {
    const selection = window.getSelection()
    if (!selection || selection.isCollapsed) return

    const text = selection.toString().trim()
    if (!text || text.length < 2) return

    // Get selection position for popover
    const range = selection.getRangeAt(0)
    const rect = range.getBoundingClientRect()

    // For now, just show the highlight panel
    setShowHighlightsPanel(true)
  }, [])

  // Handle highlight creation
  const handleHighlightCreate = useCallback(async (color: string) => {
    const selection = window.getSelection()
    if (!selection || !currentArticle) return

    const text = selection.toString().trim()
    if (!text) return

    const highlight: Highlight = {
      id: `hl_${Date.now()}`,
      articleId: currentArticle.id,
      sectionId: 'unknown',
      text,
      startOffset: 0,
      endOffset: text.length,
      color: color as any,
      createdAt: Date.now(),
    }

    await db.highlights.add(highlight)
    setHighlights((prev) => [...prev, highlight])
    selection.empty()
  }, [currentArticle])

  // Handle highlight deletion
  const handleHighlightDelete = useCallback(async (id: string) => {
    await db.highlights.delete(id)
    setHighlights((prev) => prev.filter((h) => h.id !== id))
  }, [])

  // Handle note deletion
  const handleNoteDelete = useCallback(async (id: string) => {
    await db.notes.delete(id)
    setNotes((prev) => prev.filter((n) => n.id !== id))
  }, [])

  if (!currentArticle) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
          <p className="text-sm text-gray-500">Loading article…</p>
        </div>
      </div>
    )
  }

  const hasToc = !sidebarOpen
  const articleId = currentArticle.id

  return (
    <div
      className={`transition-all duration-200 ${hasToc ? 'xl:mr-[200px]' : ''}`}
      onMouseUp={handleTextSelect}
    >
      <div className="max-w-4xl mx-auto">
        <ArticleHeader
          title={currentArticle.title}
          breadcrumbs={currentArticle.breadcrumbs}
          lastUpdated={currentArticle.lastUpdated}
          isFavorite={dbArticle?.isFavorite}
          onToggleFavorite={dbArticle ? () => toggleFavorite(dbArticle.id) : undefined}
        />

        {/* Highlights/Notes toggle */}
        <div className="px-4 py-2 border-b border-gray-100 flex items-center gap-2">
          <button
            onClick={() => setShowHighlightsPanel(!showHighlightsPanel)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${
              showHighlightsPanel ? 'bg-blue-50 text-blue-700' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            📝 Notes & Highlights
            {(highlights.length + notes.length) > 0 && (
              <span className="bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded-full text-xs">
                {highlights.length + notes.length}
              </span>
            )}
          </button>
        </div>

        {/* Highlights panel */}
        {showHighlightsPanel && (
          <div className="border-b border-gray-100">
            <HighlightsPanel
              articleId={articleId}
              highlights={highlights}
              notes={notes}
              onHighlightCreate={(h) => handleHighlightCreate(h.color)}
              onHighlightDelete={handleHighlightDelete}
              onNoteDelete={handleNoteDelete}
            />
          </div>
        )}

        {/* Rendered sections */}
        <div className="divide-y divide-gray-100">
          {extractedSections.map((section) => (
            <SectionBlock
              key={section.id}
              section={{
                id: section.id,
                title: section.title,
                level: section.level,
                isExpanded: section.isExpanded,
                condensedLevel: section.condensedLevel,
                hasSubsections: section.children.length > 0,
                children: section.children.map((c) => ({
                  id: c.id,
                  title: c.title,
                  level: c.level,
                  isExpanded: c.isExpanded,
                  condensedLevel: c.condensedLevel,
                  hasSubsections: c.children.length > 0,
                  children: [],
                  href: '',
                })),
                href: '',
              }}
              content={section.contentHtml}
              articleId={articleId}
            />
          ))}
        </div>

        {/* References section */}
        {references.length > 0 && (
          <section id="references" className="px-4 py-6 border-t border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">References</h2>
            <ol className="space-y-2">
              {references.map((ref) => (
                <li key={ref.index} className="text-sm text-gray-600 flex gap-2">
                  <span className="text-blue-600 font-medium flex-shrink-0">[{ref.index}]</span>
                  <span>{ref.title}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Tables section */}
        {tables.length > 0 && (
          <section className="px-4 py-6 border-t border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Tables</h2>
            <div className="space-y-6">
              {tables.map((table) => (
                <div key={table.id}>
                  {table.caption && (
                    <h3 className="text-sm font-medium text-gray-700 mb-2">{table.caption}</h3>
                  )}
                  <DataTable
                    headers={table.headers}
                    rows={table.rows}
                    caption={table.caption}
                    section={table.section}
                  />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <TableOfContents />
    </div>
  )
}
