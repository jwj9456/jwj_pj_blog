'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getAdminContext, type AdminContext } from '@/lib/posts/admin'
import type { ActionResult, DraftInput } from '@/lib/posts/types'
import { excerptFromMarkdown, sanitizeDraftInput, slugify, validateDraft } from '@/lib/posts/utils'
import { createClient } from '@/lib/supabase/server'

const UUID = /^[0-9a-f-]{36}$/i
const NOT_ADMIN = '관리자 권한이 없습니다. 다시 로그인해 주세요.'

function revalidatePublic(...slugs: (string | undefined)[]) {
  revalidatePath('/')
  revalidatePath('/posts')
  for (const s of slugs) if (s) revalidatePath(`/posts/${s}`)
  revalidatePath('/admin/posts')
}

async function isSlugTaken(ctx: AdminContext, slug: string, postId: string | null) {
  const [posts, drafts, redirects] = await Promise.all([
    ctx.supabase.from('posts').select('id').eq('slug', slug),
    ctx.supabase.from('post_drafts').select('post_id').eq('slug', slug),
    ctx.supabase.from('slug_redirects').select('post_id').eq('old_slug', slug),
  ])
  return [
    ...(posts.data ?? []).map((r) => r.id as string),
    ...(drafts.data ?? []).map((r) => r.post_id as string),
    ...(redirects.data ?? []).map((r) => r.post_id as string),
  ].some((owner) => owner !== postId)
}

export async function checkSlugAvailability(
  slug: string,
  postId: string | null,
): Promise<ActionResult<{ available: boolean }>> {
  const ctx = await getAdminContext()
  if (!ctx) return { ok: false, error: NOT_ADMIN }
  if (typeof slug !== 'string' || !slug) return { ok: true, data: { available: false } }
  const id = postId && UUID.test(postId) ? postId : null
  return { ok: true, data: { available: !(await isSlugTaken(ctx, slug.slice(0, 80), id)) } }
}

async function persistDraft(
  ctx: AdminContext,
  postId: string | null,
  input: DraftInput,
  forPublish: boolean,
): Promise<ActionResult<{ id: string; updatedAt: string }>> {
  if (!input.slug) input.slug = slugify(input.title) || `post-${Date.now().toString(36)}`
  const fieldErrors = validateDraft(input, forPublish)
  if (Object.keys(fieldErrors).length)
    return { ok: false, error: '입력값을 확인해 주세요.', fieldErrors }
  if (await isSlugTaken(ctx, input.slug, postId))
    return {
      ok: false,
      error: '입력값을 확인해 주세요.',
      fieldErrors: { slug: '이미 사용 중인 슬러그입니다. 다른 값을 입력해 주세요.' },
    }

  const now = new Date().toISOString()
  const draftRow = {
    slug: input.slug,
    title: input.title,
    excerpt: input.excerpt,
    content: input.content,
    thumbnail_url: input.thumbnailUrl,
    category: input.category,
    tags: input.tags,
    related_post_ids: input.relatedPostIds.filter((id) => id !== postId),
    updated_at: now,
  }

  if (!postId) {
    const { data, error } = await ctx.supabase
      .from('posts')
      .insert({
        slug: input.slug,
        title: input.title,
        category: input.category,
        author: ctx.displayName,
        status: 'draft',
      })
      .select('id')
      .single()
    if (error || !data) return { ok: false, error: '포스팅을 만들지 못했습니다. 다시 시도해 주세요.' }
    const { error: draftError } = await ctx.supabase
      .from('post_drafts')
      .insert({ post_id: data.id, author: ctx.displayName, ...draftRow })
    if (draftError) return { ok: false, error: '임시 저장에 실패했습니다.' }
    return { ok: true, data: { id: data.id as string, updatedAt: now } }
  }

  const { data: existing } = await ctx.supabase
    .from('posts')
    .select('id, status, published_at, author')
    .eq('id', postId)
    .maybeSingle()
  if (!existing) return { ok: false, error: '포스팅을 찾을 수 없습니다.' }

  const { error } = await ctx.supabase
    .from('post_drafts')
    .upsert({ post_id: postId, author: (existing.author as string) || ctx.displayName, ...draftRow })
  if (error) return { ok: false, error: '임시 저장에 실패했습니다.' }

  // A never-published post reserves its slug on the posts row too.
  if (existing.status !== 'published' && !existing.published_at) {
    await ctx.supabase.from('posts').update({ slug: input.slug, title: input.title }).eq('id', postId)
  }
  return { ok: true, data: { id: postId, updatedAt: now } }
}

