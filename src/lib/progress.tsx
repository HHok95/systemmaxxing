import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { moduleLessonCount, modules } from './curriculum.ts'
import type { PathId, ProgressData, QuizRecord } from './types.ts'

const KEY = 'aes-progress-v1'

const empty: ProgressData = {
  completed: {},
  quizzes: {},
  arenaBest: 0,
  arenaAttempts: 0,
  streak: 0,
  lastActive: null,
  lastLessonId: null,
  pathId: 'full',
}

function localDay(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function load(): ProgressData {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return empty
    const parsed = JSON.parse(raw) as Partial<ProgressData>
    return {
      ...empty,
      ...parsed,
      completed: parsed.completed ?? {},
      quizzes: parsed.quizzes ?? {},
      pathId: parsed.pathId ?? 'full',
    }
  } catch {
    return empty
  }
}

function withActivity(prev: ProgressData): ProgressData {
  const today = localDay()
  if (prev.lastActive === today) return prev
  const yesterdayDate = new Date()
  yesterdayDate.setDate(yesterdayDate.getDate() - 1)
  const streak = prev.lastActive === localDay(yesterdayDate) ? prev.streak + 1 : 1
  return { ...prev, lastActive: today, streak }
}

type ProgressApi = {
  data: ProgressData
  xp: number
  streak: number
  mastery: number
  lessonMastery: number
  quizMastery: number
  toggleComplete: (lessonId: string) => void
  isComplete: (lessonId: string) => boolean
  visitLesson: (lessonId: string) => void
  recordQuiz: (moduleId: string, score: number, missed: string[], mode: 'full' | 'retry') => void
  recordArena: (score: number) => void
  setPath: (pathId: PathId) => void
  quizOf: (moduleId: string) => QuizRecord | undefined
}

const ProgressContext = createContext<ProgressApi | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ProgressData>(load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(data))
  }, [data])

  const api = useMemo<ProgressApi>(() => {
    const lessonDone = Object.keys(data.completed).filter((id) => !id.startsWith('reference/')).length
    const lessonMastery = moduleLessonCount ? Math.round((lessonDone / moduleLessonCount) * 100) : 0
    const quizScores = modules.map((mod) => data.quizzes[mod.id]?.best ?? 0)
    const quizMastery = Math.round(quizScores.reduce((sum, score) => sum + score, 0) / quizScores.length)
    const mastery = Math.round(lessonMastery * 0.6 + quizMastery * 0.4)
    const xp =
      lessonDone * 15 +
      Object.values(data.quizzes).reduce((sum, quiz) => sum + Math.round(quiz.best * 0.35), 0) +
      Math.round(data.arenaBest * 0.25)

    return {
      data,
      xp,
      streak: data.streak,
      mastery,
      lessonMastery,
      quizMastery,
      isComplete: (lessonId) => data.completed[lessonId] != null,
      toggleComplete: (lessonId) => {
        setData((prev) => {
          const next = withActivity(prev)
          const completed = { ...next.completed }
          if (completed[lessonId]) delete completed[lessonId]
          else completed[lessonId] = Date.now()
          return { ...next, completed }
        })
      },
      visitLesson: (lessonId) => {
        setData((prev) => {
          if (prev.lastLessonId === lessonId && prev.lastActive === localDay()) return prev
          return { ...withActivity(prev), lastLessonId: lessonId }
        })
      },
      recordQuiz: (moduleId, score, missed, mode) => {
        setData((prev) => {
          const next = withActivity(prev)
          const prior = next.quizzes[moduleId]
          const record: QuizRecord =
            mode === 'retry'
              ? {
                  best: prior?.best ?? 0,
                  last: prior?.last ?? 0,
                  attempts: prior?.attempts ?? 0,
                  missed,
                }
              : {
                  best: Math.max(prior?.best ?? 0, score),
                  last: score,
                  attempts: (prior?.attempts ?? 0) + 1,
                  missed,
                }
          return { ...next, quizzes: { ...next.quizzes, [moduleId]: record } }
        })
      },
      recordArena: (score) => {
        setData((prev) => ({
          ...withActivity(prev),
          arenaBest: Math.max(prev.arenaBest, score),
          arenaAttempts: prev.arenaAttempts + 1,
        }))
      },
      setPath: (pathId) => setData((prev) => ({ ...prev, pathId })),
      quizOf: (moduleId) => data.quizzes[moduleId],
    }
  }, [data])

  return <ProgressContext.Provider value={api}>{children}</ProgressContext.Provider>
}

export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider')
  return ctx
}
