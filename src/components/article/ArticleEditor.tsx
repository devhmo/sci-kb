// ============================================================================
// Article Editor — Create and edit articles
// ============================================================================

import { useState, useCallback } from 'react'
import { Save, Eye, Code, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

interface ArticleEditorProps {
  initialTitle?: string
  initialContent?: string
  initialTags?: string[]
  onSave: (data: { title: string; content: string; tags: string[] }) => void
  onCancel: () => void
}

export default function ArticleEditor({
  initialTitle = '',
  initialContent = '',
  initialTags = [],
  onSave,
  onCancel,
}: ArticleEditorProps) {
  const [title, setTitle] = useState(initialTitle)
  const [content, setContent] = useState(initialContent)
  const [tags, setTags] = useState<string[]>(initialTags)
  const [tagInput, setTagInput] = useState('')
  const [preview, setPreview] = useState(false)
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()

  const handleSave = useCallback(async () => {
    if (!title.trim()) return
    setSaving(true)
    try {
      await onSave({ title: title.trim(), content, tags })
    } finally {
      setSaving(false)
    }
  }, [title, content, tags, onSave])

  const handleAddTag = useCallback(() => {
    const tag = tagInput.trim().toLowerCase()
    if (tag && !tags.includes(tag)) {
      setTags((prev) => [...prev, tag])
    }
    setTagInput('')
  }, [tagInput, tags])

  const handleRemoveTag = useCallback((tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag))
  }, [])

  return (
    <div className="max-w-4xl mx-auto">
      {/* Toolbar */}
      <div className="sticky top-14 z-20 bg-white border-b border-gray-200 px-4 py-2 flex items-center gap-3">
        <button
          onClick={onCancel}
          className="p-1.5 rounded hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft size={18} className="text-gray-600" />
        </button>

        <div className="flex-1" />

        <button
          onClick={() => setPreview(!preview)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm transition-colors ${
            preview ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          {preview ? <Code size={14} /> : <Eye size={14} />}
          {preview ? 'Edit' : 'Preview'}
        </button>

        <button
          onClick={handleSave}
          disabled={!title.trim() || saving}
          className="flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Save size={14} />
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>

      {/* Editor */}
      <div className="p-6">
        {/* Title */}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Article title…"
          className="w-full text-2xl font-bold text-gray-900 placeholder:text-gray-300 outline-none border-none mb-4"
        />

        {/* Tags */}
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs"
            >
              #{tag}
              <button
                onClick={() => handleRemoveTag(tag)}
                className="hover:text-red-500 transition-colors"
              >
                ×
              </button>
            </span>
          ))}
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault()
                handleAddTag()
              }
            }}
            placeholder="Add tag…"
            className="text-sm outline-none placeholder:text-gray-400 w-24"
          />
        </div>

        {/* Content area */}
        {preview ? (
          <div
            className="prose prose-sm max-w-none
              prose-headings:font-semibold prose-headings:text-gray-900
              prose-p:text-gray-700 prose-p:leading-relaxed
              prose-a:text-blue-600
              prose-strong:text-gray-900
              prose-table:text-sm
              prose-th:bg-gray-50 prose-th:font-semibold
              min-h-[400px] p-4 border border-gray-200 rounded-lg"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        ) : (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your article content here. Supports HTML tags for rich formatting…"
            className="w-full min-h-[400px] p-4 text-sm text-gray-700 placeholder:text-gray-400 border border-gray-200 rounded-lg outline-none focus:border-blue-300 focus:ring-1 focus:ring-blue-300 resize-y font-mono leading-relaxed"
          />
        )}
      </div>
    </div>
  )
}
