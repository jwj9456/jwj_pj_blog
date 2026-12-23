import 'server-only'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import { DRAFT_COLUMNS, POST_COLUMNS, SUMMARY_COLUMNS, toDraft, toPost, toSummary } from './mappers'
import type { AdminPostRow, Post, PostDraft, PostSummary } from './types'

export type AdminContext = {
  supabase: Awaited<ReturnType<typeof createClient>>
  userId: string
  displayName: string
}

/** Verifies the session belongs to a row in public.admins. Returns null otherwise. */
export const getAdminContext = cache(async (): Promise<AdminContext | null> => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase
    .from('admins')
    .select('display_name')
    .eq('user_id', user.id)
    .maybeSingle()
  if (!data) return null
  return { supabase, userId: user.id, displayName: data.display_name as string }
})

/** For pages: redirects to login when the visitor is not an admin. */
export async function requireAdmin(): Promise<AdminContext> {
  const ctx = await getAdminContext()
  if (!ctx) redirect('/admin/login')
  return ctx
}

export async function listAdminPosts(ctx: AdminContext): Promise<AdminPostRow[]> {
  const [{ data: posts, error }, { data: drafts }] = await Promise.all([
    ctx.supabase
      .from('posts')
      .select('id, slug, title, category, status, created_at, updated_at, published_at')
      .order('created_at', { ascending: false }),
    ctx.supabase.from('post_drafts').select('post_id, slug, title, category, updated_at'),
  ])
  if (error) throw new Error(`포스팅 목록을 불러오지 못했습니다: ${error.message}`)
  const draftById = new Map((drafts ?? []).map((d) => [d.post_id as string, d]))

  return (posts ?? []).map((p) => {
    const d = draftById.get(p.id as string)
    const draftUpdated = (d?.updated_at as string | undefined) ?? (p.updated_at as string)
    return {
      id: p.id as string,
      title: ((d?.title as string) || (p.title as string)) ?? '',
      slug: (d?.slug as string) ?? (p.slug as string),
      category: ((d?.category as string) || (p.category as string)) ?? '',
      status: p.status as AdminPostRow['status'],
      createdAt: p.created_at as string,
      updatedAt: draftUpdated,
      publishedAt: (p.published_at as string | null) ?? null,
      hasUnpublishedChanges:
        p.status === 'published' && new Date(draftUpdated) > new Date(p.updated_at as string),
    }
  })
}

export async function getPostForEdit(
  ctx: AdminContext,
  id: string,
): Promise<{ post: Post; draft: PostDraft } | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null
  const [{ data: post }, { data: draft }] = await Promise.all([
    ctx.supabase.from('posts').select(POST_COLUMNS).eq('id', id).maybeSingle(),
    ctx.supabase.from('post_drafts').select(DRAFT_COLUMNS).eq('post_id', id).maybeSingle(),
  ])
  if (!post) return null
  const p = toPost(post)
  const d: PostDraft = draft
    ? toDraft(draft)
    : {
        postId: p.id,
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        content: p.content,
        thumbnailUrl: p.thumbnailUrl,
        category: p.category,
        tags: p.tags,
        author: p.author,
        relatedPostIds: p.relatedPostIds,
        updatedAt: p.updatedAt,
      }
  return { post: p, draft: d }
}

export async function listEditorOptions(ctx: AdminContext) {
  const { data } = await ctx.supabase
    .from('posts')
    .select(SUMMARY_COLUMNS)
    .order('published_at', { ascending: false, nullsFirst: false })
  const all = (data ?? []).map(toSummary)
  const categories = [...new Set(all.map((p) => p.category).filter(Boolean))].sort()
  const published: PostSummary[] = all.filter((p) => p.status === 'published')
  return { categories, published }
}
