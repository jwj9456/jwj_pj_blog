'use client'

import { useSearchParams } from 'next/navigation'
import { parsePostQuery } from '@/lib/posts/filter'
import type { PostSummary } from '@/lib/posts/types'
import { PostsArchive } from './posts-archive'

export function PagesPostsArchive({ posts }: { posts: PostSummary[] }) {
  const params = useSearchParams()
  const query = parsePostQuery(Object.fromEntries(
    Array.from(params.keys(), (name) => [name, params.getAll(name)]),
  ))

  return <PostsArchive posts={posts} query={query} />
}
