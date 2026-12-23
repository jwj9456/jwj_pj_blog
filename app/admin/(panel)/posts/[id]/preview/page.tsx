import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PostArticle } from '@/components/posts/post-article'
import { getPostForEdit, listEditorOptions, requireAdmin } from '@/lib/posts/admin'
import { selectRelatedPosts } from '@/lib/posts/related'
import { draftToPost } from '@/lib/posts/utils'

export default async function PreviewPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const ctx = await requireAdmin()
  const [data, options] = await Promise.all([getPostForEdit(ctx, id), listEditorOptions(ctx)])
  if (!data) notFound()

  const post = draftToPost(data.draft, {
    status: data.post.status,
    createdAt: data.post.createdAt,
    publishedAt: data.post.publishedAt ?? data.draft.updatedAt,
  })
  const related = selectRelatedPosts(post, options.published)

  return (
    <>
      <div role="status" className="border-b border-primary/40 bg-primary/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3 md:px-8">
          <p className="font-mono text-xs tracking-[0.1em] text-primary">
            PREVIEW · 마지막 임시 저장본입니다. 방문자에게는 보이지 않습니다.
          </p>
          <Link href={`/admin/posts/${id}/edit`} className="font-mono text-xs underline-offset-4 hover:underline">
            편집으로 돌아가기
          </Link>
        </div>
      </div>
      <PostArticle post={post} related={related} linkTags={false} />
    </>
  )
}
