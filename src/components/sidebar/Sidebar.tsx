import { useAppStore } from '@/store/appStore'
import { useArticleStore } from '@/store/articleStore'
import { ChevronRight, ChevronDown, ArrowRight } from 'lucide-react'
import { useCallback, useEffect, useRef } from 'react'

export default function Sidebar() {
  const { sidebarOpen, sidebarMode, setSidebarMode } = useAppStore()
  const { currentArticle, activeSectionId, expandedSections, toggleSection, setActiveSection } = useArticleStore()
  const navRef = useRef<HTMLDivElement>(null)

  // Scroll active section into view in the sidebar
  useEffect(() => {
    if (!navRef.current || !activeSectionId) return
    const el = navRef.current.querySelector(`[data-section-id="${activeSectionId}"]`)
    if (el) {
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }
  }, [activeSectionId])

  const handleSectionClick = useCallback((sectionId: string, href: string) => {
    setActiveSection(sectionId)
    const el = document.getElementById(sectionId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [setActiveSection])

  if (!sidebarOpen) return null

  return (
    <aside className="fixed left-0 top-14 bottom-0 w-[260px] bg-white border-r border-gray-200 z-30 flex flex-col overflow-hidden">
      {/* Mode switcher */}
      <div className="flex border-b border-gray-100 px-3 py-2 gap-1">
        <button
          onClick={() => setSidebarMode('outline')}
          className={`flex-1 text-xs font-medium py-1.5 rounded transition-colors ${
            sidebarMode === 'outline'
              ? 'bg-blue-50 text-blue-700'
              : 'text-gray-500 hover:bg-gray-50'
          }`}
        >
          Article outline
        </button>
        <button
          onClick={() => setSidebarMode('navigation')}
          className={`flex-1 text-xs font-medium py-1.5 rounded transition-colors ${
            sidebarMode === 'navigation'
              ? 'bg-blue-50 text-blue-700'
              : 'text-gray-500 hover:bg-gray-50'
          }`}
        >
          Main menu
        </button>
      </div>

      {/* Content */}
      <div ref={navRef} className="flex-1 overflow-y-auto scrollbar-thin p-3">
        {sidebarMode === 'outline' ? (
          <ArticleOutline
            sections={currentArticle?.sections ?? []}
            activeSectionId={activeSectionId}
            expandedSections={expandedSections}
            onToggle={toggleSection}
            onClick={handleSectionClick}
          />
        ) : (
          <MainMenu />
        )}
      </div>
    </aside>
  )
}

// === Article Outline ===

function ArticleOutline({
  sections,
  activeSectionId,
  expandedSections,
  onToggle,
  onClick,
}: {
  sections: any[]
  activeSectionId: string | null
  expandedSections: Set<string>
  onToggle: (id: string) => void
  onClick: (id: string, href: string) => void
}) {
  if (sections.length === 0) {
    return <p className="text-xs text-gray-400 italic">No article loaded</p>
  }

  return (
    <nav>
      <ul className="space-y-0.5">
        {sections.map((section) => (
          <OutlineItem
            key={section.id}
            section={section}
            activeSectionId={activeSectionId}
            expandedSections={expandedSections}
            onToggle={onToggle}
            onClick={onClick}
            depth={0}
          />
        ))}
      </ul>
    </nav>
  )
}

function OutlineItem({
  section,
  activeSectionId,
  expandedSections,
  onToggle,
  onClick,
  depth,
}: {
  section: any
  activeSectionId: string | null
  expandedSections: Set<string>
  onToggle: (id: string) => void
  onClick: (id: string, href: string) => void
  depth: number
}) {
  const isActive = activeSectionId === section.id
  const isExpanded = expandedSections.has(section.id)
  const hasChildren = section.children && section.children.length > 0
  const isHiddenByCondensed = section.condensedLevel !== 'none'

  return (
    <li
      data-section-id={section.id}
      className={`${isHiddenByCondensed ? 'opacity-60' : ''}`}
    >
      <div
        className={`flex items-center gap-1 py-1 px-2 rounded cursor-pointer text-sm transition-colors group ${
          isActive
            ? 'bg-blue-50 text-blue-700 font-medium border-l-2 border-blue-600 -ml-0.5 pl-[10px]'
            : 'text-gray-700 hover:bg-gray-50'
        }`}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        onClick={() => onClick(section.id, section.href)}
      >
        {/* Expand/collapse toggle for sections with children */}
        {hasChildren ? (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onToggle(section.id)
            }}
            className="p-0.5 rounded hover:bg-gray-200 transition-colors flex-shrink-0"
          >
            {isExpanded ? (
              <ChevronDown size={14} className="text-gray-400" />
            ) : (
              <ChevronRight size={14} className="text-gray-400" />
            )}
          </button>
        ) : section.level === 3 ? (
          <ArrowRight size={12} className="text-gray-400 flex-shrink-0 ml-0.5" />
        ) : (
          <span className="w-5 flex-shrink-0" />
        )}

        <span className="truncate">{section.title}</span>
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <ul className="space-y-0.5">
          {section.children.map((child: any) => (
            <OutlineItem
              key={child.id}
              section={child}
              activeSectionId={activeSectionId}
              expandedSections={expandedSections}
              onToggle={onToggle}
              onClick={onClick}
              depth={depth + 1}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

// === Main Menu ===

function MainMenu() {
  const categories = [
    { name: 'Learning', expanded: false, items: [] },
    {
      name: 'Clinical Care',
      expanded: true,
      items: ['Overview', 'AI Mode', 'Library', 'Drugs', 'Quick guides', 'Flowcharts', 'Calculators'],
    },
    { name: 'Teaching', expanded: false, items: [] },
    { name: 'Account & settings', expanded: false, items: [] },
  ]

  return (
    <nav className="space-y-1">
      {categories.map((cat) => (
        <div key={cat.name}>
          <div className="flex items-center gap-2 py-1.5 px-2 rounded text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer">
            {cat.expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            {cat.name}
          </div>
          {cat.expanded && cat.items.length > 0 && (
            <ul className="ml-5 space-y-0.5">
              {cat.items.map((item) => (
                <li
                  key={item}
                  className="py-1 px-2 rounded text-sm text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </nav>
  )
}
