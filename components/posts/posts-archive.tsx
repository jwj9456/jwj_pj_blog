import { EmptyState } from '@/components/posts/empty-state'
import { Pagination } from '@/components/posts/pagination'
import { PostCard } from '@/components/posts/post-card'
import { PostsToolbar } from '@/components/posts/posts-toolbar'
import { SectionHeading } from '@/components/site/section-heading'
import { collectCategories, collectTags, filterPosts, type PostQuery } from '@/lib/posts/filter'
import type { PostSummary } from '@/lib/posts/types'
import { POSTS_PER_PAGE } from '@/lib/site'

export function PostsArchive({ posts, query }: {
  posts: PostSummary[]
  query: PostQuery
}) {
  const { items, total, page, totalPages } = filterPosts(posts, query)
  const filtered = Boolean(query.q || query.category || query.tag)

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-12 px-5 py-14 md:px-8 md:py-20">
      <SectionHeading
        as="h1"
        index="02"
        label="ARCHIVE"
        title="전체 포스팅"
        description={`발행된 기록 ${posts.length}개를 검색하고 카테고리·태그로 좁혀 보세요.`}
      />

      <PostsToolbar query={query} categories={collectCategories(posts)} tags={collectTags(posts).slice(0, 20)} />

      <div className="flex flex-col gap-8">
        <p className="font-mono text-xs tracking-[0.15em] text-muted-foreground" aria-live="polite">
          {total}개 결과{totalPages > 1 && ` · ${page} / ${totalPages} 페이지`}
        </p>
        {items.length === 0 ? (
          <EmptyState
            title={filtered ? '조건에 맞는 포스팅이 없습니다' : '아직 발행된 포스팅이 없습니다'}
            description={filtered ? '검색어를 바꾸거나 필터를 해제해 보세요.' : '첫 번째 기록이 곧 올라옵니다.'}
            action={filtered ? { href: '/posts', label: '필터 초기화' } : undefined}
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((post, i) => (
              <PostCard key={post.id} post={post} index={(page - 1) * POSTS_PER_PAGE + i + 1} />
            ))}
          </div>
        )}
        <Pagination query={query} page={page} totalPages={totalPages} />
      </div>
    </div>
  )
}
