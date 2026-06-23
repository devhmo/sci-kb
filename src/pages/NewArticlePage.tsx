// ============================================================================
// New Article Page — Create a new article
// ============================================================================

import { useNavigate } from 'react-router-dom'
import { useArticleDbStore } from '@/store/articleDbStore'
import ArticleEditor from '@/components/article/ArticleEditor'

export default function NewArticlePage() {
  const navigate = useNavigate()
  const { createArticle } = useArticleDbStore()

  const handleSave = async (data: { title: string; content: string; tags: string[] }) => {
    const article = await createArticle({
      title: data.title,
      rawHtml: data.content,
      tags: data.tags,
      isDraft: false,
    })
    navigate(`/article/${article.slug}`)
  }

  return (
    <ArticleEditor
      onSave={handleSave}
      onCancel={() => navigate(-1)}
    />
  )
}
