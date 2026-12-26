import { notFound } from 'next/navigation'
import { PostArticle } from '@/components/posts/post-article'
import { postMetadata } from '@/lib/posts/metadata'
import { listPagesPosts } from '@/lib/posts/pages-data'
import { selectRelatedPosts } from '@/lib/posts/related'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export async function generateStaticParams() {
  return (await listPagesPosts()).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  return postMetadata((await listPagesPosts()).find((post) => post.slug === slug))
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const posts = await listPagesPosts()
  const post = posts.find((candidate) => candidate.slug === slug)
  if (!post) notFound()
  return <PostArticle post={post} related={selectRelatedPosts(post, posts)} />
}
