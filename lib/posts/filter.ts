import { POSTS_PER_PAGE } from '@/lib/site'
import type { PostSummary } from './types'

export type SortOrder = 'newest' | 'oldest'

export type PostQuery = {
  q: string
  category: string
  tag: string
  sort: SortOrder
  page: number
}

type RawParams = Record<string, string | string[] | undefined>

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

export function parsePostQuery(params: RawParams): PostQuery {
  const page = Number.parseInt(first(params.page), 10)
  return {
    q: first(params.q).trim().slice(0, 100),
    category: first(params.category).trim().slice(0, 30),
    tag: first(params.tag).trim().slice(0, 24),
    sort: first(params.sort) === 'oldest' ? 'oldest' : 'newest',
    page: Number.isFinite(page) && page > 0 ? page : 1,
  }
}

export function filterPosts(posts: PostSummary[], query: PostQuery) {
  const needle = query.q.toLowerCase()
  const filtered = posts
    .filter((p) => !query.category || p.category === query.category)
    .filter((p) => !query.tag || p.tags.some((t) => t.toLowerCase() === query.tag.toLowerCase()))
    .filter(
      (p) =>
        !needle ||
        p.title.toLowerCase().includes(needle) ||
        p.excerpt.toLowerCase().includes(needle) ||
        p.tags.some((t) => t.toLowerCase().includes(needle)),
    )
    .sort((a, b) => {
      const diff = (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')
      return query.sort === 'oldest' ? -diff : diff
    })

  const totalPages = Math.max(1, Math.ceil(filtered.length / POSTS_PER_PAGE))
  const page = Math.min(query.page, totalPages)
  const start = (page - 1) * POSTS_PER_PAGE
  return {
    items: filtered.slice(start, start + POSTS_PER_PAGE),
    total: filtered.length,
    page,
    totalPages,
  }
}

export function buildPostsHref(query: Partial<PostQuery>) {
  const params = new URLSearchParams()
  if (query.q) params.set('q', query.q)
  if (query.category) params.set('category', query.category)
  if (query.tag) params.set('tag', query.tag)
  if (query.sort && query.sort !== 'newest') params.set('sort', query.sort)
  if (query.page && query.page > 1) params.set('page', String(query.page))
  const s = params.toString()
  return s ? `/posts?${s}` : '/posts'
}

export function collectCategories(posts: PostSummary[]) {
  const counts = new Map<string, number>()
  for (const p of posts) if (p.category) counts.set(p.category, (counts.get(p.category) ?? 0) + 1)
  return [...counts.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)
}

export function collectTags(posts: PostSummary[]) {
  const counts = new Map<string, number>()
  for (const p of posts) for (const t of p.tags) counts.set(t, (counts.get(t) ?? 0) + 1)
  return [...counts.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)
}
