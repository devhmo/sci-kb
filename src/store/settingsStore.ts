// ============================================================================
// Settings Store — User preferences (theme, font, spacing, etc.)
// ============================================================================

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Settings {
  theme: 'light' | 'dark' | 'system'
  fontSize: number
  lineHeight: number
  readingWidth: 'narrow' | 'medium' | 'wide' | 'full'
  sidebarDefaultOpen: boolean
  condensedMode: boolean
  autosaveEnabled: boolean
  autosaveIntervalMs: number

  setTheme: (theme: Settings['theme']) => void
  setFontSize: (size: number) => void
  setLineHeight: (height: number) => void
  setReadingWidth: (width: Settings['readingWidth']) => void
  setSidebarDefaultOpen: (open: boolean) => void
  setCondensedMode: (condensed: boolean) => void
  setAutosaveEnabled: (enabled: boolean) => void
  setAutosaveIntervalMs: (ms: number) => void
  resetToDefaults: () => void
}

const defaults = {
  theme: 'light' as const,
  fontSize: 16,
  lineHeight: 1.7,
  readingWidth: 'medium' as const,
  sidebarDefaultOpen: true,
  condensedMode: false,
  autosaveEnabled: true,
  autosaveIntervalMs: 5000,
}

export const useSettingsStore = create<Settings>()(
  persist(
    (set) => ({
      ...defaults,

      setTheme: (theme) => set({ theme }),
      setFontSize: (fontSize) => set({ fontSize: Math.max(12, Math.min(24, fontSize)) }),
      setLineHeight: (lineHeight) => set({ lineHeight: Math.max(1.2, Math.min(2.5, lineHeight)) }),
      setReadingWidth: (readingWidth) => set({ readingWidth }),
      setSidebarDefaultOpen: (sidebarDefaultOpen) => set({ sidebarDefaultOpen }),
      setCondensedMode: (condensedMode) => set({ condensedMode }),
      setAutosaveEnabled: (autosaveEnabled) => set({ autosaveEnabled }),
      setAutosaveIntervalMs: (autosaveIntervalMs) => set({ autosaveIntervalMs }),
      resetToDefaults: () => set(defaults),
    }),
    {
      name: 'sci-kb-settings',
    }
  )
)

export function getMaxWidthClass(width: Settings['readingWidth']): string {
  switch (width) {
    case 'narrow': return 'max-w-2xl'
    case 'medium': return 'max-w-4xl'
    case 'wide': return 'max-w-6xl'
    case 'full': return 'max-w-full'
  }
}
