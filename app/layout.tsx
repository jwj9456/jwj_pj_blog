import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Mono, IBM_Plex_Sans_KR } from 'next/font/google'
import { Toaster } from '@/components/ui/sonner'
import { SITE_NAME, SITE_DESCRIPTION } from '@/lib/site'
import { withBasePath } from '@/lib/assets'
import './globals.css'

const pagesSiteUrl = process.env.PAGES_SITE_URL

const plexKr = IBM_Plex_Sans_KR({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-plex-kr',
  display: 'swap',
})

const plexMono = IBM_Plex_Mono({
  weight: ['400', '500'],
  subsets: ['latin'],
  variable: '--font-plex-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: pagesSiteUrl ? new URL('/', pagesSiteUrl) : undefined,
  title: {
    default: `${SITE_NAME} — 인터페이스 설계 노트`,
    template: `%s — ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  generator: 'v0.app',
  icons: {
    icon: [
      { url: withBasePath('/icon-light-32x32.png'), media: '(prefers-color-scheme: light)' },
      { url: withBasePath('/icon-dark-32x32.png'), media: '(prefers-color-scheme: dark)' },
      { url: withBasePath('/icon.svg'), type: 'image/svg+xml' },
    ],
    apple: withBasePath('/apple-icon.png'),
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0a0a0a',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" className={`${plexKr.variable} ${plexMono.variable} bg-background`}>
      <body className="min-h-svh antialiased">
        {children}
        <Toaster position="bottom-right" />
        {process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_BLOG_PAGES !== '1' && <Analytics />}
      </body>
    </html>
  )
}
