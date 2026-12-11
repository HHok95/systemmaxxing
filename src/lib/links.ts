import { getModule, lessonByFile, lessonRoute, SOURCE } from './curriculum.ts'

const BLOB = `${SOURCE.repo}/blob/${SOURCE.commit}/`
const RAW = `${SOURCE.repo.replace('https://github.com', 'https://raw.githubusercontent.com')}/${SOURCE.commit}/`

export type ResolvedHref =
  | { type: 'hash'; id: string }
  | { type: 'route'; to: string }
  | { type: 'external'; href: string }

export function resolveHref(fromFile: string, href: string): ResolvedHref {
  if (!href) return { type: 'external', href: '#' }
  if (href.startsWith('#')) return { type: 'hash', id: safeDecode(href.slice(1)) }
  if (/^(https?:|mailto:|tel:)/.test(href)) return { type: 'external', href }

  const hashAt = href.indexOf('#')
  const pathPart = hashAt >= 0 ? href.slice(0, hashAt) : href
  const hash = hashAt >= 0 ? href.slice(hashAt) : ''
  if (!pathPart) return { type: 'hash', id: safeDecode(hash.slice(1)) }

  let decoded = pathPart
  try {
    decoded = decodeURIComponent(pathPart)
  } catch {
    decoded = pathPart
  }
  const url = new URL(decoded, `https://curriculum.local/${fromFile}`)
  const pathname = safeDecode(url.pathname.replace(/^\//, ''))
  if (pathname.endsWith('/')) {
    const folder = pathname.replace(/\/$/, '')
    const moduleId = folder.split('/').pop() ?? ''
    if (getModule(moduleId)) return { type: 'route', to: `/learn/${moduleId}${hash}` }
    return { type: 'external', href: `${SOURCE.repo}/tree/${SOURCE.commit}/${folder}${hash}` }
  }
  if (/\.(png|jpe?g|gif|svg|webp|pdf)$/i.test(pathname)) {
    return { type: 'external', href: `${RAW}${pathname}${hash}` }
  }
  const file = pathname.endsWith('.md') ? pathname : `${pathname}.md`
  const lesson = lessonByFile(file)
  if (!lesson) return { type: 'external', href: `${BLOB}${pathname}${hash}` }
  return { type: 'route', to: `${lessonRoute(lesson)}${hash}` }
}

function safeDecode(value: string) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}
