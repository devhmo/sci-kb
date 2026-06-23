import { Bookmark, ChevronRight } from 'lucide-react'

interface ArticleHeaderProps {
  title: string
  breadcrumbs: string[]
  lastUpdated?: string
  isFavorite?: boolean
  onToggleFavorite?: () => void
}

export default function ArticleHeader({
  title,
  breadcrumbs,
  lastUpdated,
  isFavorite = false,
  onToggleFavorite,
}: ArticleHeaderProps) {
  return (
    <header className="px-4 py-5 border-b border-gray-100">
      {/* Breadcrumbs */}
      {breadcrumbs.length > 0 && (
        <nav className="flex items-center gap-1 text-xs text-gray-500 mb-3 flex-wrap">
          {breadcrumbs.map((crumb, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && <ChevronRight size={12} className="text-gray-300" />}
              <span className={i === breadcrumbs.length - 1 ? 'text-gray-700' : 'hover:text-gray-700 cursor-pointer'}>
                {crumb}
              </span>
            </span>
          ))}
        </nav>
      )}

      {/* Title row */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 leading-tight">{title}</h1>
          {lastUpdated && (
            <p className="text-xs text-gray-400 mt-1">Last updated: {lastUpdated}</p>
          )}
        </div>

        <button
          onClick={onToggleFavorite}
          className={`p-2 rounded-lg transition-colors flex-shrink-0 ${
            isFavorite
              ? 'text-yellow-500 hover:bg-yellow-50'
              : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'
          }`}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Bookmark size={20} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>
    </header>
  )
}
