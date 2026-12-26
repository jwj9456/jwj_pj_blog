import { Suspense } from 'react'
import { PostsArchive } from '@/components/posts/posts-archive'
import { PagesPostsArchive } from '@/components/posts/pages-posts-archive'
import { parsePostQuery } from '@/lib/posts/filter'
import { postsArchiveMetadata } from '@/lib/posts/metadata'
import { listPagesPosts } from '@/lib/posts/pages-data'
import { toPostSummary } from '@/lib/posts/mappers'

export const metadata = postsArchiveMetadata

export default async function PostsPage() {
  const posts = (await listPagesPosts()).map(toPostSummary)

  return (
    <Suspense fallback={<PostsArchive posts={posts} query={parsePostQuery({})} />}>
      <PagesPostsArchive posts={posts} />
    </Suspense>
  )
}
