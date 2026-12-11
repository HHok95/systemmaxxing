import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { useProgress } from '../lib/progress.tsx'
import { useTheme } from '../lib/theme.tsx'
import { SearchDialog } from './SearchDialog.tsx'
import { GlossaryDrawer } from './GlossaryDrawer.tsx'

const links = [
  ['/map', 'Map'],
  ['/arena', 'Arena'],
  ['/glossary', 'Glossary'],
  ['/reference/patterns', 'Patterns'],
] as const

export function Shell() {
  const { theme, toggle } = useTheme()
  const { xp, streak, mastery } = useProgress()
  const [searchOpen, setSearchOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [termId, setTermId] = useState<string | null>(null)
  const location = useLocation()

  useEffect(() => {
    setMenu(false)
    setSearchOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="shell-header">
        <button type="button" className="icon-btn menu-btn" aria-label="Menu" onClick={() => setMenu((value) => !value)}>☰</button>
        <NavLink to="/" className="brand">
          <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden>
            <rect width="32" height="32" rx="8" fill="currentColor" />
            <circle cx="9" cy="16" r="3" fill="#fb923c" />
            <circle cx="23" cy="9" r="3" fill="#5eead4" />
            <circle cx="23" cy="23" r="3" fill="#fff7ed" />
          </svg>
          <span>Studio<small>AI engineering</small></span>
        </NavLink>
        <nav className="nav-links" aria-label="Primary">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'active' : undefined)}>{label}</NavLink>
          ))}
        </nav>
        <button type="button" className="search-pill" onClick={() => setSearchOpen(true)}>
          <span className="label">Search lessons</span>
          <kbd>⌘K</kbd>
        </button>
        <div className="header-stats" title="Stored in this browser">
          <span>{streak}<span className="xp-label"> {streak === 1 ? 'day' : 'days'}</span><span className="stat-short">d</span></span>
          <span className="stat-dot" aria-hidden>·</span>
          <span className="xp-label">{xp} XP</span>
          <span className="stat-dot xp-label" aria-hidden>·</span>
          <span>{mastery}%</span>
        </div>
        <button type="button" className="icon-btn" onClick={toggle} aria-label="Toggle color theme">
          {theme === 'dark' ? '☀' : '☾'}
        </button>
      </header>
      <div className={`mobile-panel ${menu ? 'open' : ''}`}>
        {links.map(([to, label]) => (
          <NavLink key={to} to={to}>{label}</NavLink>
        ))}
      </div>
      <main id="main">
        <Outlet context={{ openTerm: (id: string) => setTermId(id) }} />
      </main>
      <footer className="site">
        <div className="page" style={{ padding: 0 }}>
          Curriculum text © 2026 Om Bharatiya, MIT License, from{' '}
          <a href="https://github.com/ombharatiya/ai-system-design-guide">ai-system-design-guide</a>
          {' '}at commit 10bdeb25. This studio is an independent interface. Progress stays in localStorage on this device.
        </div>
      </footer>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} onTerm={(id) => setTermId(id)} />
      <GlossaryDrawer termId={termId} onClose={() => setTermId(null)} />
    </>
  )
}
