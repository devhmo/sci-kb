import { useNavigate } from 'react-router-dom'
import { BookOpen, ArrowRight, Star, Clock, Library, Plus } from 'lucide-react'
import { useArticleDbStore } from '@/store/articleDbStore'
import { useEffect } from 'react'

export default function HomePage() {
  const navigate = useNavigate()
  const { articles, loadArticles } = useArticleDbStore()

  useEffect(() => {
    loadArticles()
  }, [loadArticles])

  const recentArticles = articles.slice(0, 5)

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      {/* Hero */}
      <div className="text-center mb-10">
        <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <BookOpen size={28} className="text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">SciKB</h1>
        <p className="text-gray-500 max-w-md mx-auto">
          Your personal scientific knowledge base. Create, organize, and interconnect your scientific articles.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <button
          onClick={() => navigate('/article/foreign-body-aspiration')}
          className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-sm transition-all group"
        >
          <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
            <BookOpen size={20} className="text-blue-600" />
          </div>
          <div className="text-left flex-1">
            <p className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
              Sample Article
            </p>
            <p className="text-xs text-gray-500">Foreign body aspiration</p>
          </div>
          <ArrowRight size={16} className="text-gray-400 group-hover:text-blue-500 transition-colors" />
        </button>

        <button
          onClick={() => navigate('/library')}
          className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-sm transition-all group"
        >
          <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
            <Library size={20} className="text-green-600" />
          </div>
          <div className="text-left flex-1">
            <p className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
              Library
            </p>
            <p className="text-xs text-gray-500">Browse all articles</p>
          </div>
          <ArrowRight size={16} className="text-gray-400 group-hover:text-blue-500 transition-colors" />
        </button>

        <button
          onClick={() => navigate('/new')}
          className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-sm transition-all group"
        >
          <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
            <Plus size={20} className="text-purple-600" />
          </div>
          <div className="text-left flex-1">
            <p className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
              New Article
            </p>
            <p className="text-xs text-gray-500">Create from scratch</p>
          </div>
          <ArrowRight size={16} className="text-gray-400 group-hover:text-blue-500 transition-colors" />
        </button>
      </div>

      {/* Recent Articles */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Clock size={18} className="text-gray-400" />
          Recent Articles
        </h2>
        {recentArticles.length === 0 ? (
          <div className="text-center py-8 text-gray-500 text-sm">
            No articles yet. Open the sample article or create a new one.
          </div>
        ) : (
          <div className="space-y-2">
            {recentArticles.map((article) => (
              <button
                key={article.id}
                onClick={() => navigate(`/article/${article.slug}`)}
                className="w-full flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50/30 transition-all text-left group"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                    {article.title}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                    <span>{formatDate(article.updatedAt)}</span>
                    {article.tags.length > 0 && (
                      <>
                        <span>·</span>
                        <span>{article.tags.slice(0, 2).join(', ')}</span>
                      </>
                    )}
                  </div>
                </div>
                {article.isFavorite && (
                  <Star size={14} className="text-yellow-500 fill-yellow-500 flex-shrink-0" />
                )}
                <ArrowRight size={16} className="text-gray-400 group-hover:text-blue-500 transition-colors flex-shrink-0" />
              </button>
            ))}
          </div>
        )}
      </section>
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
