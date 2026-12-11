import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { catalog, getLesson, lessonRoute, moduleLessonCount, moduleLessons, modules, modulesForPath, paths, stages } from '../lib/curriculum.ts'
import { useProgress } from '../lib/progress.tsx'
import type { PathId } from '../lib/types.ts'
import { RagLab } from '../components/labs.tsx'

export function HomePage() {
  const { data, mastery, lessonMastery, quizMastery, setPath, isComplete } = useProgress()
  const continueLesson = (data.lastLessonId && getLesson(data.lastLessonId)) || moduleLessons('01-foundations')[0]
  return (
    <div className="page">
      <p className="kicker">Interactive curriculum · November 2026</p>
      <section className="home-hero">
        <div>
          <h1 className="hero-title">Learn the system, not the slideshow.</h1>
          <p className="lede">
            Twenty modules from Om Bharatiya’s AI System Design Guide, rebuilt as visual lessons, playable diagrams, and end-of-module quizzes. Progress stays in this browser.
          </p>
          <div className="hero-actions">
            {continueLesson ? <Link className="btn btn-primary" to={lessonRoute(continueLesson)}>Continue · {continueLesson.title}</Link> : null}
            <Link className="quiet-link" to="/map">Browse the map →</Link>
          </div>
          <p className="meta-line">{moduleLessonCount} lessons · {catalog.glossary.length} glossary terms · local streak and XP</p>
        </div>
        <aside className="card desk">
          <div className="desk-top">
            <div
              className="ring-css"
              style={{
                background: `conic-gradient(var(--ember) ${mastery * 3.6}deg, color-mix(in oklab, var(--ink) 12%, transparent) 0)`,
              } as CSSProperties}
              aria-hidden
            />
            <div className="desk-metrics">
              <div><b className="nums">{mastery}%</b><span>mastery</span></div>
              <div><b className="nums">{lessonMastery}%</b><span>lessons</span></div>
              <div><b className="nums">{quizMastery}%</b><span>quizzes</span></div>
            </div>
          </div>
          <p className="desk-note">A finished lesson is 15 XP. A perfect module quiz adds 35.</p>
        </aside>
      </section>

      <section style={{ marginTop: 48 }}>
        <h2 className="serif">Pick a path</h2>
        <div className="path-grid">
          {paths.map((path) => {
            const selected = data.pathId === path.id
            const count = path.modules?.length ?? modules.length
            return (
              <button
                key={path.id}
                type="button"
                className={`path-card ${selected ? 'on' : ''}`}
                aria-pressed={selected}
                onClick={() => setPath(path.id as PathId)}
              >
                <span className="path-top">
                  <span className="path-dot" aria-hidden />
                  <span className="count-badge">{count} modules</span>
                </span>
                <strong>{path.title}</strong>
                <p>{path.blurb}</p>
              </button>
            )
          })}
        </div>
      </section>

      <section style={{ marginTop: 48 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: 16 }}>
          <h2 className="serif" style={{ margin: 0 }}>Where that path sits</h2>
          <Link className="map-link" to="/map">Open the map →</Link>
        </div>
        {stages.map((stage) => {
          const items = modulesForPath(data.pathId).filter((mod) => mod.stage === stage.id)
          if (!items.length) return null
          return (
            <div key={stage.id} style={{ marginBottom: 16 }}>
              <p className="kicker">{stage.label}</p>
              <div className="seq-row">
                {items.map((mod) => {
                  const lessons = moduleLessons(mod.id)
                  const done = lessons.filter((lesson) => isComplete(lesson.id)).length
                  const state = done === 0 ? '' : done === lessons.length ? 'done' : 'partial'
                  const number = String(modules.findIndex((item) => item.id === mod.id) + 1).padStart(2, '0')
                  return (
                    <Link key={mod.id} className={`seq-pill stage-${stage.id} ${state}`} to={`/learn/${mod.id}`}>
                      <span className="seq-num">{number}</span>
                      {mod.title}
                      <span className="seq-mark" aria-hidden />
                    </Link>
                  )
                })}
              </div>
            </div>
          )
        })}
      </section>

      <section style={{ marginTop: 32 }}>
        <RagLab />
      </section>

      <section style={{ marginTop: 24, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Link className="btn" to="/glossary">Glossary</Link>
        <Link className="btn" to="/reference/patterns">Patterns</Link>
        <Link className="btn" to="/learn/16-case-studies">Case studies</Link>
        <Link className="btn" to="/reference/evals-phoenix">Evals deep dive</Link>
        <Link className="btn" to="/reference/research-radar">Research radar</Link>
      </section>
    </div>
  )
}
