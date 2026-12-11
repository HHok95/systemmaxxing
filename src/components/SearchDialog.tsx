import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { getModule, lessonRoute } from '../lib/curriculum.ts'
import { searchAll, type SearchHit } from '../lib/search.ts'

export function SearchDialog({ open, onClose, onTerm }: { open: boolean; onClose: () => void; onTerm: (id: string) => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const hits = useMemo(() => searchAll(query), [query])

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActive(0)
    const frame = requestAnimationFrame(() => input.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [open])

  if (!open) return null

  const go = (hit: SearchHit) => {
    if (hit.type === 'lesson') navigate(lessonRoute(hit.lesson))
    else onTerm(hit.term.id)
    onClose()
  }

  return (
    <div className="dialog-back" onClick={onClose}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Search Systemmaxxing"
        onClick={(event) => event.stopPropagation()}
      >
        <input
          ref={input}
          value={query}
          placeholder="Search lessons and glossary"
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') onClose()
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              setActive((value) => Math.min(hits.length - 1, value + 1))
            }
            if (event.key === 'ArrowUp') {
              event.preventDefault()
              setActive((value) => Math.max(0, value - 1))
            }
            if (event.key === 'Enter' && hits[active]) go(hits[active])
          }}
        />
        <div>
          {query.trim().length >= 2 && hits.length === 0 ? <p style={{ padding: '0 1rem 1rem' }}>No matches.</p> : null}
          {hits.map((hit, index) => (
            <button key={hit.type === 'lesson' ? hit.lesson.id : hit.term.id} type="button" className="hit" aria-selected={index === active} onMouseEnter={() => setActive(index)} onClick={() => go(hit)}>
              <strong>{hit.type === 'lesson' ? hit.label : hit.term.term}</strong>
              <div style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                {hit.type === 'lesson'
                  ? `${getModule(hit.lesson.moduleId)?.title ?? 'Library'} · ${hit.detail.slice(0, 140)}`
                  : hit.term.definition.slice(0, 160)}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
