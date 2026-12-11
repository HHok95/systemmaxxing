import { useMemo, useState } from 'react'
import { QuizRunner } from '../components/QuizRunner.tsx'
import { questions } from '../data/quizzes.ts'
import { modules } from '../lib/curriculum.ts'
import { useProgress } from '../lib/progress.tsx'
import type { Question, QuestionKind } from '../lib/types.ts'

function shuffle<T>(list: T[]) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const swap = copy[i]
    copy[i] = copy[j]
    copy[j] = swap
  }
  return copy
}

export function ArenaPage() {
  const { recordArena, data } = useProgress()
  const [selected, setSelected] = useState<string[]>(modules.map((mod) => mod.id))
  const [mode, setMode] = useState<'mixed' | 'interview'>('mixed')
  const [count, setCount] = useState(8)
  const [deck, setDeck] = useState<Question[] | null>(null)

  const pool = useMemo(() => {
    const kinds: QuestionKind[] = mode === 'interview' ? ['scenario', 'tradeoff'] : ['concept', 'tradeoff', 'scenario']
    return questions.filter((question) => selected.includes(question.moduleId) && kinds.includes(question.kind))
  }, [mode, selected])

  if (deck) {
    return (
      <div className="page page-narrow">
        <QuizRunner
          title={mode === 'interview' ? 'Interview drill' : 'Mixed arena'}
          questions={deck}
          backTo="/arena"
          backLabel="Back to the arena"
          onComplete={({ score }) => recordArena(score)}
          onBack={() => setDeck(null)}
        />
      </div>
    )
  }

  return (
    <div className="page">
      <p className="kicker">Quiz arena</p>
      <h1 className="serif" style={{ marginTop: 0 }}>Mix the modules. Drill the tradeoffs.</h1>
      <p className="lede">Interview drill keeps scenario and tradeoff questions. Mixed adds the concept checks. Best arena score on this device: {data.arenaBest}% across {data.arenaAttempts} runs.</p>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button type="button" className={`chip ${mode === 'mixed' ? 'on' : ''}`} onClick={() => setMode('mixed')}>Mixed</button>
        <button type="button" className={`chip ${mode === 'interview' ? 'on' : ''}`} onClick={() => setMode('interview')}>Interview drill</button>
      </div>
      <label>
        Questions
        <input type="range" min={5} max={12} value={count} onChange={(event) => setCount(Number(event.target.value))} />
        <strong> {count}</strong>
      </label>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '0.8rem 0 1rem' }}>
        {modules.map((mod) => {
          const on = selected.includes(mod.id)
          return (
            <button
              key={mod.id}
              type="button"
              className={`chip ${on ? 'on' : ''}`}
              onClick={() => setSelected((current) => on ? current.filter((id) => id !== mod.id) : [...current, mod.id])}
            >
              {mod.title}
            </button>
          )
        })}
      </div>
      <button
        type="button"
        className="btn btn-primary"
        disabled={pool.length === 0}
        onClick={() => setDeck(shuffle(pool).slice(0, Math.min(count, pool.length)))}
      >
        Start · {pool.length} available
      </button>
    </div>
  )
}
