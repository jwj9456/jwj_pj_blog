import Link from 'next/link'
import { Plus } from 'lucide-react'
import { AdminPostsTable } from '@/components/admin/admin-posts-table'
import { listAdminPosts, requireAdmin } from '@/lib/posts/admin'

export default async function AdminPostsPage() {
  const ctx = await requireAdmin()
  const posts = await listAdminPosts(ctx)
  const published = posts.filter((p) => p.status === 'published').length

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 md:px-8 md:py-14">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="flex flex-col gap-3">
          <p className="label-mono text-primary">ADMIN / POSTS</p>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">포스팅 관리</h1>
          <p className="font-mono text-xs tracking-[0.1em] text-muted-foreground">
            전체 {posts.length} · 발행 {published} · 임시 {posts.length - published}
          </p>
        </div>
        <Link
          href="/admin/posts/new"
          className="flex h-11 items-center justify-center gap-2 bg-primary px-5 font-mono text-xs tracking-[0.15em] text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="size-4" aria-hidden />새 포스팅
        </Link>
      </div>
      <AdminPostsTable posts={posts} />
    </div>
  )
}
