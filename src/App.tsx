import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from '@/components/layout/MainLayout'
import ArticlePage from '@/pages/ArticlePage'
import HomePage from '@/pages/HomePage'
import LibraryPage from '@/pages/LibraryPage'
import NewArticlePage from '@/pages/NewArticlePage'
import SettingsPage from '@/pages/SettingsPage'
import SearchModal from '@/components/search/SearchModal'

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/new" element={<NewArticlePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/article/:slug" element={<ArticlePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <SearchModal />
    </>
  )
}
