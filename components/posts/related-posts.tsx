import type { PostSummary } from '@/lib/posts/types'
import { PostCard } from './post-card'

export function RelatedPosts({ posts }: { posts: PostSummary[] }) {
  if (posts.length === 0) return null
  return (
    <section aria-labelledby="related-title" className="flex flex-col gap-8 border-t border-border pt-12">
      <div className="flex flex-col gap-3">
        <p className="label-mono text-primary">NEXT / SIGNALS</p>
        <h2 id="related-title" className="text-3xl font-medium tracking-tight">
          함께 읽으면 좋은 글
        </h2>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {posts.map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </div>
    </section>
  )
}
