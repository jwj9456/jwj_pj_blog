import Link from 'next/link'

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 md:flex-row md:items-center md:justify-between md:px-8">
        <p className="font-mono text-xs tracking-[0.2em] text-muted-foreground">
          INTERFACE<span className="text-primary">/</span>LOG — V.01
        </p>
        <nav aria-label="하단 메뉴" className="flex gap-6 font-mono text-xs tracking-[0.15em] text-muted-foreground">
          <Link href="/posts" className="hover:text-foreground">ARCHIVE</Link>
          {process.env.NEXT_PUBLIC_BLOG_PAGES !== '1' && (
            <Link href="/admin/posts" className="hover:text-foreground">ADMIN</Link>
          )}
        </nav>
      </div>
    </footer>
  )
}
