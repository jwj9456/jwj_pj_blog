import Link from 'next/link'
import { EmptyState } from '@/components/posts/empty-state'
import { PostCard } from '@/components/posts/post-card'
import { Hero } from '@/components/site/hero'
import { SectionHeading } from '@/components/site/section-heading'
import { buildPostsHref } from '@/lib/posts/filter'
import { collectCategories, collectTags, listPublishedPosts } from '@/lib/posts/queries'

export const revalidate = 60

export default async function HomePage() {
  const posts = await listPublishedPosts()
  const latest = posts.slice(0, 5)
  const categories = collectCategories(posts)
  const tags = collectTags(posts).slice(0, 16)

  return (
    <>
      <Hero postCount={posts.length} />

      <section aria-label="최신 포스팅" className="mx-auto flex max-w-6xl flex-col gap-12 px-5 py-20 md:px-8 md:py-28">
        <SectionHeading
          index="01"
          label="LATEST"
          title="최신 포스팅"
          description="가장 최근에 발행된 기록입니다."
        />
        {latest.length === 0 ? (
          <EmptyState title="아직 발행된 포스팅이 없습니다" description="첫 번째 기록이 곧 올라옵니다." />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {latest.map((post, i) => (
              <PostCard key={post.id} post={post} index={i + 1} featured={i === 0} priority={i === 0} />
            ))}
          </div>
        )}
        {posts.length > latest.length && (
          <Link
            href="/posts"
            className="self-start border border-border px-5 py-3 font-mono text-xs tracking-[0.2em] hover:border-primary hover:text-primary"
          >
            전체 {posts.length}개 포스팅 보기
          </Link>
        )}
      </section>

      {categories.length > 0 && (
        <section aria-label="카테고리와 태그" className="border-t border-border">
          <div className="mx-auto grid max-w-6xl gap-16 px-5 py-20 md:grid-cols-2 md:px-8 md:py-28">
            <div className="flex flex-col gap-8">
              <SectionHeading index="02" label="INDEX" title="카테고리" />
              <ul className="flex flex-col border-t border-border">
                {categories.map((c) => (
                  <li key={c.name}>
                    <Link
                      href={buildPostsHref({ category: c.name })}
                      className="group flex items-center justify-between border-b border-border py-5 transition-colors hover:text-primary"
                    >
                      <span className="text-xl font-medium md:text-2xl">{c.name}</span>
                      <span className="font-mono text-sm text-muted-foreground group-hover:text-primary">
                        {String(c.count).padStart(2, '0')}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-8">
              <SectionHeading index="03" label="SIGNALS" title="태그" />
              <ul className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <li key={t.name}>
                    <Link
                      href={buildPostsHref({ tag: t.name })}
                      className="inline-block border border-border px-3 py-2 font-mono text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                      #{t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}
    </>
  )
}
