import { useMemo, useState } from 'react'
import { catalog } from '../lib/curriculum.ts'
import { MarkdownView } from '../components/MarkdownView.tsx'

export function GlossaryPage() {
  const [query, setQuery] = useState('')
  const letters = useMemo(() => [...new Set(catalog.glossary.map((term) => term.letter))], [])
  const terms = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return catalog.glossary
    return catalog.glossary.filter((term) => `${term.term} ${term.definition}`.toLowerCase().includes(q))
  }, [query])

  return (
    <div className="page">
      <p className="kicker">Glossary · {catalog.glossary.length} terms</p>
      <h1 className="serif" style={{ marginTop: 0 }}>The short definition, then the chapter.</h1>
      <input
        value={query}
        placeholder="Search terms"
        aria-label="Search glossary"
        onChange={(event) => setQuery(event.target.value)}
        style={{ width: 'min(480px, 100%)', font: 'inherit', padding: '0.7rem 0.9rem', borderRadius: 12, border: '1px solid var(--line)', background: 'var(--paper-2)', color: 'inherit' }}
      />
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '0.8rem 0' }}>
        {letters.map((letter) => <a key={letter} className="chip" href={`#letter-${letter}`}>{letter}</a>)}
      </div>
      {letters.map((letter) => {
        const group = terms.filter((term) => term.letter === letter)
        if (!group.length) return null
        return (
          <section key={letter} id={`letter-${letter}`}>
            <h2 className="serif">{letter}</h2>
            {group.map((term) => (
              <article key={term.id} id={term.id} className="card" style={{ padding: '0.8rem 1rem', marginBottom: 8 }}>
                <h3 className="serif" style={{ margin: '0 0 0.3rem' }}>{term.term}</h3>
                <MarkdownView markdown={term.definition} fromFile="GLOSSARY.md" headings={[]} onHash={() => undefined} />
              </article>
            ))}
          </section>
        )
      })}
    </div>
  )
}
