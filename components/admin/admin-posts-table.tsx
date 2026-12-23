'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState, useTransition } from 'react'
import { toast } from 'sonner'
import { deletePost, unpublishPost } from '@/app/admin/actions'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Input } from '@/components/ui/input'
import type { AdminPostRow } from '@/lib/posts/types'
import { formatDate } from '@/lib/posts/utils'
import { cn } from '@/lib/utils'

type Pending = { kind: 'delete' | 'unpublish'; post: AdminPostRow } | null
type StatusFilter = 'all' | 'published' | 'draft'

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'published', label: '발행' },
  { value: 'draft', label: '임시' },
]

export function AdminPostsTable({ posts }: { posts: AdminPostRow[] }) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [pending, setPending] = useState<Pending>(null)
  const [isPending, startTransition] = useTransition()

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return posts.filter(
      (p) =>
        (status === 'all' || p.status === status) &&
        (!q || p.title.toLowerCase().includes(q) || p.slug.includes(q) || p.category.toLowerCase().includes(q)),
    )
  }, [posts, query, status])

  function confirm() {
    if (!pending) return
    const { kind, post } = pending
    startTransition(async () => {
      const result = kind === 'delete' ? await deletePost(post.id) : await unpublishPost(post.id)
      if (result.ok) {
        toast.success(result.message)
        setPending(null)
        router.refresh()
      } else toast.error(result.error)
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="상태 필터" className="flex border border-border">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={status === f.value}
              onClick={() => setStatus(f.value)}
              className={cn(
                'px-4 py-2 font-mono text-xs tracking-[0.1em] transition-colors',
                status === f.value ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <Input
          type="search"
          aria-label="제목, 슬러그, 카테고리 검색"
          placeholder="제목·슬러그·카테고리 검색"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-10 rounded-none sm:max-w-xs"
        />
      </div>

      {rows.length === 0 ? (
        <div className="border border-dashed border-border px-6 py-16 text-center text-muted-foreground">
          {posts.length === 0 ? (
            <>
              아직 포스팅이 없습니다.{' '}
              <Link href="/admin/posts/new" className="text-primary underline-offset-4 hover:underline">
                첫 포스팅 작성하기
              </Link>
            </>
          ) : (
            '조건에 맞는 포스팅이 없습니다.'
          )}
        </div>
      ) : (
        <ul className="flex flex-col border-t border-border">
          {rows.map((p) => (
            <li
              key={p.id}
              className="flex flex-col gap-3 border-b border-border py-5 md:flex-row md:items-center md:justify-between md:gap-6"
            >
              <div className="flex min-w-0 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      'border px-2 py-0.5 font-mono text-[11px] tracking-[0.1em]',
                      p.status === 'published' ? 'border-primary text-primary' : 'border-border text-muted-foreground',
                    )}
                  >
                    {p.status === 'published' ? '발행' : '임시'}
                  </span>
                  {p.hasUnpublishedChanges && (
                    <span className="font-mono text-[11px] tracking-[0.1em] text-muted-foreground">
                      · 미발행 수정 있음
                    </span>
                  )}
                  {p.category && <span className="font-mono text-[11px] text-muted-foreground">· {p.category}</span>}
                </div>
                <Link
                  href={`/admin/posts/${p.id}/edit`}
                  className="truncate text-lg font-medium hover:text-primary"
                >
                  {p.title || '제목 없음'}
                </Link>
                <p className="truncate font-mono text-xs text-muted-foreground">
                  /posts/{p.slug} · 작성 {formatDate(p.createdAt)} · 수정 {formatDate(p.updatedAt)}
                  {p.publishedAt && ` · 발행 ${formatDate(p.publishedAt)}`}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-1 font-mono text-xs">
                <Link href={`/admin/posts/${p.id}/edit`} className="px-3 py-2 hover:text-primary">
                  수정
                </Link>
                <Link href={`/admin/posts/${p.id}/preview`} target="_blank" className="px-3 py-2 hover:text-primary">
                  미리보기
                </Link>
                {p.status === 'published' && (
                  <>
                    <Link href={`/posts/${p.slug}`} target="_blank" className="px-3 py-2 hover:text-primary">
                      보기
                    </Link>
                    <button
                      type="button"
                      onClick={() => setPending({ kind: 'unpublish', post: p })}
                      className="px-3 py-2 hover:text-primary"
                    >
                      비공개
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setPending({ kind: 'delete', post: p })}
                  className="px-3 py-2 text-destructive hover:underline"
                >
                  삭제
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog open={pending !== null} onOpenChange={(open) => !open && !isPending && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pending?.kind === 'delete' ? '포스팅을 삭제할까요?' : '비공개로 전환할까요?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pending?.kind === 'delete'
                ? `"${pending.post.title || '제목 없음'}" 포스팅과 임시 저장본이 영구 삭제됩니다. 되돌릴 수 없습니다.`
                : `"${pending?.post.title}" 포스팅이 공개 목록과 상세 페이지에서 사라집니다. 언제든 다시 발행할 수 있습니다.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirm}
              disabled={isPending}
              variant={pending?.kind === 'delete' ? 'destructive' : 'default'}
            >
              {isPending ? '처리 중…' : pending?.kind === 'delete' ? '삭제' : '비공개 전환'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
