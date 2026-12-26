import ReactMarkdown, { type Components, defaultUrlTransform } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { withBasePath } from '@/lib/assets'

const components: Components = {
  a: ({ href, children, node: _node, ...props }) => {
    const external = href?.startsWith('http')
    return (
      <a
        href={href}
        {...props}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer nofollow' } : {})}
      >
        {children}
      </a>
    )
  },
  // eslint-disable-next-line @next/next/no-img-element
  img: ({ src, alt, node: _node }) => <img src={typeof src === 'string' ? src : undefined} alt={alt ?? ''} loading="lazy" decoding="async" />,
}

/** Renders Markdown safely: raw HTML is not parsed and javascript: URLs are stripped. */
export function Markdown({ content }: { content: string }) {
  return (
    <div className="prose-interface">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components} urlTransform={(url) => withBasePath(defaultUrlTransform(url))}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
