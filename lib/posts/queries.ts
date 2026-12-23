import 'server-only'
import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import { POST_COLUMNS, SUMMARY_COLUMNS, toPost, toSummary } from './mappers'
import type { Post, PostSummary } from './types'

// Every public query filters on status explicitly: an admin session can read drafts through RLS.

export const listPublishedPosts = cache(async (): Promise<PostSummary[]> => {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('posts')
    .select(SUMMARY_COLUMNS)
    .eq('status', 'published')
    .order('published_at', { ascending: false })
  if (error) throw new Error(`포스팅을 불러오지 못했습니다: ${error.message}`)
  return (data ?? []).map(toSummary)
})

export type SlugLookup = { post: Post } | { redirectTo: string } | null

export const getPublishedPostBySlug = cache(async (slug: string): Promise<SlugLookup> => {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('posts')
    .select(POST_COLUMNS)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle()
  if (error) throw new Error(`포스팅을 불러오지 못했습니다: ${error.message}`)
  if (data) return { post: toPost(data) }

  const { data: redirect } = await supabase
    .from('slug_redirects')
    .select('post_id')
    .eq('old_slug', slug)
    .maybeSingle()
  if (!redirect) return null

  const { data: target } = await supabase
    .from('posts')
    .select('slug')
    .eq('id', redirect.post_id)
    .eq('status', 'published')
    .maybeSingle()
  return target && target.slug !== slug ? { redirectTo: target.slug } : null
})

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
