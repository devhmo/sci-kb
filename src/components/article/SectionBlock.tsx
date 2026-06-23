import { useCallback, useRef, useEffect } from 'react'
import { useArticleStore, type Section } from '@/store/articleStore'
import { ChevronDown, ChevronRight, ArrowRight } from 'lucide-react'

interface SectionBlockProps {
  section: Section
  content: string // raw HTML content for this section
}

export default function SectionBlock({ section, content }: SectionBlockProps) {
  const { expandedSections, toggleSection, setActiveSection } = useArticleStore()
  const isExpanded = expandedSections.has(section.id)
  const sectionRef = useRef<HTMLElement>(null)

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
      </div>

      {/* Section content */}
      {isExpanded && (
        <div
          className="px-4 pb-6 prose prose-sm max-w-none
            prose-headings:font-semibold prose-headings:text-gray-900
            prose-p:text-gray-700 prose-p:leading-relaxed
            prose-a:text-blue-600 prose-a:no-underline hover:prose-a:underline
            prose-strong:text-gray-900
            prose-table:text-sm
            prose-th:bg-gray-50 prose-th:font-semibold
            prose-td:border prose-td:border-gray-200
            prose-img:rounded-lg
            [&_.cave]:border-l-4 [&_.cave]:border-red-500 [&_.cave]:bg-red-50 [&_.cave]:p-4 [&_.cave]:my-4 [&_.cave]:rounded
            [&_.merkspruch]:border-l-4 [&_.merkspruch]:border-blue-500 [&_.merkspruch]:bg-blue-50 [&_.merkspruch]:p-4 [&_.merkspruch]:my-4 [&_.merkspruch]:rounded
            [&_.wichtig]:border-l-4 [&_.wichtig]:border-yellow-400 [&_.wichtig]:bg-yellow-50 [&_.wichtig]:p-4 [&_.wichtig]:my-4 [&_.wichtig]:rounded
            [&_.leitwort]:font-semibold
            [&_sup]:text-xs [&_sup]:text-blue-600 [&_sup]:cursor-pointer
          "
          dangerouslySetInnerHTML={{ __html: content }}
        />
      )}
    </section>
  )
}
