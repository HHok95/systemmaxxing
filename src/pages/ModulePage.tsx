import { Link, useParams } from 'react-router'
import { questionsFor } from '../data/quizzes.ts'
import { getModule, lessonRoute, moduleLessons, stages } from '../lib/curriculum.ts'
import { useProgress } from '../lib/progress.tsx'

export function ModulePage() {
  const { moduleId = '' } = useParams()
  const mod = getModule(moduleId)
  const lessons = moduleLessons(moduleId)
  const { isComplete, quizOf } = useProgress()
  if (!mod) return <div className="page"><h1>Module not found</h1><Link to="/map">Back to the map</Link></div>
  const stage = stages.find((item) => item.id === mod.stage)
  const quiz = quizOf(mod.id)
  const done = lessons.filter((lesson) => isComplete(lesson.id)).length
  return (
    <div className="page">
      <p className="kicker">{stage?.label}</p>
      <h1 className="serif" style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', marginTop: 0 }}>{mod.title}</h1>
      <p className="lede">{mod.blurb}</p>
      <p>{done} of {lessons.length} lessons complete{quiz ? ` · best quiz ${quiz.best}%` : ''}.</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {lessons[0] ? <Link className="btn btn-primary" to={lessonRoute(lessons.find((lesson) => !isComplete(lesson.id)) ?? lessons[0])}>Start here</Link> : null}
        <Link className="btn btn-ember" to={`/learn/${mod.id}/quiz`}>Quiz · {questionsFor(mod.id).length} questions</Link>
      </div>
      <ol style={{ listStyle: 'none', padding: 0, marginTop: '1.2rem' }}>
        {lessons.map((lesson, index) => (
          <li key={lesson.id} className="card" style={{ padding: '0.85rem 1rem', marginBottom: 8 }}>
            <Link to={lessonRoute(lesson)} style={{ color: 'inherit', textDecoration: 'none', display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span><strong>{index + 1}. {lesson.title}</strong><br /><span style={{ color: 'var(--muted)' }}>{lesson.summary.slice(0, 140)}</span></span>
              <span style={{ whiteSpace: 'nowrap', color: 'var(--muted)' }}>{isComplete(lesson.id) ? 'Done' : `${lesson.minutes} min`}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}
