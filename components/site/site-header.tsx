import Link from 'next/link'
import { Search } from 'lucide-react'

const NAV = [
  { href: '/', label: '홈' },
  { href: '/posts', label: '전체 포스팅' },
]

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
        <Link href="/" className="font-mono text-sm font-medium tracking-[0.2em] text-foreground">
          INTERFACE<span className="text-primary">/</span>LOG
        </Link>
        <nav aria-label="주요 메뉴" className="flex items-center gap-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/posts#search"
            className="flex size-9 items-center justify-center text-muted-foreground transition-colors hover:text-primary"
          >
            <Search className="size-4" aria-hidden="true" />
            <span className="sr-only">검색</span>
          </Link>
        </nav>
      </div>
    </header>
  )
}
