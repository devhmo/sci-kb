// ============================================================================
// Version History — Article version tracking and restore
// ============================================================================

import Dexie, { type EntityTable } from 'dexie'

export interface ArticleVersion {
  id: string
  articleId: string
  title: string
  content: string
  tags: string[]
  categoryId: string
  changeDescription?: string
  createdAt: number
}

const versionDb = new Dexie('SciKB_Versions') as Dexie & {
  versions: EntityTable<ArticleVersion, 'id'>
}

versionDb.version(1).stores({
  versions: 'id, articleId, createdAt',
})

export { versionDb }

export async function saveVersion(
  articleId: string,
  title: string,
  content: string,
  tags: string[],
  categoryId: string,
  changeDescription?: string
): Promise<ArticleVersion> {
  const version: ArticleVersion = {
    id: `ver_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    articleId,
    title,
    content,
    tags,
    categoryId,
    changeDescription,
    createdAt: Date.now(),
  }

  await versionDb.versions.add(version)

  // Keep only last 50 versions per article
  const allVersions = await versionDb.versions
    .where('articleId')
    .equals(articleId)
    .reverse()
    .sortBy('createdAt')

  if (allVersions.length > 50) {
    const toDelete = allVersions.slice(50)
    await versionDb.versions.bulkDelete(toDelete.map((v) => v.id))
  }

  return version
}

export async function getVersions(articleId: string): Promise<ArticleVersion[]> {
  return versionDb.versions
    .where('articleId')
    .equals(articleId)
    .reverse()
    .sortBy('createdAt')
}

export async function getVersion(versionId: string): Promise<ArticleVersion | undefined> {
  return versionDb.versions.get(versionId)
}

export async function deleteVersions(articleId: string): Promise<void> {
  await versionDb.versions.where('articleId').equals(articleId).delete()
}
