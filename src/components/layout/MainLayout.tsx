import { Outlet } from 'react-router-dom'
import TopBar from './TopBar'
import Sidebar from '@/components/sidebar/Sidebar'
import { useAppStore } from '@/store/appStore'

export default function MainLayout() {
  const sidebarOpen = useAppStore((s) => s.sidebarOpen)

  return (
    <div className="min-h-screen bg-white">
      <TopBar />
      <Sidebar />

      {/* Main content area */}
      <main
        className={`pt-14 min-h-screen transition-all duration-200 ${
          sidebarOpen ? 'ml-[260px]' : 'ml-0'
        }`}
      >
        <Outlet />
      </main>
    </div>
  )
}
