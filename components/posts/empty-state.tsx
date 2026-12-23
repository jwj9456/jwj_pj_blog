import Link from 'next/link'

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: { href: string; label: string }
}) {
  return (
    <div className="flex flex-col items-start gap-4 border border-dashed border-border px-6 py-14 md:items-center md:text-center">
      <p className="label-mono text-primary">NO SIGNAL</p>
      <p className="text-xl font-medium">{title}</p>
      <p className="max-w-md leading-relaxed text-muted-foreground">{description}</p>
      {action && (
        <Link
          href={action.href}
          className="mt-2 border border-border px-4 py-2 font-mono text-xs tracking-[0.15em] hover:border-primary hover:text-primary"
        >
          {action.label}
        </Link>
      )}
    </div>
  )
}
