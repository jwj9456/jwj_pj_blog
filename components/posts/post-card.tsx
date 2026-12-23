import Link from 'next/link'
import type { PostSummary } from '@/lib/posts/types'
import { formatDate } from '@/lib/posts/utils'
import { cn } from '@/lib/utils'
import { PostThumbnail } from './post-thumbnail'

export function PostCard({
  post,
  index,
  featured = false,
  priority = false,
}: {
  post: PostSummary
  index?: number
  featured?: boolean
  priority?: boolean
}) {
  return (
    <article
      className={cn(
        'group relative flex h-full flex-col border border-border bg-card/60 transition-colors hover:border-primary hover:bg-primary/[0.04]',
        featured && 'md:col-span-2',
      )}
    >
      <PostThumbnail
        src={post.thumbnailUrl}
        alt={`${post.title} 대표 이미지`}
        category={post.category}
        priority={priority}
        className={featured ? 'md:aspect-[21/9]' : undefined}
      />
      <div className="flex flex-1 flex-col gap-4 p-6">
        <p className="label-mono text-muted-foreground">{post.category || '미분류'}</p>
        <h3
          className={cn(
            'font-medium tracking-tight text-balance transition-colors group-hover:text-primary',
            featured ? 'text-2xl md:text-4xl' : 'text-xl md:text-2xl',
          )}
        >
          <Link href={`/posts/${post.slug}`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        <p className="line-clamp-2 font-mono text-sm leading-relaxed text-muted-foreground">
          {post.excerpt}
        </p>
        <div className="mt-auto flex items-end justify-between gap-4 pt-2">
          <div className="flex flex-col gap-2">
            {post.tags.length > 0 && (
              <ul className="flex flex-wrap gap-x-3 gap-y-1" aria-label="태그">
                {post.tags.slice(0, 3).map((tag) => (
                  <li key={tag} className="font-mono text-xs text-muted-foreground">
                    #{tag}
                  </li>
                ))}
              </ul>
            )}
            <time dateTime={post.publishedAt ?? undefined} className="font-mono text-xs text-muted-foreground">
              {formatDate(post.publishedAt)}
            </time>
          </div>
          {index !== undefined && (
            <span aria-hidden="true" className="font-mono text-xs text-muted-foreground/60 group-hover:text-primary">
              {String(index).padStart(2, '0')}
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
