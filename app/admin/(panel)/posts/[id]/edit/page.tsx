import { notFound } from 'next/navigation'
import { PostEditor } from '@/components/admin/post-editor'
import { getPostForEdit, listEditorOptions, requireAdmin } from '@/lib/posts/admin'

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const ctx = await requireAdmin()
  const [data, options] = await Promise.all([getPostForEdit(ctx, id), listEditorOptions(ctx)])
  if (!data) notFound()
  const { post, draft } = data

  return (
    <PostEditor
      key={post.id}
      postId={post.id}
      status={post.status}
      publishedSlug={post.publishedAt ? post.slug : null}
      categories={options.categories}
      candidates={options.published}
      initial={{
        title: draft.title,
        slug: draft.slug,
        excerpt: draft.excerpt,
        content: draft.content,
        thumbnailUrl: draft.thumbnailUrl,
        category: draft.category,
        tags: draft.tags,
        relatedPostIds: draft.relatedPostIds,
      }}
    />
  )
}
