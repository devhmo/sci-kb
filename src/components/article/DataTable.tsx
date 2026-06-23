// ============================================================================
// Data Table — Structured table rendering with maximize support
// ============================================================================

import { useState, useCallback } from 'react'
import { Maximize2, Minimize2, X } from 'lucide-react'

interface DataTableProps {
  headers: string[]
  rows: string[][]
  caption?: string
  section?: string
}

export default function DataTable({ headers, rows, caption, section }: DataTableProps) {
  const [isMaximized, setIsMaximized] = useState(false)

  const toggleMaximize = useCallback(() => {
    setIsMaximized((v) => !v)
  }, [])

  const table = (
    <div className="relative group">
      {/* Maximize button */}
      <button
        onClick={toggleMaximize}
        className="absolute top-2 right-2 p-1.5 rounded bg-white/80 border border-gray-200 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-50 z-10"
        aria-label={isMaximized ? 'Minimize table' : 'Maximize table'}
      >
        {isMaximized ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
      </button>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          {caption && (
            <caption className="text-left text-gray-500 text-xs mb-2 px-1">
              {caption}
            </caption>
          )}
          {headers.length > 0 && (
            <thead>
              <tr>
                {headers.map((h, i) => (
                  <th
                    key={i}
                    className="bg-gray-50 border border-gray-200 px-3 py-2 text-left font-semibold text-gray-700 whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri} className="hover:bg-gray-50/50 transition-colors">
                {row.map((cell, ci) => (
                  <td
                    key={ci}
                    className="border border-gray-200 px-3 py-2 text-gray-700"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )

  if (isMaximized) {
    return (
      <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-8" onClick={toggleMaximize}>
        <div
          className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-auto p-6"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">{caption || 'Table'}</h3>
            <button
              onClick={toggleMaximize}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <X size={20} className="text-gray-500" />
            </button>
          </div>
          {table}
        </div>
      </div>
    )
  }

  return table
}
