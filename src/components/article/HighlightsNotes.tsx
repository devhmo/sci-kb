// ============================================================================
// Highlights & Notes — Personal annotations on article text
// ============================================================================

import { useState, useCallback, useRef, useEffect } from 'react'
import { Highlighter, StickyNote, X, Save, Trash2, Palette } from 'lucide-react'
import { db, type Highlight, type Note } from '@/db/database'

const HIGHLIGHT_COLORS = [
  { name: 'yellow', bg: 'bg-yellow-200', border: 'border-yellow-300', text: 'text-yellow-800' },
  { name: 'green', bg: 'bg-green-200', border: 'border-green-300', text: 'text-green-800' },
  { name: 'blue', bg: 'bg-blue-200', border: 'border-blue-300', text: 'text-blue-800' },
  { name: 'pink', bg: 'bg-pink-200', border: 'border-pink-300', text: 'text-pink-800' },
  { name: 'orange', bg: 'bg-orange-200', border: 'border-orange-300', text: 'text-orange-800' },
] as const

type ColorName = typeof HIGHLIGHT_COLORS[number]['name']

interface HighlightsPanelProps {
  articleId: string
  highlights: Highlight[]
  notes: Note[]
  onHighlightCreate?: (highlight: Omit<Highlight, 'id' | 'createdAt'>) => void
  onNoteCreate?: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void
  onHighlightDelete?: (id: string) => void
  onNoteDelete?: (id: string) => void
}

export function HighlightsPanel({
  articleId,
  highlights,
  notes,
  onHighlightCreate,
  onNoteCreate,
  onHighlightDelete,
  onNoteDelete,
}: HighlightsPanelProps) {
  const [activeTab, setActiveTab] = useState<'highlights' | 'notes'>('highlights')

  return (
    <div className="border-t border-gray-100">
      {/* Tabs */}
      <div className="flex border-b border-gray-100">
        <button
          onClick={() => setActiveTab('highlights')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium transition-colors ${
            activeTab === 'highlights' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'
          }`}
        >
          <Highlighter size={12} />
          Highlights ({highlights.length})
        </button>
        <button
          onClick={() => setActiveTab('notes')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium transition-colors ${
            activeTab === 'notes' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'
          }`}
        >
          <StickyNote size={12} />
          Notes ({notes.length})
        </button>
      </div>

      {/* Content */}
      <div className="max-h-64 overflow-y-auto scrollbar-thin">
        {activeTab === 'highlights' ? (
          highlights.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-4">Select text to highlight</p>
          ) : (
            <div className="divide-y divide-gray-50">
              {highlights.map((h) => (
                <HighlightItem
                  key={h.id}
                  highlight={h}
                  onDelete={onHighlightDelete ? () => onHighlightDelete(h.id) : undefined}
                />
              ))}
            </div>
          )
        ) : (
          notes.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-4">No notes yet</p>
          ) : (
            <div className="divide-y divide-gray-50">
              {notes.map((n) => (
                <NoteItem
                  key={n.id}
                  note={n}
                  onDelete={onNoteDelete ? () => onNoteDelete(n.id) : undefined}
                />
              ))}
            </div>
          )
        )}
      </div>
    </div>
  )
}

function HighlightItem({ highlight, onDelete }: { highlight: Highlight; onDelete?: () => void }) {
  const colorConfig = HIGHLIGHT_COLORS.find(c => c.name === highlight.color) || HIGHLIGHT_COLORS[0]

  return (
    <div className="flex items-start gap-2 px-3 py-2 group">
      <div className={`w-3 h-3 rounded ${colorConfig.bg} flex-shrink-0 mt-0.5`} />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-700 line-clamp-2">"{highlight.text}"</p>
        {highlight.note && (
          <p className="text-xs text-gray-500 mt-0.5 italic">{highlight.note}</p>
        )}
      </div>
      {onDelete && (
        <button
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-gray-100 transition-all"
        >
          <Trash2 size={12} className="text-gray-400" />
        </button>
      )}
    </div>
  )
}

function NoteItem({ note, onDelete }: { note: Note; onDelete?: () => void }) {
  return (
    <div className="flex items-start gap-2 px-3 py-2 group">
      <StickyNote size={14} className="text-yellow-500 flex-shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-700 line-clamp-3">{note.content}</p>
        <p className="text-xs text-gray-400 mt-0.5">{formatDate(note.updatedAt)}</p>
      </div>
      {onDelete && (
        <button
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-gray-100 transition-all"
        >
          <Trash2 size={12} className="text-gray-400" />
        </button>
      )}
    </div>
  )
}

// === Highlight Popover (appears when text is selected) ===

interface HighlightPopoverProps {
  position: { top: number; left: number }
  onHighlight: (color: ColorName) => void
  onAddNote: () => void
  onClose: () => void
}

export function HighlightPopover({ position, onHighlight, onAddNote, onClose }: HighlightPopoverProps) {
  return (
    <div
      className="fixed z-50 flex items-center gap-1 px-2 py-1.5 bg-white border border-gray-200 rounded-lg shadow-lg"
      style={{ top: position.top, left: position.left }}
    >
      {HIGHLIGHT_COLORS.map((color) => (
        <button
          key={color.name}
          onClick={() => onHighlight(color.name)}
          className={`w-5 h-5 rounded-full ${color.bg} border ${color.border} hover:scale-110 transition-transform`}
          title={`Highlight in ${color.name}`}
        />
      ))}
      <div className="w-px h-5 bg-gray-200 mx-1" />
      <button
        onClick={onAddNote}
        className="p-1 rounded hover:bg-gray-100 transition-colors"
        title="Add note"
      >
        <StickyNote size={14} className="text-gray-500" />
      </button>
      <button
        onClick={onClose}
        className="p-1 rounded hover:bg-gray-100 transition-colors"
      >
        <X size={14} className="text-gray-400" />
      </button>
    </div>
  )
}

// === Note Input (inline note editor) ===

interface NoteInputProps {
  sectionId: string
  articleId: string
  onSave: (content: string) => void
  onCancel: () => void
}

export function NoteInput({ sectionId, articleId, onSave, onCancel }: NoteInputProps) {
  const [content, setContent] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  return (
    <div className="border border-gray-200 rounded-lg p-3 my-2">
      <textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Add a note…"
        className="w-full text-sm text-gray-700 outline-none resize-none min-h-[60px]"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            e.preventDefault()
            if (content.trim()) onSave(content.trim())
          }
          if (e.key === 'Escape') onCancel()
        }}
      />
      <div className="flex items-center justify-between mt-2">
        <span className="text-xs text-gray-400">⌘+Enter to save</span>
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="px-2 py-1 text-xs text-gray-500 hover:bg-gray-100 rounded transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => { if (content.trim()) onSave(content.trim()) }}
            disabled={!content.trim()}
            className="px-2 py-1 text-xs text-white bg-blue-600 rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}

function formatDate(ts: number): string {
  const now = Date.now()
  const diff = now - ts
  if (diff < 60000) return 'Just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return new Date(ts).toLocaleDateString()
}
