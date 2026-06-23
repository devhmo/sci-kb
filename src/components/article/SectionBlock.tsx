// ============================================================================
// Section Block — Collapsible section with component-based rendering
// ============================================================================

import { useCallback, useRef, useEffect, useState } from 'react'
import { useArticleStore, type Section } from '@/store/articleStore'
import { ChevronDown, ChevronRight, ArrowRight, StickyNote } from 'lucide-react'
import { renderHtmlToReact } from './HtmlRenderer'
import { NoteInput } from './HighlightsNotes'

interface SectionBlockProps {
  section: Section
  content: string
  articleId?: string
}

export default function SectionBlock({ section, content, articleId }: SectionBlockProps) {
  const { expandedSections, toggleSection, setActiveSection } = useArticleStore()
  const isExpanded = expandedSections.has(section.id)
  const sectionRef = useRef<HTMLElement>(null)
  const [showNoteInput, setShowNoteInput] = useState(false)

  // Set up intersection observer for scroll spy
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(section.id)
          }
        }
      },
      { rootMargin: '-80px 0px -70% 0px', threshold: 0 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [section.id, setActiveSection])

  const handleToggle = useCallback(() => {
    toggleSection(section.id)
  }, [section.id, toggleSection])

  // Render content using React components instead of dangerouslySetInnerHTML
  const renderedContent = renderHtmlToReact(content)

  return (
    <section
      ref={sectionRef}
      id={section.id}
      className="border-b border-gray-100 last:border-b-0"
    >
      {/* Section header */}
      <div
        className="flex items-center gap-3 py-3 px-4 cursor-pointer select-none hover:bg-gray-50/50 transition-colors group"
        onClick={handleToggle}
        role="button"
        aria-expanded={isExpanded}
      >
        {/* Toggle icon */}
        <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
          {isExpanded ? (
            <ChevronDown size={16} className="text-gray-400 group-hover:text-gray-600 transition-colors" />
          ) : (
            <ChevronRight size={16} className="text-gray-400 group-hover:text-gray-600 transition-colors" />
          )}
        </div>

        {/* Section title */}
        <h2
          className={`text-base font-semibold transition-colors ${
            isExpanded ? 'text-gray-900' : 'text-gray-700'
          }`}
        >
          {section.title}
        </h2>

        {/* Level indicator for subsections */}
        {section.level === 3 && (
          <ArrowRight size={12} className="text-gray-300 ml-auto" />
        )}

        {/* Note button */}
        {articleId && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              setShowNoteInput(!showNoteInput)
            }}
            className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-gray-200 transition-all ml-auto"
            title="Add note"
          >
            <StickyNote size={14} className="text-gray-400" />
          </button>
        )}
      </div>

      {/* Section content */}
      {isExpanded && (
        <div className="px-4 pb-6">
          {/* Note input */}
          {showNoteInput && articleId && (
            <NoteInput
              sectionId={section.id}
              articleId={articleId}
              onSave={(content) => {
                // Save note to DB
                setShowNoteInput(false)
              }}
              onCancel={() => setShowNoteInput(false)}
            />
          )}

          {/* Component-rendered content */}
          <div className="prose prose-sm max-w-none
            prose-headings:font-semibold prose-headings:text-gray-900
            prose-p:text-gray-700 prose-p:leading-relaxed
            prose-a:text-blue-600 prose-a:no-underline hover:prose-a:underline
            prose-strong:text-gray-900
            prose-table:text-sm
            prose-th:bg-gray-50 prose-th:font-semibold
            prose-td:border prose-td:border-gray-200
            prose-img:rounded-lg
            prose-ul:text-gray-700 prose-ol:text-gray-700
            prose-li:text-gray-700
          ">
            {renderedContent}
          </div>
        </div>
      )}
    </section>
  )
}
