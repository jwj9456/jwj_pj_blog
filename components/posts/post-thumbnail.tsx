'use client'

import { useState } from 'react'
import { withBasePath } from '@/lib/assets'
import { cn } from '@/lib/utils'

export function PostThumbnail({
  src,
  alt,
  category,
  className,
  priority = false,
}: {
  src: string | null
  alt: string
  category?: string
  className?: string
  priority?: boolean
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = src && failedSrc !== src

  return (
    <div className={cn('relative aspect-video overflow-hidden border-b border-border bg-card', className)}>
      {showImage ? (
        // External thumbnails can come from any host, so a plain img avoids remotePatterns config.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={withBasePath(src)}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailedSrc(src)}
          className="size-full object-cover opacity-90 transition-[opacity,transform] duration-500 group-hover:scale-[1.02] group-hover:opacity-100"
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex size-full items-end p-5"
          style={{
            backgroundImage:
              'linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        >
          <span className="label-mono bg-background px-2 py-1 text-muted-foreground">
            {category || 'INTERFACE/LOG'}
          </span>
        </div>
      )}
    </div>
  )
}
