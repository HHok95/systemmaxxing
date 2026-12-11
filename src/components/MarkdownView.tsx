import { Children, isValidElement, memo, type ReactElement, type ReactNode } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import { Link } from 'react-router'
import rehypeRaw from 'rehype-raw'
import remarkGfm from 'remark-gfm'
import { resolveHref } from '../lib/links.ts'
import type { ParsedHeading } from '../lib/markdown.ts'
import { CodeBlock } from './CodeBlock.tsx'
import { Mermaid } from './Mermaid.tsx'

export const MarkdownView = memo(function MarkdownView({
  markdown,
  fromFile,
  headings,
  onHash,
}: {
  markdown: string
  fromFile: string
  headings: ParsedHeading[]
  onHash: (id: string) => void
}) {
  let cursor = 0
  const take = (depth: number) => {
    const next = headings[cursor]
    if (next?.depth === depth) {
      cursor += 1
      return next.id
    }
    return undefined
  }
  const components: Components = {
    h2: ({ children }) => <h2 id={take(2)}>{children}</h2>,
    h3: ({ children }) => <h3 id={take(3)}>{children}</h3>,
    h4: ({ children }) => <h4 id={take(4)}>{children}</h4>,
    h5: ({ children }) => <h5 id={take(5)}>{children}</h5>,
    h6: ({ children }) => <h6 id={take(6)}>{children}</h6>,
    a: ({ href, children }) => {
      if (!href) return <a>{children}</a>
      const resolved = resolveHref(fromFile, href)
      if (resolved.type === 'hash') {
        return (
          <a
            href={`#${resolved.id}`}
            onClick={(event) => {
              event.preventDefault()
              onHash(resolved.id)
            }}
          >
            {children}
          </a>
        )
      }
      if (resolved.type === 'route') return <Link to={resolved.to}>{children}</Link>
      return (
        <a href={resolved.href} target="_blank" rel="noreferrer">
          {children}
        </a>
      )
    },
    pre: ({ children }) => <PreBlock>{children}</PreBlock>,
    code: ({ className, children }) =>
      className ? <code className={className}>{children}</code> : <code className="inline-code">{children}</code>,
    table: ({ children }) => (
      <div className="table-wrap">
        <table>{children}</table>
      </div>
    ),
    img: ({ src, alt }) => {
      const resolved = src ? resolveHref(fromFile, src) : null
      const url = resolved && resolved.type === 'external' ? resolved.href : src
      return <img src={url} alt={alt ?? ''} />
    },
  }
  return (
    <div className="prose">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={components}>
        {markdown}
      </ReactMarkdown>
    </div>
  )
})

function PreBlock({ children }: { children?: ReactNode }) {
  const child = Children.toArray(children).find(isValidElement) as
    | ReactElement<{ className?: string; children?: ReactNode }>
    | undefined
  if (!child) return <pre>{children}</pre>
  const lang = /language-([\w-]+)/.exec(child.props.className ?? '')?.[1]
  const code = String(child.props.children ?? '').replace(/\n$/, '')
  if (lang === 'mermaid') return <Mermaid chart={code} />
  return <CodeBlock lang={lang} code={code} />
}
