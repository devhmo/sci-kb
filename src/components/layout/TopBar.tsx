import { Menu, Search, BookOpen, ChevronDown } from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { useNavigate } from 'react-router-dom'

export default function TopBar() {
  const { toggleSidebar, toggleSearch } = useAppStore()
  const navigate = useNavigate()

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

      {/* Right: placeholder */}
      <div className="flex items-center gap-2">
        <button className="p-1.5 rounded hover:bg-gray-100 transition-colors text-gray-600 text-sm flex items-center gap-1">
          <span className="hidden md:inline">Collections</span>
          <ChevronDown size={14} />
        </button>
        <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-medium">
          U
        </div>
      </div>
    </header>
  )
}
