import { cn } from '@/lib/utils'

export function SectionHeading({
  index,
  label,
  title,
  description,
  as: Tag = 'h2',
  className,
}: {
  index: string
  label: string
  title: string
  description?: string
  as?: 'h1' | 'h2'
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-5 md:flex-row md:items-end md:justify-between', className)}>
      <div className="flex flex-col gap-4">
        <p className="label-mono text-primary">
          {index} / {label}
        </p>
        <Tag className="text-4xl font-medium tracking-tight text-balance md:text-6xl">{title}</Tag>
      </div>
      {description && (
        <p className="max-w-sm font-mono text-sm leading-relaxed text-muted-foreground md:text-right">
          {description}
        </p>
      )}
    </div>
  )
}
