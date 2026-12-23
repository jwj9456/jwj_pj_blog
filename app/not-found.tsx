import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-svh max-w-3xl flex-col justify-center gap-6 px-5">
      <p className="label-mono text-primary">404 / SIGNAL LOST</p>
      <h1 className="text-4xl font-bold tracking-tight md:text-6xl">페이지를 찾을 수 없습니다</h1>
      <p className="leading-relaxed text-muted-foreground">
        삭제되었거나 비공개로 전환된 포스팅일 수 있습니다. 주소를 다시 확인해 주세요.
      </p>
      <div className="flex gap-3">
        <Link href="/" className="border border-border px-5 py-3 font-mono text-xs tracking-[0.15em] hover:border-primary hover:text-primary">
          홈으로
        </Link>
        <Link href="/posts" className="border border-border px-5 py-3 font-mono text-xs tracking-[0.15em] hover:border-primary hover:text-primary">
          전체 포스팅
        </Link>
      </div>
    </main>
  )
}
