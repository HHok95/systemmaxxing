import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { getLesson, lessonRoute } from '../lib/curriculum.ts'
import { pluralize } from '../lib/plural.ts'
import type { Question } from '../lib/types.ts'

export function QuizRunner({
  title,
  questions,
  onComplete,
  backTo,
  backLabel,
  onBack,
  retryMissedTo,
  retakeTo,
}: {
  title: string
  questions: Question[]
  onComplete: (result: { score: number; missed: string[] }) => void
  backTo: string
  backLabel: string
  onBack?: () => void
  retryMissedTo?: string
  retakeTo?: string
}) {
  const deck = useMemo(() => questions, [questions])
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const [correctCount, setCorrectCount] = useState(0)
  const [missed, setMissed] = useState<string[]>([])
  const [done, setDone] = useState(false)

  if (deck.length === 0) {
    return (
      <section className="card" style={{ padding: '1.2rem' }}>
        <h1 className="serif">Nothing to drill</h1>
        <p>No questions matched this selection.</p>
        <Link className="btn" to={backTo}>{backLabel}</Link>
      </section>
    )
  }

  const reset = () => {
    setIndex(0)
    setPicked(null)
    setChecked(false)
    setCorrectCount(0)
    setMissed([])
    setDone(false)
  }

  if (done) {
    const score = Math.round((correctCount / deck.length) * 100)
    const passed = score >= 80
    const missedQuestions = deck.filter((question) => missed.includes(question.id))
    return (
      <section className="card" style={{ padding: 24 }}>
        <div className="score-head">
          <div>
            <p className="score-num">{score}%</p>
            <p className="score-of">{correctCount} of {deck.length}</p>
          </div>
          <div style={{ minWidth: 160 }}>
            <span className={`status-pill ${passed ? 'pass' : 'review'}`}>{passed ? 'Pass' : 'Review'}</span>
            <div className="bar" style={{ marginTop: 12 }}><span style={{ width: `${score}%`, background: passed ? 'var(--good)' : 'var(--ember)' }} /></div>
          </div>
        </div>
        <ul className="missed-list">
          {missedQuestions.map((question) => {
            const lesson = getLesson(question.lessonId)
            return (
              <li key={question.id}>
                <span className="miss-mark" aria-hidden>!</span>
                <p className="miss-text">{question.prompt}</p>
                {lesson ? <Link className="btn" to={lessonRoute(lesson)}>Review</Link> : <span />}
              </li>
            )
          })}
        </ul>
        <div className="result-actions">
          {missedQuestions.length > 0 && retryMissedTo ? (
            <Link className="btn btn-primary" to={retryMissedTo}>Retry {pluralize(missedQuestions.length, 'missed question', 'missed questions')}</Link>
          ) : null}
          {retakeTo ? <Link className="btn" to={retakeTo}>Retake full quiz</Link> : (
            <button type="button" className="btn" onClick={reset}>Retake full quiz</button>
          )}
          {onBack ? <button type="button" className="btn" onClick={onBack}>{backLabel}</button> : <Link className="btn" to={backTo}>{backLabel}</Link>}
        </div>
      </section>
    )
  }

  const question = deck[index]
  const lesson = getLesson(question.lessonId)
  const finish = (nextMissed: string[], nextCorrect: number) => {
    const score = Math.round((nextCorrect / deck.length) * 100)
    setDone(true)
    onComplete({ score, missed: nextMissed })
  }

  return (
    <section>
      <p className="kicker">{title}</p>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'baseline' }}>
        <h1 className="serif" style={{ margin: '0.2rem 0 0.6rem' }}>Question {index + 1} of {deck.length}</h1>
        <span className="badge">{question.kind}</span>
      </div>
      <div className="bar" style={{ marginBottom: '1rem' }}><span style={{ width: `${(index / deck.length) * 100}%` }} /></div>
      <h2 className="serif" style={{ fontSize: '1.7rem', marginTop: 0 }}>{question.prompt}</h2>
      <div className="lab-grid">
        {question.choices.map((choice, choiceIndex) => {
          const state = checked
            ? choiceIndex === question.answer
              ? 'correct'
              : picked === choiceIndex
                ? 'wrong'
                : ''
            : picked === choiceIndex
              ? 'picked'
              : ''
          return (
            <button
              key={choice}
              type="button"
              className={`choice ${state}`}
              disabled={checked}
              onClick={() => setPicked(choiceIndex)}
            >
              <strong style={{ marginRight: 8 }}>{String.fromCharCode(65 + choiceIndex)}</strong>
              {choice}
              {checked ? <div style={{ color: 'var(--muted)', marginTop: 6 }}>{question.why[choiceIndex]}</div> : null}
            </button>
          )
        })}
      </div>
      {checked ? (
        <div className="tldr" style={{ marginTop: '1rem' }}>
          <strong>{picked === question.answer ? 'That’s the one.' : 'Not this time.'}</strong>
          <p>{question.explanation}</p>
          {lesson ? <Link to={lessonRoute(lesson)}>Back to {lesson.title}</Link> : null}
        </div>
      ) : null}
      <div style={{ display: 'flex', gap: 8, marginTop: '1rem' }}>
        {!checked ? (
          <button type="button" className="btn btn-primary" disabled={picked == null} onClick={() => setChecked(true)}>
            Check answer
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              const isCorrect = picked === question.answer
              const nextCorrect = correctCount + (isCorrect ? 1 : 0)
              const nextMissed = isCorrect ? missed : [...missed, question.id]
              setCorrectCount(nextCorrect)
              setMissed(nextMissed)
              if (index + 1 >= deck.length) finish(nextMissed, nextCorrect)
              else {
                setIndex(index + 1)
                setPicked(null)
                setChecked(false)
              }
            }}
          >
            {index + 1 >= deck.length ? 'See score' : 'Next question'}
          </button>
        )}
      </div>
    </section>
  )
}
