import { Link, useParams, useSearchParams } from 'react-router'
import { QuizRunner } from '../components/QuizRunner.tsx'
import { questionsFor } from '../data/quizzes.ts'
import { getModule } from '../lib/curriculum.ts'
import { useProgress } from '../lib/progress.tsx'

export function QuizPage() {
  const { moduleId = '' } = useParams()
  const [params] = useSearchParams()
  const missedOnly = params.get('missed') === '1'
  const mod = getModule(moduleId)
  const { quizOf, recordQuiz } = useProgress()
  const all = questionsFor(moduleId)
  const record = quizOf(moduleId)
  const questions = missedOnly ? all.filter((question) => record?.missed.includes(question.id)) : all

  if (!mod) return <div className="page"><h1>No quiz here</h1><Link to="/map">Map</Link></div>

  return (
    <div className="page page-narrow">
      <p className="kicker">{mod.title}</p>
      {record ? <p>Best {record.best}% · last {record.last}% · {record.attempts} full attempts{record.missed.length ? ` · ${record.missed.length} to retry` : ''}</p> : <p>Six questions. Immediate feedback. Score stays on this device.</p>}
      {missedOnly && questions.length === 0 ? (
        <p>No missed questions on this module. <Link to={`/learn/${moduleId}/quiz`}>Take the full quiz</Link>.</p>
      ) : (
        <QuizRunner
          key={`${moduleId}-${missedOnly}-${questions.map((question) => question.id).join(',')}`}
          title={missedOnly ? 'Retry missed' : 'End of module'}
          questions={questions}
          backTo={`/learn/${moduleId}`}
          backLabel="Back to the module"
          onComplete={({ score, missed }) => recordQuiz(moduleId, score, missed, missedOnly ? 'retry' : 'full')}
        />
      )}
      {!missedOnly && record && record.missed.length > 0 ? (
        <p><Link to={`/learn/${moduleId}/quiz?missed=1`}>Retry missed questions</Link></p>
      ) : null}
    </div>
  )
}
