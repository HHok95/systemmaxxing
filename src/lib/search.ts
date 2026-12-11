import { catalog } from './curriculum.ts'
import type { GlossaryEntry, LessonMeta } from './types.ts'

export type SearchHit =
  | { type: 'lesson'; lesson: LessonMeta; label: string; detail: string }
  | { type: 'term'; term: GlossaryEntry }

export function searchAll(query: string, limit = 12): SearchHit[] {
  const q = query.trim().toLowerCase()
  if (q.length < 2) return []
  const tokens = q.split(/\s+/).filter(Boolean)
  const hits: { score: number; hit: SearchHit }[] = []

  for (const lesson of catalog.lessons) {
    const title = lesson.title.toLowerCase()
    const headings = lesson.headings.map((heading) => heading.text.toLowerCase())
    const blob = `${title}\n${lesson.summary.toLowerCase()}\n${headings.join('\n')}\n${lesson.search.toLowerCase()}`
    let score = 0
    if (title === q) score = 100
    else if (title.startsWith(q)) score = 82
    else if (title.includes(q)) score = 64
    else if (headings.some((heading) => heading.includes(q))) score = 46
    else if (lesson.summary.toLowerCase().includes(q)) score = 34
    else if (blob.includes(q)) score = 22
    else if (tokens.length > 1 && tokens.every((token) => blob.includes(token))) score = 18
    if (score > 0) {
      const heading = lesson.headings.find((item) => item.text.toLowerCase().includes(q))
      hits.push({
        score,
        hit: {
          type: 'lesson',
          lesson,
          label: lesson.title,
          detail: heading ? heading.text : lesson.summary,
        },
      })
    }
  }

  for (const term of catalog.glossary) {
    const name = `${term.term} ${term.alias}`.toLowerCase()
    const def = term.definition.toLowerCase()
    let score = 0
    if (term.alias.toLowerCase() === q) score = 96
    else if (name.startsWith(q) || name.includes(q)) score = 70
    else if (def.includes(q)) score = 24
    if (score > 0) hits.push({ score, hit: { type: 'term', term } })
  }

  return hits
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.hit)
}

export function termsInLesson(text: string, limit = 8): GlossaryEntry[] {
  const lower = text.toLowerCase()
  const ranked = [...catalog.glossary].sort((a, b) => b.alias.length - a.alias.length)
  const found: GlossaryEntry[] = []
  for (const term of ranked) {
    if (term.alias.length < 3) continue
    const needle = term.alias.toLowerCase()
    let from = 0
    let matched = false
    while (from < lower.length) {
      const idx = lower.indexOf(needle, from)
      if (idx < 0) break
      const before = idx === 0 ? ' ' : lower[idx - 1]
      const after = lower[idx + needle.length] ?? ' '
      if (!/[a-z0-9]/i.test(before) && !/[a-z0-9]/i.test(after)) {
        matched = true
        break
      }
      from = idx + needle.length
    }
    if (matched) found.push(term)
    if (found.length >= limit) break
  }
  return found
}
