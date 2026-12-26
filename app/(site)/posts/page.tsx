import { PostsArchive } from '@/components/posts/posts-archive'
import { parsePostQuery } from '@/lib/posts/filter'
import { postsArchiveMetadata } from '@/lib/posts/metadata'
import { listPublishedPosts } from '@/lib/posts/queries'

export const metadata = postsArchiveMetadata

export default async function PostsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const query = parsePostQuery(await searchParams)
  return <PostsArchive posts={await listPublishedPosts()} query={query} />
}
