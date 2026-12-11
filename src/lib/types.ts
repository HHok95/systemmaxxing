export type StageId = 'foundations' | 'build' | 'operate' | 'govern' | 'apply'
export type PathId = 'full' | 'interview' | 'rag' | 'agents' | 'evals'
export type QuestionKind = 'concept' | 'tradeoff' | 'scenario'

export type LessonMeta = {
  id: string
  moduleId: string
  file: string
  slug: string
  order: number
  title: string
  summary: string
  takeaways: string[]
  headings: { depth: number; text: string }[]
  words: number
  minutes: number
  search: string
}

export type GlossaryEntry = {
  id: string
  term: string
  alias: string
  definition: string
  letter: string
}

export type Catalog = {
  source: {
    repo: string
    commit: string
    license: string
    copyright: string
  }
  lessons: LessonMeta[]
  glossary: GlossaryEntry[]
}

export type Question = {
  id: string
  moduleId: string
  lessonId: string
  kind: QuestionKind
  prompt: string
  choices: [string, string, string, string]
  answer: 0 | 1 | 2 | 3
  explanation: string
  why: [string, string, string, string]
}

export type QuizRecord = {
  best: number
  last: number
  attempts: number
  missed: string[]
}

export type ProgressData = {
  completed: Record<string, number>
  quizzes: Record<string, QuizRecord>
  arenaBest: number
  arenaAttempts: number
  streak: number
  lastActive: string | null
  lastLessonId: string | null
  pathId: PathId
}
