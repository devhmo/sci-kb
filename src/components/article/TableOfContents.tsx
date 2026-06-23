import { useCallback, useEffect, useRef } from 'react'
import { useArticleStore, type Section } from '@/store/articleStore'
import { useAppStore } from '@/store/appStore'
import { ChevronRight } from 'lucide-react'

export default function TableOfContents() {
  const { currentArticle, activeSectionId, setActiveSection } = useArticleStore()
  const { sidebarOpen } = useAppStore()
  const tocRef = useRef<HTMLDivElement>(null)

  // Scroll active into view
  useEffect(() => {
    if (!tocRef.current || !activeSectionId) return
    const el = tocRef.current.querySelector(`[data-toc-id="${activeSectionId}"]`)
    if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [activeSectionId])

  const handleClick = useCallback((id: string) => {
    setActiveSection(id)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [setActiveSection])

  if (!currentArticle) return null

  // Only show ToC when sidebar is closed
  if (sidebarOpen) return null

  const flat: Array<{ id: string; title: string; level: number }> = []
  const flatten = (sections: Section[], level: number) => {
    for (const s of sections) {
      flat.push({ id: s.id, title: s.title, level })
      if (s.children) flatten(s.children, level + 1)
    }
  }
  flatten(currentArticle.sections, 0)

  return (
    <aside className="fixed right-0 top-14 bottom-0 w-[200px] bg-white border-l border-gray-200 z-30 overflow-hidden hidden xl:flex flex-col">
      <div className="px-3 py-3 border-b border-gray-100">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Contents</h3>
      </div>
      <div ref={tocRef} className="flex-1 overflow-y-auto scrollbar-thin p-3">
        <nav>
          <ul className="space-y-0.5">
            {flat.map((item) => (
              <li key={item.id} data-toc-id={item.id}>
                <button
                  onClick={() => handleClick(item.id)}
                  className={`w-full text-left py-0.5 px-2 rounded text-xs transition-colors truncate block ${
                    activeSectionId === item.id
                      ? 'bg-blue-50 text-blue-700 font-medium'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                  style={{ paddingLeft: `${item.level * 10 + 8}px` }}
                >
                  {item.title}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  )
}
