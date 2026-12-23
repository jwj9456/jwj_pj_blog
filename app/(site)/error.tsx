'use client'

export default function SiteError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 px-5 py-24">
      <p className="label-mono text-primary">ERROR / INTERRUPTED</p>
      <h1 className="text-3xl font-bold">콘텐츠를 불러오지 못했습니다</h1>
      <p className="text-muted-foreground">잠시 후 다시 시도해 주세요.</p>
      <button
        type="button"
        onClick={reset}
        className="w-fit border border-border px-5 py-3 font-mono text-xs tracking-[0.15em] hover:border-primary hover:text-primary"
      >
        다시 시도
      </button>
    </div>
  )
}
