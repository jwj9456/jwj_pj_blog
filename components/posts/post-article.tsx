import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { buildPostsHref } from '@/lib/posts/filter'
import type { Post, PostSummary } from '@/lib/posts/types'
import { formatDate } from '@/lib/posts/utils'
import { Markdown } from './markdown'
import { PostThumbnail } from './post-thumbnail'
import { RelatedPosts } from './related-posts'

export function PostArticle({
  post,
  related,
  linkTags = true,
}: {
  post: Post
  related: PostSummary[]
  linkTags?: boolean
}) {
  const showUpdated =
    post.publishedAt && new Date(post.updatedAt).getTime() - new Date(post.publishedAt).getTime() > 60_000

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-16 px-5 py-12 md:px-8 md:py-16">
      <article className="mx-auto flex w-full max-w-3xl flex-col gap-10">
        <header className="flex flex-col gap-6">
          <Link
            href="/posts"
            className="inline-flex w-fit items-center gap-2 font-mono text-xs tracking-[0.15em] text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            전체 포스팅
          </Link>
          {post.category && (
            <Link
              href={buildPostsHref({ category: post.category })}
              className="label-mono w-fit text-primary hover:underline"
            >
              {post.category}
            </Link>
          )}
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-balance md:text-5xl">{post.title}</h1>
          {post.excerpt && (
            <p className="text-lg leading-relaxed text-muted-foreground text-pretty">{post.excerpt}</p>
          )}
          <dl className="flex flex-wrap gap-x-8 gap-y-3 border-y border-border py-4 font-mono text-xs tracking-[0.1em] text-muted-foreground">
            <div className="flex gap-2">
              <dt>작성자</dt>
              <dd className="text-foreground">{post.author || '—'}</dd>
            </div>
            <div className="flex gap-2">
              <dt>발행</dt>
              <dd className="text-foreground">
                <time dateTime={post.publishedAt ?? undefined}>{formatDate(post.publishedAt)}</time>
              </dd>
            </div>
            {showUpdated && (
              <div className="flex gap-2">
                <dt>수정</dt>
                <dd className="text-foreground">
                  <time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time>
                </dd>
              </div>
            )}
          </dl>
        </header>

        {post.thumbnailUrl && (
          <PostThumbnail
            src={post.thumbnailUrl}
            alt={`${post.title} 대표 이미지`}
            category={post.category}
            priority
            className="border"
          />
        )}

        <Markdown content={post.content} />

        {post.tags.length > 0 && (
          <ul aria-label="태그" className="flex flex-wrap gap-2 border-t border-border pt-8">
            {post.tags.map((tag) => (
              <li key={tag}>
                {linkTags ? (
                  <Link
                    href={buildPostsHref({ tag })}
                    className="inline-block border border-border px-3 py-1.5 font-mono text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    #{tag}
                  </Link>
                ) : (
                  <span className="inline-block border border-border px-3 py-1.5 font-mono text-xs text-muted-foreground">
                    #{tag}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </article>

      <RelatedPosts posts={related} />
    </div>
  )
}
