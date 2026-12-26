'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import { Search, X } from 'lucide-react'
import { buildPostsHref, type PostQuery } from '@/lib/posts/filter'
import { withBasePath } from '@/lib/assets'
import { cn } from '@/lib/utils'

type Facet = { name: string; count: number }

export function PostsToolbar({
  query,
  categories,
  tags,
}: {
  query: PostQuery
  categories: Facet[]
  tags: Facet[]
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [text, setText] = useState(query.q)
  const latest = useRef(query)
  latest.current = query

  const navigate = (next: Partial<PostQuery>) =>
    startTransition(() => {
      const href = buildPostsHref({ ...latest.current, ...next, page: 1 })
      if (process.env.NEXT_PUBLIC_BLOG_PAGES === '1') {
        // Keep the exported /posts/ pathname and update only its query string.
        const url = new URL(withBasePath(href), window.location.origin)
        window.history.replaceState(null, '', window.location.pathname + url.search)
        return
      }
      router.replace(href, { scroll: false })
    })

  useEffect(() => {
    if (text.trim() === latest.current.q) return
    const t = setTimeout(() => navigate({ q: text.trim() }), 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  const chip = (active: boolean) =>
    cn(
      'border px-3 py-1.5 font-mono text-xs transition-colors',
      active
        ? 'border-primary bg-primary text-primary-foreground'
        : 'border-border text-muted-foreground hover:border-foreground/60 hover:text-foreground',
    )

  return (
    <div className="flex flex-col gap-6" aria-busy={pending}>
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <label htmlFor="search" className="sr-only">
            제목, 요약, 태그 검색
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            id="search"
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="제목, 요약, 태그로 검색"
            maxLength={100}
            className="h-12 w-full border border-input bg-card pr-10 pl-11 font-mono text-sm outline-none placeholder:text-muted-foreground focus:border-primary"
          />
          {text && (
            <button
              type="button"
              onClick={() => setText('')}
              className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" aria-hidden="true" />
              <span className="sr-only">검색어 지우기</span>
            </button>
          )}
        </div>
        <label className="flex h-12 items-center gap-3 border border-input bg-card px-4">
          <span className="label-mono text-muted-foreground">정렬</span>
          <select
            value={query.sort}
            onChange={(e) => navigate({ sort: e.target.value as PostQuery['sort'] })}
            className="bg-card font-mono text-sm outline-none"
          >
            <option value="newest">최신순</option>
            <option value="oldest">오래된순</option>
          </select>
        </label>
      </div>

      <div className="flex flex-col gap-3">
        <p className="label-mono text-muted-foreground" id="category-filter">카테고리</p>
        <div role="group" aria-labelledby="category-filter" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={!query.category} onClick={() => navigate({ category: '' })} className={chip(!query.category)}>
            전체
          </button>
          {categories.map((c) => (
            <button
              key={c.name}
              type="button"
              aria-pressed={query.category === c.name}
              onClick={() => navigate({ category: query.category === c.name ? '' : c.name })}
              className={chip(query.category === c.name)}
            >
              {c.name} <span className="opacity-60">{c.count}</span>
            </button>
          ))}
        </div>
      </div>

      {tags.length > 0 && (
        <div className="flex flex-col gap-3">
          <p className="label-mono text-muted-foreground" id="tag-filter">태그</p>
          <div role="group" aria-labelledby="tag-filter" className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <button
                key={t.name}
                type="button"
                aria-pressed={query.tag === t.name}
                onClick={() => navigate({ tag: query.tag === t.name ? '' : t.name })}
                className={chip(query.tag === t.name)}
              >
                #{t.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
