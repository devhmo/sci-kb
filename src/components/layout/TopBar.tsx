import { Menu, Search, BookOpen, ChevronDown, Library, Settings } from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { useNavigate, useLocation } from 'react-router-dom'

export default function TopBar() {
  const { toggleSidebar, toggleSearch } = useAppStore()
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-14 bg-white border-b border-gray-200 flex items-center px-4 gap-3 shadow-sm">
      {/* Left: hamburger + logo */}
      <button
        onClick={toggleSidebar}
        className="p-1.5 rounded hover:bg-gray-100 transition-colors"
        aria-label="Toggle sidebar"
      >
        <Menu size={20} className="text-gray-600" />
      </button>

      <div
        className="flex items-center gap-2 cursor-pointer select-none"
        onClick={() => navigate('/')}
      >
        <div className="w-7 h-7 bg-blue-600 rounded flex items-center justify-center">
          <BookOpen size={16} className="text-white" />
        </div>
        <span className="font-semibold text-gray-900 text-sm hidden sm:inline">SciKB</span>
      </div>

      {/* Center: search bar */}
      <div className="flex-1 max-w-xl mx-auto">
        <button
          onClick={toggleSearch}
          className="w-full flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-500 hover:border-gray-300 hover:bg-white transition-colors"
        >
          <Search size={16} />
          <span>Search articles…</span>
          <kbd className="ml-auto text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">⌘K</kbd>
        </button>
      </div>

      {/* Right: navigation */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => navigate('/library')}
          className={`p-1.5 rounded transition-colors ${
            location.pathname === '/library'
              ? 'bg-blue-50 text-blue-600'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
          aria-label="Library"
        >
          <Library size={18} />
        </button>

        <button
          onClick={() => navigate('/settings')}
          className={`p-1.5 rounded transition-colors ${
            location.pathname === '/settings'
              ? 'bg-blue-50 text-blue-600'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
          aria-label="Settings"
        >
          <Settings size={18} />
        </button>

        <button
          onClick={() => navigate('/new')}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          New
        </button>

        <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-medium">
          U
        </div>
      </div>
    </header>
  )
}
