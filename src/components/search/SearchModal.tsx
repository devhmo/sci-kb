// ============================================================================
// Search Modal — Global search overlay (⌘K)
// ============================================================================

import { useState, useEffect, useRef, useCallback } from 'react'
import { Search, X, ArrowRight, FileText, Hash, Star } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/appStore'
import { useArticleDbStore } from '@/store/articleDbStore'

export default function SearchModal() {
  const { searchOpen, toggleSearch } = useAppStore()
  const { articles, tags, searchArticles } = useArticleDbStore()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<typeof articles>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  // Keyboard shortcut to open
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        toggleSearch()
      }
      if (e.key === 'Escape' && searchOpen) {
        toggleSearch()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [searchOpen, toggleSearch])

  // Focus input when opened
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50)
      setQuery('')
      setResults([])
      setSelectedIndex(0)
    }
  }, [searchOpen])

  // Search as you type
  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      return
    }

    const lower = query.toLowerCase()
    const filtered = articles.filter(
      (a) =>
        a.title.toLowerCase().includes(lower) ||
        a.tags.some((t) => t.toLowerCase().includes(lower))
    )
    setResults(filtered.slice(0, 10))
    setSelectedIndex(0)
  }, [query, articles])

  const handleSelect = useCallback(
    (slug: string) => {
      navigate(`/article/${slug}`)
      toggleSearch()
    },
    [navigate, toggleSearch]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((i) => Math.min(i + 1, results.length - 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((i) => Math.max(i - 1, 0))
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        handleSelect(results[selectedIndex].slug)
      }
    },
    [results, selectedIndex, handleSelect]
  )

  if (!searchOpen) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-start justify-center pt-[15vh]">
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200">
          <Search size={18} className="text-gray-400 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search articles, tags, sections…"
            className="flex-1 text-sm outline-none placeholder:text-gray-400"
          />
          <button onClick={toggleSearch} className="p-1 rounded hover:bg-gray-100">
            <X size={16} className="text-gray-400" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto">
          {query && results.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-gray-500">
              No results for "{query}"
            </div>
          )}

          {!query && (
            <div className="px-4 py-3">
              <p className="text-xs text-gray-400 mb-2">Recent articles</p>
              {articles.slice(0, 5).map((article) => (
                <button
                  key={article.id}
                  onClick={() => handleSelect(article.slug)}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <FileText size={14} className="text-gray-400" />
                  <span className="flex-1 text-left truncate">{article.title}</span>
                  {article.isFavorite && <Star size={12} className="text-yellow-500 fill-yellow-500" />}
                </button>
              ))}
            </div>
          )}

          {results.map((article, i) => (
            <button
              key={article.id}
              onClick={() => handleSelect(article.slug)}
              className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm transition-colors ${
                i === selectedIndex ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <FileText size={14} className={i === selectedIndex ? 'text-blue-500' : 'text-gray-400'} />
              <span className="flex-1 text-left truncate">{article.title}</span>
              {article.tags.length > 0 && (
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <Hash size={10} />
                  {article.tags[0]}
                </span>
              )}
              <ArrowRight size={14} className={i === selectedIndex ? 'text-blue-400' : 'text-gray-300'} />
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-gray-100 flex items-center gap-4 text-xs text-gray-400">
          <span>↑↓ Navigate</span>
          <span>↵ Select</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  )
}
