import type { Post, PostDraft, PostSummary } from './types'

export const SUMMARY_COLUMNS =
  'id, slug, title, excerpt, thumbnail_url, category, tags, author, status, related_post_ids, created_at, updated_at, published_at'
export const POST_COLUMNS = `${SUMMARY_COLUMNS}, content`
export const DRAFT_COLUMNS =
  'post_id, slug, title, excerpt, content, thumbnail_url, category, tags, author, related_post_ids, updated_at'

type Row = Record<string, unknown>

export function toSummary(r: Row): PostSummary {
  return {
    id: r.id as string,
    slug: r.slug as string,
    title: r.title as string,
    excerpt: r.excerpt as string,
    thumbnailUrl: (r.thumbnail_url as string | null) ?? null,
    category: r.category as string,
    tags: (r.tags as string[]) ?? [],
    author: r.author as string,
    status: r.status as Post['status'],
    relatedPostIds: (r.related_post_ids as string[]) ?? [],
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
    publishedAt: (r.published_at as string | null) ?? null,
  }
}

export function toPost(r: Row): Post {
  return { ...toSummary(r), content: (r.content as string) ?? '' }
}

export function toDraft(r: Row): PostDraft {
  return {
    postId: r.post_id as string,
    slug: r.slug as string,
    title: r.title as string,
    excerpt: r.excerpt as string,
    content: r.content as string,
    thumbnailUrl: (r.thumbnail_url as string | null) ?? null,
    category: r.category as string,
    tags: (r.tags as string[]) ?? [],
    author: r.author as string,
    relatedPostIds: (r.related_post_ids as string[]) ?? [],
    updatedAt: r.updated_at as string,
  }
}

export function toPostSummary({ content: _content, ...summary }: Post): PostSummary {
  return summary
}
