// ============================================================================
// Article Page — Full article view with DomNode-based content extraction
// ============================================================================

import { useEffect, useState, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { useArticleStore } from '@/store/articleStore'
import { useArticleDbStore } from '@/store/articleDbStore'
import { useAppStore } from '@/store/appStore'
import ArticleHeader from '@/components/article/ArticleHeader'
import SectionBlock from '@/components/article/SectionBlock'
import TableOfContents from '@/components/article/TableOfContents'
import DataTable from '@/components/article/DataTable'
import InfoBox, { detectInfoBoxType } from '@/components/article/InfoBox'
import TooltipLink from '@/components/article/TooltipLink'
import { extractSectionsFromHtml, extractTables, extractTooltipLinks, extractReferences } from '@/importers/content-extractor'
import { sampleHtml } from '@/data/sample-article'
import type { Section } from '@/store/articleStore'

export default function ArticlePage() {
  const { slug } = useParams<{ slug: string }>()
  const { currentArticle, setArticle } = useArticleStore()
  const { currentArticle: dbArticle, loadArticle, toggleFavorite } = useArticleDbStore()
  const { sidebarOpen } = useAppStore()

  // Extract structured content from HTML
  const extractedSections = useMemo(() => {
    const html = currentArticle?.rawHtml || sampleHtml
    return extractSectionsFromHtml(html)
  }, [currentArticle?.rawHtml])

  const tables = useMemo(() => {
    const html = currentArticle?.rawHtml || sampleHtml
    return extractTables(html)
  }, [currentArticle?.rawHtml])

  const tooltipLinks = useMemo(() => {
    const html = currentArticle?.rawHtml || sampleHtml
    return extractTooltipLinks(html)
  }, [currentArticle?.rawHtml])

  const references = useMemo(() => {
    const html = currentArticle?.rawHtml || sampleHtml
    return extractReferences(html)
  }, [currentArticle?.rawHtml])

  // Load article on mount
  useEffect(() => {
    if (currentArticle?.slug === slug) return

    // Try loading from IndexedDB first, fall back to sample
    if (slug) {
      loadArticle(slug).catch(() => {
        // Not in DB, use sample
      })
    }

    // Use sample data for demo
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

  return (
    <div className={`transition-all duration-200 ${hasToc ? 'xl:mr-[200px]' : ''}`}>
      <div className="max-w-4xl mx-auto">
        <ArticleHeader
          title={currentArticle.title}
          breadcrumbs={currentArticle.breadcrumbs}
          lastUpdated={currentArticle.lastUpdated}
          isFavorite={dbArticle?.isFavorite}
          onToggleFavorite={dbArticle ? () => toggleFavorite(dbArticle.id) : undefined}
        />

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
            />
          ))}
        </div>

        {/* References section */}
        {references.length > 0 && (
          <section className="px-4 py-6 border-t border-gray-100">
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

        {/* Tables section (for quick access) */}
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
