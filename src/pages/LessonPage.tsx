import { useEffect, useState } from 'react'
import { Link, useOutletContext, useParams } from 'react-router'
import { LessonArticle } from '../components/LessonArticle.tsx'
import { loadMarkdown } from '../lib/content.ts'
import { getLesson } from '../lib/curriculum.ts'

export function LessonPage() {
  const { moduleId = '', lessonId = '' } = useParams()
  const id = `${moduleId}/${lessonId}`
  const lesson = getLesson(id)
  const { openTerm } = useOutletContext<{ openTerm: (id: string) => void }>()
  const [markdown, setMarkdown] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!lesson) return
    let alive = true
    setMarkdown(null)
    setError(null)
    loadMarkdown(lesson.file)
      .then((text) => { if (alive) setMarkdown(text) })
      .catch((err: unknown) => { if (alive) setError(err instanceof Error ? err.message : 'Could not load chapter') })
    return () => { alive = false }
  }, [lesson])

  if (!lesson) {
    return <div className="page"><h1>Lesson not found</h1><Link to="/map">Back to the map</Link></div>
  }
  if (error) return <div className="page"><h1>Could not open this chapter</h1><p>{error}</p></div>
  if (!markdown) return <div className="page"><p className="kicker">Opening</p><h1 className="serif">{lesson.title}</h1></div>
  return <LessonArticle lesson={lesson} markdown={markdown} openTerm={openTerm} />
}

export function ReferencePage() {
  const { slug = '' } = useParams()
  const lesson = getLesson(`reference/${slug}`)
  const { openTerm } = useOutletContext<{ openTerm: (id: string) => void }>()
  const [markdown, setMarkdown] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!lesson) return
    let alive = true
    setMarkdown(null)
    loadMarkdown(lesson.file)
      .then((text) => { if (alive) setMarkdown(text) })
      .catch((err: unknown) => { if (alive) setError(err instanceof Error ? err.message : 'Could not load') })
    return () => { alive = false }
  }, [lesson])

  if (!lesson) return <div className="page"><h1>Reference not found</h1></div>
  if (error) return <div className="page"><p>{error}</p></div>
  if (!markdown) return <div className="page"><h1 className="serif">{lesson.title}</h1></div>
  return <LessonArticle lesson={lesson} markdown={markdown} openTerm={openTerm} />
}
