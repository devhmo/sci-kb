// ============================================================================
// Export — PDF and JSON export capabilities
// ============================================================================

import { db, type Article } from '../db/database'
import { getVersions } from '../db/versions'

export interface ExportData {
  version: string
  exportedAt: number
  articles: ArticleExport[]
}

export interface ArticleExport {
  id: string
  slug: string
  title: string
  tags: string[]
  categoryId: string
  isFavorite: boolean
  rawHtml: string
  createdAt: number
  updatedAt: number
}

/**
 * Export the entire knowledge base as JSON.
 */
export async function exportToJson(): Promise<string> {
  const articles = await db.articles.toArray()
  const exportData: ExportData = {
    version: '1.0.0',
    exportedAt: Date.now(),
    articles: articles.map((a) => ({
      id: a.id,
      slug: a.slug,
      title: a.title,
      tags: a.tags,
      categoryId: a.categoryId,
      isFavorite: a.isFavorite,
      rawHtml: a.rawHtml,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
    })),
  }

  return JSON.stringify(exportData, null, 2)
}

/**
 * Export a single article as JSON.
 */
export async function exportArticleToJson(articleId: string): Promise<string> {
  const article = await db.articles.get(articleId)
  if (!article) throw new Error('Article not found')

  const versions = await getVersions(articleId)
  const notes = await db.notes.where('articleId').equals(articleId).toArray()
  const highlights = await db.highlights.where('articleId').equals(articleId).toArray()

  return JSON.stringify({
    article,
    versions,
    notes,
    highlights,
    exportedAt: Date.now(),
  }, null, 2)
}

/**
 * Download a string as a file.
 */
export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/**
 * Export article as PDF (client-side).
 * Uses the browser's print functionality with custom styling.
 */
export function exportToPdf(articleTitle: string, htmlContent: string) {
  const printWindow = window.open('', '_blank')
  if (!printWindow) return

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>${articleTitle}</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          line-height: 1.6;
          max-width: 800px;
          margin: 0 auto;
          padding: 40px;
          color: #1a1a1a;
        }
        h1 { font-size: 2em; margin-bottom: 0.5em; }
        h2 { font-size: 1.5em; margin-top: 1.5em; margin-bottom: 0.5em; }
        h3 { font-size: 1.2em; margin-top: 1.2em; margin-bottom: 0.4em; }
        p { margin-bottom: 1em; }
        table { width: 100%; border-collapse: collapse; margin: 1em 0; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background: #f5f5f5; font-weight: 600; }
        .cave { border-left: 4px solid #dc3545; background: #fff5f5; padding: 12px; margin: 12px 0; }
        .merkspruch { border-left: 4px solid #0d6efd; background: #f0f7ff; padding: 12px; margin: 12px 0; }
        .wichtig { border-left: 4px solid #ffc107; background: #fffdf0; padding: 12px; margin: 12px 0; }
        .leitwort { font-weight: 600; }
        @media print {
          body { padding: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <h1>${articleTitle}</h1>
      <div class="no-print" style="margin-bottom: 20px; color: #666; font-size: 12px;">
        Exported from SciKB on ${new Date().toLocaleDateString()}
      </div>
      ${htmlContent}
      <script>
        window.onload = function() {
          setTimeout(function() { window.print(); }, 500);
        }
      </script>
    </body>
    </html>
  `)
  printWindow.document.close()
}

/**
 * Import articles from JSON backup.
 */
export async function importFromJson(jsonString: string): Promise<{ imported: number; skipped: number }> {
  const data = JSON.parse(jsonString) as ExportData

  if (!data.articles || !Array.isArray(data.articles)) {
    throw new Error('Invalid backup format')
  }

  let imported = 0
  let skipped = 0

  for (const articleData of data.articles) {
    const existing = await db.articles.get(articleData.id)
    if (existing) {
      // Update if newer
      if (articleData.updatedAt > existing.updatedAt) {
        await db.articles.update(articleData.id, {
          title: articleData.title,
          rawHtml: articleData.rawHtml,
          tags: articleData.tags,
          categoryId: articleData.categoryId,
          isFavorite: articleData.isFavorite,
          updatedAt: articleData.updatedAt,
        })
        imported++
      } else {
        skipped++
      }
    } else {
      await db.articles.add({
        ...articleData,
        isDraft: false,
        rawHtmlHash: '',
        collectionIds: [],
      })
      imported++
    }
  }

  return { imported, skipped }
}
