// ============================================================================
// Autosave — Draft recovery and auto-saving
// ============================================================================

import { db } from './database'
import { saveVersion } from './versions'

interface DraftData {
  id: string
  articleId: string
  title: string
  content: string
  tags: string[]
  categoryId: string
  lastSaved: number
  isDirty: boolean
}

const drafts = new Map<string, DraftData>()
let saveTimeout: ReturnType<typeof setTimeout> | null = null

export function markDirty(articleId: string, data: Partial<DraftData>) {
  const existing = drafts.get(articleId) || {
    id: `draft_${articleId}`,
    articleId,
    title: '',
    content: '',
    tags: [],
    categoryId: 'general',
    lastSaved: Date.now(),
    isDirty: true,
  }

  drafts.set(articleId, { ...existing, ...data, isDirty: true })

  // Debounced save
  if (saveTimeout) clearTimeout(saveTimeout)
  saveTimeout = setTimeout(() => saveDraft(articleId), 5000)
}

export async function saveDraft(articleId: string): Promise<void> {
  const draft = drafts.get(articleId)
  if (!draft || !draft.isDirty) return

  try {
    // Save to IndexedDB as draft
    await db.articles.update(articleId, {
      title: draft.title,
      rawHtml: draft.content,
      tags: draft.tags,
      categoryId: draft.categoryId,
      isDraft: true,
      updatedAt: Date.now(),
    })

    // Save version
    await saveVersion(
      articleId,
      draft.title,
      draft.content,
      draft.tags,
      draft.categoryId,
      'Auto-save'
    )

    draft.isDirty = false
    draft.lastSaved = Date.now()
    drafts.set(articleId, draft)
  } catch (err) {
    console.error('Auto-save failed:', err)
  }
}

export function getDraft(articleId: string): DraftData | undefined {
  return drafts.get(articleId)
}

export function clearDraft(articleId: string) {
  drafts.delete(articleId)
}

export function isDirty(articleId: string): boolean {
  return drafts.get(articleId)?.isDirty ?? false
}
