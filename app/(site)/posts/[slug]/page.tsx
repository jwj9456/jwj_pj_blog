import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { PostArticle } from '@/components/posts/post-article'
import { getPublishedPostBySlug, listPublishedPosts } from '@/lib/posts/queries'
import { selectRelatedPosts } from '@/lib/posts/related'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const result = await getPublishedPostBySlug(decodeURIComponent(slug))
  if (!result || !('post' in result)) return { title: '포스팅을 찾을 수 없습니다' }
  const { post } = result
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      publishedTime: post.publishedAt ?? undefined,
      images: post.thumbnailUrl ? [post.thumbnailUrl] : undefined,
    },
  }
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const result = await getPublishedPostBySlug(decodeURIComponent(slug))
  if (!result) notFound()
  if ('redirectTo' in result) permanentRedirect(`/posts/${encodeURIComponent(result.redirectTo)}`)

  const related = selectRelatedPosts(result.post, await listPublishedPosts())
  return <PostArticle post={result.post} related={related} />
}
