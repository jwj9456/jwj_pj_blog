import { PostEditor } from '@/components/admin/post-editor'
import { listEditorOptions, requireAdmin } from '@/lib/posts/admin'

export default async function NewPostPage() {
  const ctx = await requireAdmin()
  const { categories, published } = await listEditorOptions(ctx)
  return (
    <PostEditor
      postId={null}
      status="draft"
      publishedSlug={null}
      categories={categories}
      candidates={published}
      initial={{
        title: '',
        slug: '',
        excerpt: '',
        content: '',
        thumbnailUrl: null,
        category: '',
        tags: [],
        relatedPostIds: [],
      }}
    />
  )
}
