import Link from 'next/link'
import { buildPostsHref, type PostQuery } from '@/lib/posts/filter'
import { cn } from '@/lib/utils'

export function Pagination({ query, page, totalPages }: { query: PostQuery; page: number; totalPages: number }) {
  if (totalPages <= 1) return null
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
  const cell = 'flex h-10 min-w-10 items-center justify-center border border-border px-3 font-mono text-sm'

  return (
    <nav aria-label="페이지" className="flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={buildPostsHref({ ...query, page: page - 1 })} className={cn(cell, 'hover:border-primary hover:text-primary')}>
          이전
        </Link>
      ) : (
        <span className={cn(cell, 'text-muted-foreground/50')} aria-disabled="true">이전</span>
      )}
      {pages.map((n) => (
        <Link
          key={n}
          href={buildPostsHref({ ...query, page: n })}
          aria-current={n === page ? 'page' : undefined}
          className={cn(
            cell,
            n === page ? 'border-primary bg-primary text-primary-foreground' : 'hover:border-primary hover:text-primary',
          )}
        >
          {n}
        </Link>
      ))}
      {page < totalPages ? (
        <Link href={buildPostsHref({ ...query, page: page + 1 })} className={cn(cell, 'hover:border-primary hover:text-primary')}>
          다음
        </Link>
      ) : (
        <span className={cn(cell, 'text-muted-foreground/50')} aria-disabled="true">다음</span>
      )}
    </nav>
  )
}
