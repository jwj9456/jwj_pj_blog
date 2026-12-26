import { BlogHome } from '@/components/site/blog-home'
import { listPagesPosts } from '@/lib/posts/pages-data'

export default async function HomePage() {
  return <BlogHome posts={await listPagesPosts()} />
}
