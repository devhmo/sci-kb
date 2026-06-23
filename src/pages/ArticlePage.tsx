import { useEffect, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { useArticleStore } from '@/store/articleStore'
import { useAppStore } from '@/store/appStore'
import ArticleHeader from '@/components/article/ArticleHeader'
import SectionBlock from '@/components/article/SectionBlock'
import TableOfContents from '@/components/article/TableOfContents'
import { parseAmbossHtml } from '@/importers/html-parser'
import { sampleHtml } from '@/data/sample-article'

export default function ArticlePage() {
  const { slug } = useParams<{ slug: string }>()
  const { currentArticle, setArticle } = useArticleStore()
  const { sidebarOpen } = useAppStore()

  // Load article on mount
  useEffect(() => {
    if (currentArticle?.slug === slug) return

    // For now, load from the embedded sample HTML
    // In the future, load from IndexedDB
    const parsed = parseAmbossHtml(sampleHtml, slug || 'foreign-body-aspiration')
    setArticle(parsed)
  }, [slug, setArticle, currentArticle?.slug])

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

  // Compute content width
  const hasToc = !sidebarOpen

  return (
    <div className={`transition-all duration-200 ${hasToc ? 'xl:mr-[200px]' : ''}`}>
      <div className="max-w-4xl mx-auto">
        <ArticleHeader
          title={currentArticle.title}
          breadcrumbs={currentArticle.breadcrumbs}
          lastUpdated={currentArticle.lastUpdated}
        />

        <div className="divide-y divide-gray-100">
          {currentArticle.sections.map((section) => (
            <SectionBlock
              key={section.id}
              section={section}
              content={getSectionContent(currentArticle.rawHtml, section.id)}
            />
          ))}
        </div>
      </div>

      <TableOfContents />
    </div>
  )
}

/**
 * Extract section content from raw HTML by section ID.
 * Returns the innerHTML of the section content area.
 */
function getSectionContent(rawHtml: string, sectionId: string): string {
  // Find the section by its ID in the HTML
  const sectionPattern = new RegExp(
    `data-e2e-test-id="${escapeRegex(sectionId)}"[^>]*>([\\s\\S]*?)(?=data-e2e-test-id="[^"]*"|$)`,
    'i'
  )
  const match = rawHtml.match(sectionPattern)
  if (match) {
    // Try to extract just the content portion (skip the header)
    const content = match[1]
    // Look for the content container after the header
    const contentMatch = content.match(/section-content-is-shown[^>]*>([\s\S]*?)$/i)
    if (contentMatch) return contentMatch[1]
    return content
  }

  // Fallback: try to find by section ID attribute
  const idPattern = new RegExp(`id="${escapeRegex(sectionId)}"[^>]*>([\\s\\S]*?)<\\/section>`, 'i')
  const idMatch = rawHtml.match(idPattern)
  if (idMatch) return idMatch[1]

  return `<p class="text-gray-400 italic">Content for section "${sectionId}" could not be extracted.</p>`
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
