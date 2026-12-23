export default function Loading() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-12 px-5 py-14 md:px-8 md:py-20" aria-busy="true">
      <span className="sr-only">불러오는 중</span>
      <div className="h-24 w-2/3 animate-pulse bg-muted" />
      <div className="h-12 animate-pulse bg-muted" />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="aspect-[4/5] animate-pulse border border-border bg-card" />
        ))}
      </div>
    </div>
  )
}
