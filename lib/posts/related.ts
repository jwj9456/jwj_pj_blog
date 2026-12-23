import { RELATED_LIMIT } from '@/lib/site'
import type { PostSummary } from './types'

type Target = Pick<PostSummary, 'id' | 'tags' | 'category' | 'relatedPostIds'>

const byNewest = (a: PostSummary, b: PostSummary) =>
  (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')

/**
 * Related posts, in priority order:
 * 1. manually selected  2. most shared tags  3. same category  4. newest.
 * Ties within a tier are broken by newest publish date. Only published
 * candidates are considered; the current post and duplicates are excluded.
 */
export function selectRelatedPosts(
  target: Target,
  candidates: PostSummary[],
  limit = RELATED_LIMIT,
): PostSummary[] {
  const pool = candidates.filter((p) => p.status === 'published' && p.id !== target.id)
  const byId = new Map(pool.map((p) => [p.id, p]))
  const picked: PostSummary[] = []
  const used = new Set<string>()
  const take = (list: PostSummary[]) => {
    for (const p of list) {
      if (picked.length >= limit) return
      if (!used.has(p.id)) {
        used.add(p.id)
        picked.push(p)
      }
    }
  }

  take(
    target.relatedPostIds
      .map((id) => byId.get(id))
      .filter((p): p is PostSummary => Boolean(p))
      .sort(byNewest),
  )

  const targetTags = new Set(target.tags.map((t) => t.toLowerCase()))
  const tagScore = (p: PostSummary) => p.tags.filter((t) => targetTags.has(t.toLowerCase())).length
  take(
    pool
      .filter((p) => tagScore(p) > 0)
      .sort((a, b) => tagScore(b) - tagScore(a) || byNewest(a, b)),
  )

  take(pool.filter((p) => target.category && p.category === target.category).sort(byNewest))
  take([...pool].sort(byNewest))

  return picked
}
