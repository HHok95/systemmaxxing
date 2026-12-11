import { Link } from 'react-router'
import { catalog, getLesson, lessonRoute, moduleLessonCount, moduleLessons, modulesForPath, paths, stages } from '../lib/curriculum.ts'
import { useProgress } from '../lib/progress.tsx'
import type { PathId } from '../lib/types.ts'
import { RagLab } from '../components/labs.tsx'

export function HomePage() {
  const { data, mastery, lessonMastery, quizMastery, xp, streak, setPath } = useProgress()
  const continueLesson = (data.lastLessonId && getLesson(data.lastLessonId)) || moduleLessons('01-foundations')[0]
  return (
    <div className="page">
      <section className="home-hero">
        <div>
          <p className="kicker">Interactive curriculum · November 2026</p>
          <h1 className="hero-title">Learn the system, not the slideshow.</h1>
          <p className="lede">
            Twenty modules from Om Bharatiya’s AI System Design Guide, rebuilt as visual lessons, playable diagrams, and end-of-module quizzes. Progress stays in this browser.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {continueLesson ? <Link className="btn btn-primary" to={lessonRoute(continueLesson)}>Continue · {continueLesson.title}</Link> : null}
            <Link className="btn" to="/map">Curriculum map</Link>
            <Link className="btn" to="/arena">Quiz arena</Link>
          </div>
          <p style={{ color: 'var(--muted)' }}>{moduleLessonCount} lessons · {catalog.glossary.length} glossary terms · local streak and XP</p>
        </div>
        <aside className="card" style={{ padding: '1.1rem' }}>
          <p className="kicker">Your desk</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Ring value={mastery} />
            <div>
              <div className="serif" style={{ fontSize: '2rem', lineHeight: 1 }}>{mastery}%</div>
              <div style={{ color: 'var(--muted)' }}>mastery · {lessonMastery}% lessons · {quizMastery}% quizzes</div>
            </div>
          </div>
          <p style={{ marginBottom: 0 }}><strong>{streak || 0}</strong> day streak · <strong>{xp}</strong> XP. A finished lesson is 15 XP. A perfect module quiz adds 35.</p>
        </aside>
      </section>

      <section style={{ marginTop: '1.6rem' }}>
        <h2 className="serif">Pick a path</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          {paths.map((path) => (
            <button
              key={path.id}
              type="button"
              className="card"
              style={{ textAlign: 'left', padding: '0.9rem 1rem', cursor: 'pointer', color: 'inherit', font: 'inherit', borderColor: data.pathId === path.id ? 'var(--ink)' : undefined }}
              onClick={() => setPath(path.id as PathId)}
            >
              <strong>{path.title}</strong>
              <p style={{ color: 'var(--muted)', marginBottom: 0 }}>{path.blurb}</p>
            </button>
          ))}
        </div>
      </section>

      <section style={{ marginTop: '1.4rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <h2 className="serif">Where that path sits</h2>
          <Link to="/map">Open the map</Link>
        </div>
        {stages.map((stage) => {
          const items = modulesForPath(data.pathId).filter((mod) => mod.stage === stage.id)
          if (!items.length) return null
          return (
            <div key={stage.id} style={{ marginBottom: 14 }}>
              <p className="kicker">{stage.label}</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {items.map((mod) => (
                  <Link key={mod.id} className={`chip stage-${stage.id}`} to={`/learn/${mod.id}`}>{mod.title}</Link>
                ))}
              </div>
            </div>
          )
        })}
      </section>

      <section style={{ marginTop: '1rem' }}>
        <RagLab />
      </section>

      <section style={{ marginTop: '1.2rem', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Link className="btn" to="/glossary">Glossary</Link>
        <Link className="btn" to="/reference/patterns">Patterns</Link>
        <Link className="btn" to="/learn/16-case-studies">Case studies</Link>
        <Link className="btn" to="/reference/evals-phoenix">Evals deep dive</Link>
        <Link className="btn" to="/reference/research-radar">Research radar</Link>
      </section>
    </div>
  )
}

function Ring({ value }: { value: number }) {
  const radius = 36
  const circ = 2 * Math.PI * radius
  return (
    <svg className="ring" width="92" height="92" viewBox="0 0 88 88" aria-hidden>
      <circle className="ring-track" cx="44" cy="44" r={radius} />
      <circle className="ring-value" cx="44" cy="44" r={radius} strokeDasharray={circ} strokeDashoffset={circ * (1 - value / 100)} />
    </svg>
  )
}
