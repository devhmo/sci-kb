// ============================================================================
// Library Page — Browse all articles
// ============================================================================

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useArticleDbStore } from '@/store/articleDbStore'
import { BookOpen, Search, Star, Clock, Plus, Tag, Folder } from 'lucide-react'

export default function LibraryPage() {
  const navigate = useNavigate()
  const { articles, tags, collections, loadArticles, loadTags, loadCollections } = useArticleDbStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [filterTag, setFilterTag] = useState<string | null>(null)
  const [filterCollection, setFilterCollection] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<'updated' | 'created' | 'title'>('updated')

  useEffect(() => {
    loadArticles()
    loadTags()
    loadCollections()
  }, [loadArticles, loadTags, loadCollections])

  // Filter and sort articles
  let filtered = articles

  if (searchQuery) {
    const lower = searchQuery.toLowerCase()
    filtered = filtered.filter(
      (a) =>
        a.title.toLowerCase().includes(lower) ||
        a.tags.some((t) => t.toLowerCase().includes(lower))
    )
  }

  if (filterTag) {
    filtered = filtered.filter((a) => a.tags.includes(filterTag))
  }

  if (filterCollection) {
    filtered = filtered.filter((a) => a.collectionIds.includes(filterCollection))
  }

  filtered = [...filtered].sort((a, b) => {
    if (sortBy === 'title') return a.title.localeCompare(b.title)
    if (sortBy === 'created') return b.createdAt - a.createdAt
    return b.updatedAt - a.updatedAt
  })

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <BookOpen size={24} className="text-blue-600" />
            Library
          </h1>
          <p className="text-sm text-gray-500 mt-1">{articles.length} articles</p>
        </div>
        <button
          onClick={() => navigate('/new')}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus size={16} />
          New Article
        </button>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter articles…"
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-300 focus:ring-1 focus:ring-blue-300"
          />
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none bg-white"
        >
          <option value="updated">Last updated</option>
          <option value="created">Date created</option>
          <option value="title">Title A-Z</option>
        </select>
      </div>

      {/* Tags filter */}
      {tags.length > 0 && (
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <Tag size={14} className="text-gray-400" />
          <button
            onClick={() => setFilterTag(null)}
            className={`px-2 py-0.5 rounded text-xs transition-colors ${
              !filterTag ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            All
          </button>
          {tags.map((tag) => (
            <button
              key={tag.id}
              onClick={() => setFilterTag(filterTag === tag.name ? null : tag.name)}
              className={`px-2 py-0.5 rounded text-xs transition-colors ${
                filterTag === tag.name
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              #{tag.name}
            </button>
          ))}
        </div>
      )}

      {/* Article list */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen size={48} className="text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-2">No articles found</p>
          <button
            onClick={() => navigate('/new')}
            className="text-blue-600 text-sm hover:underline"
          >
            Create your first article
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((article) => (
            <button
              key={article.id}
              onClick={() => navigate(`/article/${article.slug}`)}
              className="w-full flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-sm transition-all text-left group"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                    {article.title}
                  </h3>
                  {article.isFavorite && (
                    <Star size={14} className="text-yellow-500 fill-yellow-500 flex-shrink-0" />
                  )}
                  {article.isDraft && (
                    <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">Draft</span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <Clock size={12} />
                    {formatDate(article.updatedAt)}
                  </span>
                  {article.tags.length > 0 && (
                    <span className="flex items-center gap-1">
                      <Tag size={12} />
                      {article.tags.slice(0, 3).join(', ')}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function formatDate(ts: number): string {
  const now = Date.now()
  const diff = now - ts
  if (diff < 60000) return 'Just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return new Date(ts).toLocaleDateString()
}
