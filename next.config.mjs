const pagesBuild = process.env.GITHUB_PAGES_BUILD === '1'
const basePath = pagesBuild ? process.env.PAGES_BASE_PATH ?? '' : ''

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_BLOG_BASE_PATH: basePath,
    NEXT_PUBLIC_BLOG_PAGES: pagesBuild ? '1' : '0',
  },
  ...(pagesBuild && {
    output: 'export',
    trailingSlash: true,
    basePath,
    pageExtensions: ['pages.tsx'],
  }),
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
