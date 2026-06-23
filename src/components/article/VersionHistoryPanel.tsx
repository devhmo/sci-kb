// ============================================================================
// Version History Panel — View and restore article versions
// ============================================================================

import { useState, useEffect, useCallback } from 'react'
import { History, RotateCcw, Trash2, Clock, ChevronDown, ChevronRight } from 'lucide-react'
import { getVersions, type ArticleVersion } from '@/db/versions'

interface VersionHistoryPanelProps {
  articleId: string
  onRestore: (version: ArticleVersion) => void
}

export default function VersionHistoryPanel({ articleId, onRestore }: VersionHistoryPanelProps) {
  const [versions, setVersions] = useState<ArticleVersion[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [confirmRestore, setConfirmRestore] = useState<string | null>(null)

  useEffect(() => {
    loadVersions()
  }, [articleId])

  const loadVersions = async () => {
    setLoading(true)
    try {
      const v = await getVersions(articleId)
      setVersions(v)
    } catch (err) {
      console.error('Failed to load versions:', err)
    }
    setLoading(false)
  }

  const handleRestore = useCallback(
    (version: ArticleVersion) => {
      onRestore(version)
      setConfirmRestore(null)
    },
    [onRestore]
  )

  if (loading) {
    return (
      <div className="p-4 text-center text-sm text-gray-500">
        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mx-auto mb-2" />
        Loading versions…
      </div>
    )
  }

  return (
    <div className="border-t border-gray-100">
      <div className="px-4 py-3 flex items-center gap-2">
        <History size={16} className="text-gray-500" />
        <h3 className="text-sm font-medium text-gray-700">Version History</h3>
        <span className="text-xs text-gray-400">({versions.length})</span>
      </div>

      {versions.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-4">No versions saved yet</p>
      ) : (
        <div className="max-h-64 overflow-y-auto scrollbar-thin divide-y divide-gray-50">
          {versions.map((version) => (
            <div key={version.id} className="px-4 py-2 group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock size={12} className="text-gray-400" />
                  <span className="text-xs text-gray-600">
                    {formatDate(version.createdAt)}
                  </span>
                  {version.changeDescription && (
                    <span className="text-xs text-gray-400">
                      — {version.changeDescription}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setExpanded(expanded === version.id ? null : version.id)}
                    className="p-1 rounded hover:bg-gray-100"
                    title="Preview"
                  >
                    {expanded === version.id ? (
                      <ChevronDown size={12} className="text-gray-400" />
                    ) : (
                      <ChevronRight size={12} className="text-gray-400" />
                    )}
                  </button>
                  <button
                    onClick={() => setConfirmRestore(version.id)}
                    className="p-1 rounded hover:bg-gray-100"
                    title="Restore this version"
                  >
                    <RotateCcw size={12} className="text-gray-400" />
                  </button>
                </div>
              </div>

              {/* Version preview */}
              {expanded === version.id && (
                <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-600 max-h-20 overflow-hidden">
                  {version.content.slice(0, 200)}…
                </div>
              )}

              {/* Restore confirmation */}
              {confirmRestore === version.id && (
                <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded">
                  <p className="text-xs text-yellow-800 mb-2">
                    Restore this version? Current content will be saved as a new version.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleRestore(version)}
                      className="px-2 py-1 text-xs bg-yellow-600 text-white rounded hover:bg-yellow-700"
                    >
                      Restore
                    </button>
                    <button
                      onClick={() => setConfirmRestore(null)}
                      className="px-2 py-1 text-xs text-gray-500 hover:bg-gray-100 rounded"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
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
  return new Date(ts).toLocaleString()
}
