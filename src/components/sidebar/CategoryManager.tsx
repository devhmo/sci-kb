// ============================================================================
// Category Manager — Category management and article assignment
// ============================================================================

import { useState, useCallback, useEffect } from 'react'
import { Folder, Plus, Edit2, Trash2, ChevronRight, X, Check } from 'lucide-react'
import { db, type Category } from '@/db/database'

interface CategoryManagerProps {
  onSelect?: (categoryId: string) => void
  selectedId?: string
}

export default function CategoryManager({ onSelect, selectedId }: CategoryManagerProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [editing, setEditing] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState('')

  const loadCategories = useCallback(async () => {
    const cats = await db.categories.toArray()
    setCategories(cats.sort((a, b) => a.order - b.order))
  }, [])

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  const handleAdd = useCallback(async () => {
    if (!newName.trim()) return
    await db.categories.add({
      id: `cat_${Date.now()}`,
      name: newName.trim(),
      slug: newName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      order: categories.length,
    })
    setNewName('')
    setShowAdd(false)
    loadCategories()
  }, [newName, categories.length, loadCategories])

  const handleEdit = useCallback(async (id: string) => {
    if (!editName.trim()) return
    await db.categories.update(id, { name: editName.trim() })
    setEditing(null)
    setEditName('')
    loadCategories()
  }, [editName, loadCategories])

  const handleDelete = useCallback(async (id: string) => {
    await db.categories.delete(id)
    loadCategories()
  }, [loadCategories])

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="flex items-center justify-between px-2 py-1">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Categories</h3>
        <button
          onClick={() => setShowAdd(true)}
          className="p-0.5 rounded hover:bg-gray-100 transition-colors"
        >
          <Plus size={14} className="text-gray-400" />
        </button>
      </div>

      {/* Add new category */}
      {showAdd && (
        <div className="flex items-center gap-1 px-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Category name"
            className="flex-1 px-2 py-1 text-xs border border-gray-200 rounded outline-none focus:border-blue-300"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdd()
              if (e.key === 'Escape') { setShowAdd(false); setNewName('') }
            }}
          />
          <button onClick={handleAdd} className="p-1 rounded hover:bg-gray-100">
            <Check size={14} className="text-green-600" />
          </button>
          <button onClick={() => { setShowAdd(false); setNewName('') }} className="p-1 rounded hover:bg-gray-100">
            <X size={14} className="text-gray-400" />
          </button>
        </div>
      )}

      {/* Category list */}
      {categories.length === 0 && !showAdd ? (
        <p className="text-xs text-gray-400 px-2 py-2">No categories yet</p>
      ) : (
        categories.map((cat) => (
          <div
            key={cat.id}
            className={`flex items-center gap-1.5 px-2 py-1 rounded cursor-pointer group transition-colors ${
              selectedId === cat.id ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
            }`}
            onClick={() => onSelect?.(cat.id)}
          >
            <Folder size={14} className={selectedId === cat.id ? 'text-blue-500' : 'text-gray-400'} />

            {editing === cat.id ? (
              <div className="flex-1 flex items-center gap-1">
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="flex-1 px-1 py-0.5 text-xs border border-gray-200 rounded outline-none"
                  autoFocus
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleEdit(cat.id)
                    if (e.key === 'Escape') { setEditing(null); setEditName('') }
                  }}
                />
                <button onClick={() => handleEdit(cat.id)} className="p-0.5">
                  <Check size={12} className="text-green-600" />
                </button>
              </div>
            ) : (
              <>
                <span className="flex-1 text-xs truncate">{cat.name}</span>
                <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5">
                  <button
                    onClick={(e) => { e.stopPropagation(); setEditing(cat.id); setEditName(cat.name) }}
                    className="p-0.5 rounded hover:bg-gray-200"
                  >
                    <Edit2 size={10} className="text-gray-400" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(cat.id) }}
                    className="p-0.5 rounded hover:bg-gray-200"
                  >
                    <Trash2 size={10} className="text-gray-400" />
                  </button>
                </div>
              </>
            )}
          </div>
        ))
      )}
    </div>
  )
}
