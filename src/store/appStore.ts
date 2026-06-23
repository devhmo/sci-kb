import { create } from 'zustand'

interface AppState {
  sidebarOpen: boolean
  sidebarMode: 'navigation' | 'outline'
  searchOpen: boolean
  condensedMode: boolean
  fontSize: number

  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  setSidebarMode: (mode: 'navigation' | 'outline') => void
  toggleSearch: () => void
  setCondensedMode: (condensed: boolean) => void
  setFontSize: (size: number) => void
}

export const useAppStore = create<AppState>((set) => ({
  sidebarOpen: true,
  sidebarMode: 'outline',
  searchOpen: false,
  condensedMode: false,
  fontSize: 16,

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setSidebarMode: (mode) => set({ sidebarMode: mode }),
  toggleSearch: () => set((s) => ({ searchOpen: !s.searchOpen })),
  setCondensedMode: (condensed) => set({ condensedMode: condensed }),
  setFontSize: (size) => set({ fontSize: size }),
}))
