export function withBasePath(url: string): string {
  return url.startsWith('/') && !url.startsWith('//')
    ? `${process.env.NEXT_PUBLIC_BLOG_BASE_PATH ?? ''}${url}`
    : url
}
