import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { catalog } from '../lib/curriculum.ts'
import { MarkdownView } from './MarkdownView.tsx'

export function GlossaryDrawer({ termId, onClose }: { termId: string | null; onClose: () => void }) {
  const [currentId, setCurrentId] = useState<string | null>(termId)
  const [query, setQuery] = useState('')

  useEffect(() => {
    setCurrentId(termId)
    setQuery('')
  }, [termId])

  const selected = catalog.glossary.find((term) => term.id === currentId) ?? null
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    const pool = q
      ? catalog.glossary.filter((term) => `${term.term} ${term.definition}`.toLowerCase().includes(q))
      : catalog.glossary
    return pool.slice(0, 16)
  }, [query])

  if (!termId) return null

  return (
    <div className="dialog-back" style={{ placeItems: 'stretch end', padding: 0 }} onClick={onClose}>
      <aside className="drawer" role="dialog" aria-label="Glossary" onClick={(event) => event.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p className="kicker" style={{ margin: 0 }}>Glossary</p>
          <button type="button" className="btn" onClick={onClose}>Close</button>
        </div>
        {selected ? (
          <article>
            <h2 className="serif">{selected.term}</h2>
            <MarkdownView markdown={selected.definition} fromFile="GLOSSARY.md" headings={[]} onHash={() => undefined} />
            <Link to={`/glossary#${selected.id}`}>Open in the glossary</Link>
          </article>
        ) : <p>Term not found.</p>}
        <input
          value={query}
          placeholder="Filter terms"
          aria-label="Filter glossary"
          onChange={(event) => setQuery(event.target.value)}
          style={{ width: '100%', marginTop: 12, font: 'inherit', padding: '0.5rem 0.7rem', borderRadius: 10, border: '1px solid var(--line)', background: 'var(--paper)', color: 'inherit' }}
        />
        <div>
          {matches.map((term) => (
            <button key={term.id} type="button" className="hit" onClick={() => setCurrentId(term.id)}>{term.term}</button>
          ))}
        </div>
      </aside>
    </div>
  )
}
