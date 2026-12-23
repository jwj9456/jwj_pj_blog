import type { DraftInput, FieldErrors, Post, PostDraft } from './types'

export const LIMITS = {
  title: 120,
  slug: 80,
  excerpt: 300,
  content: 100_000,
  category: 30,
  tag: 24,
  tags: 10,
  url: 2048,
  related: 3,
} as const

export function slugify(input: string): string {
  return input
    .normalize('NFC')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9가-힣\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, LIMITS.slug)
}

export const SLUG_PATTERN = /^[a-z0-9가-힣]+(?:-[a-z0-9가-힣]+)*$/

/** Plain-text excerpt from Markdown, used when the author leaves the summary empty. */
export function excerptFromMarkdown(markdown: string, max = 140): string {
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^>.*$/gm, ' ')
    .replace(/^\s*\|.*\|\s*$/gm, ' ')
    .replace(/[#*_`>~-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return text.length > max ? `${text.slice(0, max).trim()}…` : text
}

/** Only http(s) URLs and site-relative paths are accepted for images and links. */
export function isSafeImageUrl(url: string): boolean {
  if (url.startsWith('/') && !url.startsWith('//')) return true
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function normalizeTags(tags: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of tags) {
    const tag = raw.trim().replace(/^#/, '').slice(0, LIMITS.tag)
    const key = tag.toLowerCase()
    if (tag && !seen.has(key)) {
      seen.add(key)
      out.push(tag)
    }
  }
  return out.slice(0, LIMITS.tags)
}

/** Coerces untrusted input into a DraftInput with only the allowed fields. */
export function sanitizeDraftInput(raw: unknown): DraftInput {
  const r = (raw ?? {}) as Record<string, unknown>
  const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')
  const arr = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
  const thumb = str(r.thumbnailUrl, LIMITS.url).trim()
  return {
    title: str(r.title, LIMITS.title).trim(),
    slug: str(r.slug, LIMITS.slug).trim(),
    excerpt: str(r.excerpt, LIMITS.excerpt).trim(),
    content: str(r.content, LIMITS.content),
    thumbnailUrl: thumb || null,
    category: str(r.category, LIMITS.category).trim(),
    tags: normalizeTags(arr(r.tags)),
    relatedPostIds: [...new Set(arr(r.relatedPostIds))]
      .filter((id) => /^[0-9a-f-]{36}$/i.test(id))
      .slice(0, LIMITS.related),
  }
}

/** Field-level checks. `forPublish` adds the stricter rules required before going public. */
export function validateDraft(input: DraftInput, forPublish: boolean): FieldErrors {
  const errors: FieldErrors = {}
  if (!input.slug) errors.slug = 'URL 슬러그를 입력해 주세요.'
  else if (!SLUG_PATTERN.test(input.slug))
    errors.slug = '영문 소문자, 숫자, 한글, 하이픈(-)만 사용할 수 있습니다.'
  if (input.thumbnailUrl && !isSafeImageUrl(input.thumbnailUrl))
    errors.thumbnailUrl = 'https:// 로 시작하는 주소나 /로 시작하는 경로만 사용할 수 있습니다.'
  if (forPublish) {
    if (!input.title) errors.title = '제목을 입력해 주세요.'
    if (!input.content.trim()) errors.content = '본문을 입력해 주세요.'
    if (!input.category) errors.category = '카테고리를 선택하거나 입력해 주세요.'
  }
  return errors
}

export function draftToPost(draft: PostDraft, base: Pick<Post, 'status' | 'createdAt' | 'publishedAt'>): Post {
  return {
    id: draft.postId,
    slug: draft.slug,
    title: draft.title || '제목 없음',
    excerpt: draft.excerpt || excerptFromMarkdown(draft.content),
    content: draft.content,
    thumbnailUrl: draft.thumbnailUrl,
    category: draft.category,
    tags: draft.tags,
    author: draft.author,
    status: base.status,
    relatedPostIds: draft.relatedPostIds,
    createdAt: base.createdAt,
    updatedAt: draft.updatedAt,
    publishedAt: base.publishedAt,
  }
}

const dateFormatter = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'Asia/Seoul',
})

export function formatDate(iso: string | null): string {
  if (!iso) return '—'
  return dateFormatter.format(new Date(iso)).replace(/\s/g, '').replace(/\.$/, '')
}