export async function saveDraft(
  postId: string | null,
  raw: unknown,
): Promise<ActionResult<{ id: string; updatedAt: string }>> {
  const ctx = await getAdminContext()
  if (!ctx) return { ok: false, error: NOT_ADMIN }
  const id = postId && UUID.test(postId) ? postId : null
  const result = await persistDraft(ctx, id, sanitizeDraftInput(raw), false)
  if (result.ok) revalidatePath('/admin/posts')
  return result
}

export async function publishPost(
  postId: string | null,
  raw: unknown,
): Promise<ActionResult<{ id: string; slug: string }>> {
  const ctx = await getAdminContext()
  if (!ctx) return { ok: false, error: NOT_ADMIN }
  const id = postId && UUID.test(postId) ? postId : null
  const input = sanitizeDraftInput(raw)

  const saved = await persistDraft(ctx, id, input, true)
  if (!saved.ok) return saved

  const { data: current } = await ctx.supabase
    .from('posts')
    .select('slug, status, published_at')
    .eq('id', saved.data.id)
    .single()
  if (!current) return { ok: false, error: '포스팅을 찾을 수 없습니다.' }

  const wasPublic = Boolean(current.published_at)
  const oldSlug = current.slug as string
  const now = new Date().toISOString()

  await ctx.supabase.from('slug_redirects').delete().eq('old_slug', input.slug)
  if (wasPublic && oldSlug !== input.slug) {
    await ctx.supabase
      .from('slug_redirects')
      .upsert({ old_slug: oldSlug, post_id: saved.data.id })
  }

  const { error } = await ctx.supabase
    .from('posts')
    .update({
      slug: input.slug,
      title: input.title,
      excerpt: input.excerpt || excerptFromMarkdown(input.content),
      content: input.content,
      thumbnail_url: input.thumbnailUrl,
      category: input.category,
      tags: input.tags,
      related_post_ids: input.relatedPostIds.filter((r) => r !== saved.data.id),
      status: 'published',
      published_at: current.published_at ?? now,
      updated_at: now,
    })
    .eq('id', saved.data.id)
  if (error) return { ok: false, error: '발행에 실패했습니다. 다시 시도해 주세요.' }

  await ctx.supabase.from('post_drafts').update({ updated_at: now }).eq('post_id', saved.data.id)
  revalidatePublic(oldSlug, input.slug)
  return { ok: true, data: { id: saved.data.id, slug: input.slug }, message: '발행되었습니다.' }
}

export async function unpublishPost(postId: string): Promise<ActionResult> {
  const ctx = await getAdminContext()
  if (!ctx) return { ok: false, error: NOT_ADMIN }
  if (!UUID.test(postId)) return { ok: false, error: '잘못된 요청입니다.' }
  const { data, error } = await ctx.supabase
    .from('posts')
    .update({ status: 'draft' })
    .eq('id', postId)
    .select('slug')
    .maybeSingle()
  if (error || !data) return { ok: false, error: '비공개 전환에 실패했습니다.' }
  revalidatePublic(data.slug as string)
  return { ok: true, data: undefined, message: '비공개로 전환되었습니다.' }
}

export async function deletePost(postId: string): Promise<ActionResult> {
  const ctx = await getAdminContext()
  if (!ctx) return { ok: false, error: NOT_ADMIN }
  if (!UUID.test(postId)) return { ok: false, error: '잘못된 요청입니다.' }
  const { data, error } = await ctx.supabase
    .from('posts')
    .delete()
    .eq('id', postId)
    .select('slug')
    .maybeSingle()
  if (error || !data) return { ok: false, error: '삭제에 실패했습니다.' }
  revalidatePublic(data.slug as string)
  return { ok: true, data: undefined, message: '삭제되었습니다.' }
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/admin/login')
}
