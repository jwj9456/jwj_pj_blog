import { BlogHome } from '@/components/site/blog-home'
import { listPublishedPosts } from '@/lib/posts/queries'

export const revalidate = 60

export default async function HomePage() {
  return <BlogHome posts={await listPublishedPosts()} />
}
