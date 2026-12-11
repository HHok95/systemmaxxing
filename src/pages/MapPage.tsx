import { Link } from 'react-router'
import { moduleLessons, modulesForPath, paths, referenceLessons, stages } from '../lib/curriculum.ts'
import { useProgress } from '../lib/progress.tsx'
import { questionsFor } from '../data/quizzes.ts'
import type { PathId } from '../lib/types.ts'

export function MapPage() {
  const { data, setPath, isComplete, quizOf } = useProgress()
  const visible = new Set(modulesForPath(data.pathId).map((mod) => mod.id))
  const path = paths.find((item) => item.id === data.pathId) ?? paths[0]
  return (
    <div className="page">
      <p className="kicker">Curriculum map</p>
      <h1 className="serif" style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', marginTop: 0 }}>Five stages, twenty modules.</h1>
      <p className="lede">The guide’s lifecycle: foundations, build, operate, govern, apply. Filter to a path when you want a shorter route.</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
        {paths.map((item) => (
          <button key={item.id} type="button" className={`chip ${data.pathId === item.id ? 'on' : ''}`} onClick={() => setPath(item.id as PathId)}>
            {item.title}
          </button>
        ))}
      </div>
      <p style={{ color: 'var(--muted)' }}>{path.blurb}</p>
      {stages.map((stage) => {
        const items = modulesForPath('full').filter((mod) => mod.stage === stage.id && visible.has(mod.id))
        if (!items.length) return null
        return (
          <section key={stage.id} style={{ marginTop: '1.2rem' }}>
            <p className="kicker">{stage.label} · {stage.kicker}</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
              {items.map((mod) => {
                const lessons = moduleLessons(mod.id)
                const done = lessons.filter((lesson) => isComplete(lesson.id)).length
                const quiz = quizOf(mod.id)
                return (
                  <Link key={mod.id} to={`/learn/${mod.id}`} className={`card module-card stage-${stage.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                    <h3 className="serif">{mod.title}</h3>
                    <p style={{ color: 'var(--muted)', margin: 0, flex: 1 }}>{mod.blurb}</p>
                    <div className="bar"><span style={{ width: `${lessons.length ? (done / lessons.length) * 100 : 0}%` }} /></div>
                    <small>{done}/{lessons.length} lessons · quiz {quiz ? `${quiz.best}% best` : `${questionsFor(mod.id).length} questions`}</small>
                  </Link>
                )
              })}
            </div>
          </section>
        )
      })}
      <section style={{ marginTop: '1.6rem' }}>
        <p className="kicker">Library</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {referenceLessons.map((lesson) => (
            <Link key={lesson.id} className="chip" to={`/reference/${lesson.slug}`}>{lesson.title}</Link>
          ))}
        </div>
      </section>
    </div>
  )
}
