import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { questionsFor } from '../data/quizzes.ts'
import { getModule, lessonRoute, moduleRoute, neighbors, SOURCE } from '../lib/curriculum.ts'
import { parseLesson } from '../lib/markdown.ts'
import { useProgress } from '../lib/progress.tsx'
import { termsInLesson } from '../lib/search.ts'
import type { LessonMeta } from '../lib/types.ts'
import { AgentLab, ContextLab, IsolationLab, RagLab } from './labs.tsx'
import { MarkdownView } from './MarkdownView.tsx'

export function LessonArticle({
  lesson,
  markdown,
  openTerm,
}: {
  lesson: LessonMeta
  markdown: string
  openTerm: (id: string) => void
}) {
  const parsed = useMemo(() => parseLesson(markdown), [markdown])
  const { isComplete, toggleComplete, visitLesson } = useProgress()
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const pending = useRef<string | null>(null)
  const visitRef = useRef(visitLesson)
  visitRef.current = visitLesson
  const moduleInfo = getModule(lesson.moduleId)
  const adjacent = neighbors(lesson.id)
  const quizCount = questionsFor(lesson.moduleId).length
  const terms = useMemo(() => termsInLesson(`${parsed.title}\n${markdown}`), [parsed.title, markdown])

  useEffect(() => {
    visitRef.current(lesson.id)
    const initial: Record<string, boolean> = {}
    for (const section of parsed.sections) initial[section.id] = section.initiallyOpen
    const hash = decodeURIComponent(window.location.hash.replace(/^#/, ''))
    if (hash) {
      const section = parsed.sections.find((item) => item.id === hash || item.headings.some((heading) => heading.id === hash))
      if (section) initial[section.id] = true
      pending.current = hash
    }
    setOpen(initial)
  }, [lesson.id, parsed])

  useEffect(() => {
    if (!pending.current) return
    const id = pending.current
    const node = document.getElementById(id)
    if (node) {
      node.scrollIntoView({ block: 'start' })
      pending.current = null
    }
  })

  const jump = (id: string) => {
    const section = parsed.sections.find((item) => item.id === id || item.headings.some((heading) => heading.id === id))
    pending.current = id
    if (section) setOpen((current) => ({ ...current, [section.id]: true }))
    else document.getElementById(id)?.scrollIntoView({ block: 'start' })
  }

  return (
    <article className="page">
      <p className="kicker">
        {moduleInfo ? <Link to={moduleRoute(moduleInfo.id)}>{moduleInfo.title}</Link> : 'Library'}
        {' · '}
        {lesson.minutes} min read
        {parsed.sections.length ? ` · ${parsed.sections.length} sections` : ''}
      </p>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <h1 className="serif" style={{ fontSize: 'clamp(2rem, 4vw, 3.3rem)', margin: '0.2rem 0' }}>{parsed.title || lesson.title}</h1>
        <button type="button" className={`btn ${isComplete(lesson.id) ? 'btn-primary' : ''}`} onClick={() => toggleComplete(lesson.id)}>
          {isComplete(lesson.id) ? 'Completed' : 'Mark complete'}
        </button>
      </div>
      {lesson.summary ? <div className="tldr"><strong>In one breath. </strong>{lesson.summary}</div> : null}
      {parsed.takeaways.length ? (
        <div className="tldr" style={{ marginTop: 10 }}>
          <strong>Keep these</strong>
          <ul className="takeaways">{parsed.takeaways.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      ) : null}
      {terms.length ? (
        <p>
          {terms.map((term) => (
            <button key={term.id} type="button" className="chip" style={{ margin: '0 6px 6px 0' }} onClick={() => openTerm(term.id)}>
              {term.alias}
            </button>
          ))}
        </p>
      ) : null}
      <div style={{ margin: '1rem 0' }}>
        <Lab lessonId={lesson.id} />
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <button type="button" className="chip" onClick={() => setOpen(Object.fromEntries(parsed.sections.map((section) => [section.id, true])))}>Expand all</button>
        <button type="button" className="chip" onClick={() => setOpen(Object.fromEntries(parsed.sections.map((section) => [section.id, section.initiallyOpen])))}>Collapse deep dives</button>
        <a className="chip" href={`${SOURCE.repo}/blob/${SOURCE.commit}/${lesson.file}`}>Original chapter</a>
      </div>
      <div className="lesson-grid">
        <div>
          {parsed.intro ? (
            <MarkdownView markdown={parsed.intro} fromFile={lesson.file} headings={parsed.introHeadings} onHash={jump} />
          ) : null}
          {parsed.sections.map((section) => {
            const shown = open[section.id]
            return (
              <section key={section.id} className="section-card" id={section.id}>
                <button type="button" className="section-toggle" aria-expanded={shown} onClick={() => setOpen((current) => ({ ...current, [section.id]: !current[section.id] }))}>
                  <h2>{section.title}</h2>
                  {section.deep ? <span className="badge">Deep dive · {section.minutes} min</span> : <span style={{ color: 'var(--muted)' }}>{shown ? 'Hide' : 'Show'}</span>}
                </button>
                {shown ? (
                  <MarkdownView markdown={section.markdown} fromFile={lesson.file} headings={section.headings} onHash={jump} />
                ) : section.preview ? (
                  <p style={{ color: 'var(--muted)', padding: '0 1rem 0.9rem', margin: 0 }}>{section.preview}…</p>
                ) : null}
              </section>
            )
          })}
        </div>
        <aside className="toc">
          <p className="kicker">On this page</p>
          {parsed.sections.map((section) => (
            <button key={section.id} type="button" className="hit" onClick={() => jump(section.id)}>{section.title}</button>
          ))}
        </aside>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: '1.4rem', flexWrap: 'wrap' }}>
        {adjacent.prev ? <Link className="btn" to={lessonRoute(adjacent.prev)}>← {adjacent.prev.title}</Link> : <span />}
        {adjacent.next ? <Link className="btn btn-primary" to={lessonRoute(adjacent.next)}>{adjacent.next.title} →</Link> : quizCount ? <Link className="btn btn-ember" to={`/learn/${lesson.moduleId}/quiz`}>Take the quiz</Link> : null}
      </div>
      {quizCount ? (
        <p><Link to={`/learn/${lesson.moduleId}/quiz`}>Module quiz · {quizCount} questions</Link></p>
      ) : null}
    </article>
  )
}

function Lab({ lessonId }: { lessonId: string }) {
  if (lessonId === '06-retrieval-systems/01-rag-fundamentals') return <RagLab />
  if (lessonId === '07-agentic-systems/01-agent-fundamentals') return <AgentLab focus="loop" />
  if (lessonId === '07-agentic-systems/03-tool-use-and-mcp') return <AgentLab focus="mcp" />
  if (lessonId === '04-inference-optimization/02-kv-cache-and-context-caching') return <ContextLab />
  if (lessonId === '12-security-and-access/02-access-control' || lessonId === '16-case-studies/08-multi-tenant-saas') return <IsolationLab />
  return null
}
