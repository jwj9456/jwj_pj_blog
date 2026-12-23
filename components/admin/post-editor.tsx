'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import { ArrowLeft, Eye, Save, Send } from 'lucide-react'
import { toast } from 'sonner'
import { checkSlugAvailability, publishPost, saveDraft } from '@/app/admin/actions'
import { Markdown } from '@/components/posts/markdown'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { DraftInput, FieldErrors, PostStatus, PostSummary } from '@/lib/posts/types'
import { LIMITS, excerptFromMarkdown, slugify } from '@/lib/posts/utils'
import { cn } from '@/lib/utils'

type Props = {
  postId: string | null
  initial: DraftInput
  status: PostStatus
  publishedSlug: string | null
  categories: string[]
  candidates: PostSummary[]
}

const labelCls = 'label-mono text-muted-foreground'
const inputCls = 'h-11 rounded-none'

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={`${id}-error`} className="text-sm text-destructive">
      {message}
    </p>
  )
}

export function PostEditor({ postId: initialId, initial, status, publishedSlug, categories, candidates }: Props) {
  const router = useRouter()
  const [postId, setPostId] = useState(initialId)
  const [form, setForm] = useState<DraftInput>(initial)
  const [tagsText, setTagsText] = useState(initial.tags.join(', '))
  const [slugTouched, setSlugTouched] = useState(Boolean(initialId))
  const [errors, setErrors] = useState<FieldErrors>({})
  const [slugTaken, setSlugTaken] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [tab, setTab] = useState<'write' | 'preview'>('write')
  const [isPending, startTransition] = useTransition()
  const savedOnce = useRef(Boolean(initialId))

  const payload = (): DraftInput => ({
    ...form,
    tags: tagsText.split(',').map((t) => t.trim()).filter(Boolean),
  })

  function update<K extends keyof DraftInput>(key: K, value: DraftInput[K]) {
    setForm((f) => {
      const next = { ...f, [key]: value }
      if (key === 'title' && !slugTouched) next.slug = slugify(String(value))
      return next
    })
    setErrors((e) => ({ ...e, [key]: undefined }))
    setDirty(true)
  }

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  useEffect(() => {
    const slug = form.slug
    if (!slug) return setSlugTaken(false)
    const t = setTimeout(async () => {
      const r = await checkSlugAvailability(slug, postId)
      if (r.ok) setSlugTaken(!r.data.available)
    }, 400)
    return () => clearTimeout(t)
  }, [form.slug, postId])

  function afterSave(id: string) {
    setDirty(false)
    if (!savedOnce.current || id !== postId) {
      savedOnce.current = true
      setPostId(id)
      window.history.replaceState(null, '', `/admin/posts/${id}/edit`)
    }
  }

  function handleSave(then?: (id: string) => void) {
    startTransition(async () => {
      const r = await saveDraft(postId, payload())
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {})
        toast.error(r.error)
        return
      }
      setErrors({})
      afterSave(r.data.id)
      toast.success('임시 저장되었습니다.')
      then?.(r.data.id)
    })
  }

  function handlePreview() {
    const win = window.open('about:blank', '_blank')
    handleSave((id) => {
      if (win) win.location.href = `/admin/posts/${id}/preview`
      else router.push(`/admin/posts/${id}/preview`)
    })
  }

  function handlePublish() {
    startTransition(async () => {
      const r = await publishPost(postId, payload())
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {})
        toast.error(r.error)
        return
      }
      setErrors({})
      setDirty(false)
      toast.success(r.message ?? '발행되었습니다.')
      router.push('/admin/posts')
      router.refresh()
    })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        if (!isPending) handleSave()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const toggleRelated = (id: string) => {
    const has = form.relatedPostIds.includes(id)
    if (!has && form.relatedPostIds.length >= LIMITS.related) {
      toast.error(`관련 포스팅은 최대 ${LIMITS.related}개까지 선택할 수 있습니다.`)
      return
    }
    update('relatedPostIds', has ? form.relatedPostIds.filter((r) => r !== id) : [...form.relatedPostIds, id])
  }

  const slugChanged = publishedSlug && form.slug && form.slug !== publishedSlug
  const relatedOptions = candidates.filter((c) => c.id !== postId)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        handlePublish()
      }}
      className="flex flex-col"
      noValidate
    >
      <div className="sticky top-14 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3 md:px-8">
          <div className="flex items-center gap-3">
            <Link href="/admin/posts" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-4" aria-hidden />
              목록
            </Link>
            <span className="font-mono text-xs text-muted-foreground" aria-live="polite">
              {status === 'published' ? '발행됨' : '임시'} · {dirty ? '저장되지 않은 변경' : '저장됨'}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleSave()}
              disabled={isPending}
              className="flex h-10 items-center gap-2 border border-border px-4 font-mono text-xs tracking-[0.1em] hover:border-foreground disabled:opacity-50"
            >
              <Save className="size-4" aria-hidden />
              임시 저장
            </button>
            <button
              type="button"
              onClick={handlePreview}
              disabled={isPending}
              className="flex h-10 items-center gap-2 border border-border px-4 font-mono text-xs tracking-[0.1em] hover:border-foreground disabled:opacity-50"
            >
              <Eye className="size-4" aria-hidden />
              미리보기
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex h-10 items-center gap-2 bg-primary px-4 font-mono text-xs tracking-[0.1em] text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              <Send className="size-4" aria-hidden />
              {status === 'published' ? '업데이트 발행' : '발행'}
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-10 md:px-8 lg:grid-cols-[1fr_320px]">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title" className={labelCls}>제목</Label>
            <Input
              id="title"
              value={form.title}
              maxLength={LIMITS.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="포스팅 제목"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'title-error' : undefined}
              className="h-14 rounded-none text-xl font-bold md:text-2xl"
            />
            <FieldError id="title" message={errors.title} />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className={labelCls} id="content-label">본문 (Markdown)</span>
              <div role="tablist" aria-labelledby="content-label" className="flex border border-border">
                {(['write', 'preview'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={tab === t}
                    onClick={() => setTab(t)}
                    className={cn(
                      'px-3 py-1.5 font-mono text-xs',
                      tab === t ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {t === 'write' ? '작성' : '미리보기'}
                  </button>
                ))}
              </div>
            </div>
            {tab === 'write' ? (
              <Textarea
                id="content"
                aria-labelledby="content-label"
                value={form.content}
                onChange={(e) => update('content', e.target.value)}
                placeholder={'## 소제목\n\n본문을 마크다운으로 작성하세요.'}
                aria-invalid={Boolean(errors.content)}
                aria-describedby={errors.content ? 'content-error' : undefined}
                className="min-h-[480px] rounded-none font-mono text-sm leading-relaxed"
              />
            ) : (
              <div className="min-h-[480px] border border-border p-6">
                {form.content.trim() ? (
                  <Markdown content={form.content} />
                ) : (
                  <p className="text-muted-foreground">미리 볼 내용이 없습니다.</p>
                )}
              </div>
            )}
            <div className="flex justify-between">
              <FieldError id="content" message={errors.content} />
              <span className="ml-auto font-mono text-xs text-muted-foreground">
                {form.content.length.toLocaleString()}자 · Ctrl/⌘+S 저장
              </span>
            </div>
          </div>
        </div>

        <aside className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <Label htmlFor="slug" className={labelCls}>URL 슬러그</Label>
            <Input
              id="slug"
              value={form.slug}
              maxLength={LIMITS.slug}
              onChange={(e) => {
                setSlugTouched(true)
                update('slug', e.target.value.toLowerCase().replace(/\s+/g, '-'))
              }}
              aria-invalid={Boolean(errors.slug || slugTaken)}
              aria-describedby="slug-hint"
              className={cn(inputCls, 'font-mono text-sm')}
            />
            <p id="slug-hint" className="break-all font-mono text-xs text-muted-foreground">
              /posts/{form.slug || '…'}
            </p>
            {slugTaken && !errors.slug && <p className="text-sm text-destructive">이미 사용 중인 슬러그입니다.</p>}
            {slugChanged && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                발행 시 기존 주소(/posts/{publishedSlug})는 새 주소로 자동 이동됩니다.
              </p>
            )}
            <FieldError id="slug" message={errors.slug} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="category" className={labelCls}>카테고리</Label>
            <Input
              id="category"
              list="category-options"
              value={form.category}
              maxLength={LIMITS.category}
              onChange={(e) => update('category', e.target.value)}
              placeholder="선택하거나 새로 입력"
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'category-error' : undefined}
              className={inputCls}
            />
            <datalist id="category-options">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            <FieldError id="category" message={errors.category} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="tags" className={labelCls}>태그</Label>
            <Input
              id="tags"
              value={tagsText}
              onChange={(e) => {
                setTagsText(e.target.value)
                setDirty(true)
              }}
              placeholder="쉼표로 구분 (최대 10개)"
              aria-describedby="tags-hint"
              className={inputCls}
            />
            <p id="tags-hint" className="text-xs text-muted-foreground">
              예: Next.js, 디자인 시스템, 타이포그래피
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="thumbnailUrl" className={labelCls}>썸네일 이미지 URL</Label>
            <Input
              id="thumbnailUrl"
              value={form.thumbnailUrl ?? ''}
              maxLength={LIMITS.url}
              onChange={(e) => update('thumbnailUrl', e.target.value || null)}
              placeholder="https://… 또는 /images/…"
              aria-invalid={Boolean(errors.thumbnailUrl)}
              aria-describedby={errors.thumbnailUrl ? 'thumbnailUrl-error' : undefined}
              className={cn(inputCls, 'font-mono text-sm')}
            />
            <FieldError id="thumbnailUrl" message={errors.thumbnailUrl} />
            <p className="text-xs text-muted-foreground">비워 두면 기본 썸네일이 표시됩니다.</p>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="excerpt" className={labelCls}>요약</Label>
            <Textarea
              id="excerpt"
              value={form.excerpt}
              maxLength={LIMITS.excerpt}
              onChange={(e) => update('excerpt', e.target.value)}
              placeholder={excerptFromMarkdown(form.content) || '비워 두면 본문 앞부분을 사용합니다.'}
              className="min-h-24 rounded-none text-sm"
            />
          </div>

          <fieldset className="flex flex-col gap-3">
            <legend className={cn(labelCls, 'mb-3')}>
              관련 포스팅 직접 선택 ({form.relatedPostIds.length}/{LIMITS.related})
            </legend>
            <p className="text-xs leading-relaxed text-muted-foreground">
              선택하지 않으면 같은 태그·카테고리 기준으로 자동 추천됩니다.
            </p>
            {relatedOptions.length === 0 ? (
              <p className="text-sm text-muted-foreground">선택할 수 있는 발행 포스팅이 없습니다.</p>
            ) : (
              <ul className="flex max-h-64 flex-col overflow-y-auto border border-border">
                {relatedOptions.map((c) => {
                  const checked = form.relatedPostIds.includes(c.id)
                  return (
                    <li key={c.id} className="border-b border-border last:border-b-0">
                      <label className="flex cursor-pointer items-start gap-3 px-3 py-2.5 text-sm hover:bg-secondary">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleRelated(c.id)}
                          className="mt-1 accent-primary"
                        />
                        <span className={cn('leading-snug', checked && 'text-primary')}>{c.title}</span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            )}
          </fieldset>
        </aside>
      </div>
    </form>
  )
}
