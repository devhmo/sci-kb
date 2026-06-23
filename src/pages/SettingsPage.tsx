// ============================================================================
// Settings Page — User preferences and backup/restore
// ============================================================================

import { useState, useCallback, useRef } from 'react'
import { useSettingsStore, getMaxWidthClass } from '@/store/settingsStore'
import { exportToJson, downloadFile, importFromJson } from '@/lib/export'
import {
  Settings, Type, AlignLeft, Maximize2, Save, RotateCcw,
  Download, Upload, Moon, Sun, Monitor, Check, AlertCircle,
} from 'lucide-react'

export default function SettingsPage() {
  const settings = useSettingsStore()
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [exporting, setExporting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleExport = useCallback(async () => {
    setExporting(true)
    try {
      const json = await exportToJson()
      const date = new Date().toISOString().split('T')[0]
      downloadFile(json, `sci-kb-backup-${date}.json`, 'application/json')
    } catch (err) {
      console.error('Export failed:', err)
    }
    setExporting(false)
  }, [])

  const handleImport = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      const result = await importFromJson(text)
      setImportStatus({
        type: 'success',
        message: `Imported ${result.imported} articles, skipped ${result.skipped}`,
      })
    } catch (err: any) {
      setImportStatus({
        type: 'error',
        message: `Import failed: ${err.message}`,
      })
    }

    // Clear file input
    if (fileInputRef.current) fileInputRef.current.value = ''
  }, [])

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <Settings size={24} className="text-gray-500" />
        Settings
      </h1>

      {/* Theme */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3 flex items-center gap-2">
          <Moon size={14} />
          Appearance
        </h2>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-gray-600 mb-2 block">Theme</label>
            <div className="flex gap-2">
              {(['light', 'dark', 'system'] as const).map((theme) => (
                <button
                  key={theme}
                  onClick={() => settings.setTheme(theme)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
                    settings.theme === theme
                      ? 'bg-blue-100 text-blue-700 border border-blue-300'
                      : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {theme === 'light' && <Sun size={14} />}
                  {theme === 'dark' && <Moon size={14} />}
                  {theme === 'system' && <Monitor size={14} />}
                  {theme.charAt(0).toUpperCase() + theme.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Typography */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3 flex items-center gap-2">
          <Type size={14} />
          Typography
        </h2>
        <div className="space-y-4">
          {/* Font size */}
          <div>
            <label className="text-sm text-gray-600 mb-2 block">
              Font size: {settings.fontSize}px
            </label>
            <input
              type="range"
              min={12}
              max={24}
              step={1}
              value={settings.fontSize}
              onChange={(e) => settings.setFontSize(Number(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>12px</span>
              <span>24px</span>
            </div>
          </div>

          {/* Line height */}
          <div>
            <label className="text-sm text-gray-600 mb-2 block">
              Line height: {settings.lineHeight.toFixed(1)}
            </label>
            <input
              type="range"
              min={1.2}
              max={2.5}
              step={0.1}
              value={settings.lineHeight}
              onChange={(e) => settings.setLineHeight(Number(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>Compact</span>
              <span>Spacious</span>
            </div>
          </div>
        </div>
      </section>

      {/* Layout */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3 flex items-center gap-2">
          <AlignLeft size={14} />
          Layout
        </h2>
        <div className="space-y-4">
          {/* Reading width */}
          <div>
            <label className="text-sm text-gray-600 mb-2 block">Reading width</label>
            <div className="flex gap-2">
              {(['narrow', 'medium', 'wide', 'full'] as const).map((width) => (
                <button
                  key={width}
                  onClick={() => settings.setReadingWidth(width)}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                    settings.readingWidth === width
                      ? 'bg-blue-100 text-blue-700 border border-blue-300'
                      : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {width.charAt(0).toUpperCase() + width.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Sidebar default */}
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-600">Sidebar open by default</label>
            <button
              onClick={() => settings.setSidebarDefaultOpen(!settings.sidebarDefaultOpen)}
              className={`w-10 h-6 rounded-full transition-colors ${
                settings.sidebarDefaultOpen ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            >
              <div
                className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${
                  settings.sidebarDefaultOpen ? 'translate-x-5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Condensed mode */}
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-600">Condensed mode</label>
            <button
              onClick={() => settings.setCondensedMode(!settings.condensedMode)}
              className={`w-10 h-6 rounded-full transition-colors ${
                settings.condensedMode ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            >
              <div
                className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${
                  settings.condensedMode ? 'translate-x-5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Autosave */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3 flex items-center gap-2">
          <Save size={14} />
          Autosave
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-600">Enable autosave</label>
            <button
              onClick={() => settings.setAutosaveEnabled(!settings.autosaveEnabled)}
              className={`w-10 h-6 rounded-full transition-colors ${
                settings.autosaveEnabled ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            >
              <div
                className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${
                  settings.autosaveEnabled ? 'translate-x-5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {settings.autosaveEnabled && (
            <div>
              <label className="text-sm text-gray-600 mb-2 block">
                Autosave interval: {settings.autosaveIntervalMs / 1000}s
              </label>
              <input
                type="range"
                min={1000}
                max={30000}
                step={1000}
                value={settings.autosaveIntervalMs}
                onChange={(e) => settings.setAutosaveIntervalMs(Number(e.target.value))}
                className="w-full"
              />
            </div>
          )}
        </div>
      </section>

      {/* Backup & Restore */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3 flex items-center gap-2">
          <Download size={14} />
          Backup & Restore
        </h2>
        <div className="space-y-3">
          <button
            onClick={handleExport}
            disabled={exporting}
            className="w-full flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50/30 transition-all"
          >
            <Download size={18} className="text-blue-600" />
            <div className="text-left flex-1">
              <p className="text-sm font-medium text-gray-900">Export Knowledge Base</p>
              <p className="text-xs text-gray-500">Download all articles as JSON backup</p>
            </div>
            {exporting && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600" />}
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50/30 transition-all"
          >
            <Upload size={18} className="text-green-600" />
            <div className="text-left flex-1">
              <p className="text-sm font-medium text-gray-900">Import Backup</p>
              <p className="text-xs text-gray-500">Restore from JSON backup file</p>
            </div>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />

          {importStatus && (
            <div
              className={`flex items-center gap-2 p-3 rounded-lg text-sm ${
                importStatus.type === 'success'
                  ? 'bg-green-50 text-green-700 border border-green-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {importStatus.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
              {importStatus.message}
            </div>
          )}
        </div>
      </section>

      {/* Reset */}
      <section>
        <button
          onClick={settings.resetToDefaults}
          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <RotateCcw size={14} />
          Reset to defaults
        </button>
      </section>
    </div>
  )
}
