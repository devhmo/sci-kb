// ============================================================================
// Internal Link — Wiki-style navigation between articles
// ============================================================================

import { useCallback, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { useArticleDbStore } from '@/store/articleDbStore'

interface InternalLinkProps {
  text: string
  href: string
  onClick?: (slug: string) => void
}

export default function InternalLink({ text, href, onClick }: InternalLinkProps) {
  const navigate = useNavigate()
  const { articles } = useArticleDbStore()
  const [showPreview, setShowPreview] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>()

  // Extract slug from href
  const slug = extractSlug(href)
  const targetArticle = articles.find((a) => a.slug === slug)

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      if (onClick) {
        onClick(slug)
      } else if (targetArticle) {
        navigate(`/article/${slug}`)
      } else {
        // Open external link
        window.open(href, '_blank', 'noopener,noreferrer')
      }
    },
    [slug, href, onClick, navigate, targetArticle]
  )

  const handleMouseEnter = useCallback(() => {
    if (targetArticle) {
      timeoutRef.current = setTimeout(() => setShowPreview(true), 400)
    }
  }, [targetArticle])

  const handleMouseLeave = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    setShowPreview(false)
  }, [])

  return (
    <span className="relative inline">
      <a
        className="text-blue-600 no-underline border-b border-blue-200 hover:border-blue-400 hover:text-blue-700 cursor-pointer transition-colors"
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        role="button"
        tabIndex={0}
      >
        {text}
        {!targetArticle && (
          <ExternalLink size={10} className="inline ml-0.5 -mt-0.5 text-gray-400" />
        )}
      </a>

      {/* Preview popup */}
      {showPreview && targetArticle && (
        <div
          className="absolute z-50 bottom-full left-0 mb-2 w-72 p-3 bg-white border border-gray-200 rounded-lg shadow-lg"
          onMouseEnter={() => { if (timeoutRef.current) clearTimeout(timeoutRef.current) }}
          onMouseLeave={handleMouseLeave}
        >
          <h4 className="text-sm font-semibold text-gray-900 mb-1">{targetArticle.title}</h4>
          <p className="text-xs text-gray-500 line-clamp-3">
            {targetArticle.tags.length > 0 && (
              <span className="text-blue-600">#{targetArticle.tags.join(' #')}</span>
            )}
          </p>
          <div className="mt-2 pt-2 border-t border-gray-100 text-xs text-gray-400">
            Click to open article
          </div>
        </div>
      )}
    </span>
  )
}

function extractSlug(href: string): string {
  // Handle AMBOSS URLs: https://next.amboss.com/us/article/K50UOg
  const ambossMatch = href.match(/amboss\.com\/[^/]+\/article\/([^#?]+)/)
  if (ambossMatch) return ambossMatch[1].toLowerCase()

  // Handle internal anchors: #section-id
  if (href.startsWith('#')) return href.slice(1)

  // Handle relative paths: /article/slug
  const pathMatch = href.match(/\/article\/([^#?/]+)/)
  if (pathMatch) return pathMatch[1]

  // Fallback: use the href as-is
  return href.replace(/[^a-z0-9-]/g, '-').toLowerCase()
}
