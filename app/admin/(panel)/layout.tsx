import type { Metadata } from 'next'
import Link from 'next/link'
import { ExternalLink, LogOut } from 'lucide-react'
import { requireAdmin } from '@/lib/posts/admin'
import { SITE_NAME } from '@/lib/site'
import { signOut } from '../actions'

export const metadata: Metadata = { title: '관리자', robots: { index: false } }
export const dynamic = 'force-dynamic'

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin()

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
          <div className="flex items-center gap-4">
            <Link href="/admin/posts" className="font-mono text-sm font-medium tracking-[0.2em]">
              {SITE_NAME}
            </Link>
            <span className="label-mono hidden text-primary sm:inline">ADMIN</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="hidden px-3 text-sm text-muted-foreground md:inline">{admin.displayName}</span>
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
            >
              <ExternalLink className="size-4" aria-hidden />
              <span className="hidden sm:inline">사이트 보기</span>
            </Link>
            <form action={signOut}>
              <button
                type="submit"
                className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
              >
                <LogOut className="size-4" aria-hidden />
                <span className="hidden sm:inline">로그아웃</span>
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  )
}
