import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { getLesson, getModule } from '../lib/curriculum.ts'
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
    document.title = pageTitle(location.pathname)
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
    <div className="shell">
      <a className="skip" href="#main">Skip to content</a>
      <header className="shell-header">
        <div className="header-inner">
          <button type="button" className="icon-btn menu-btn" aria-label="Menu" onClick={() => setMenu((value) => !value)}>☰</button>
          <NavLink to="/" className="brand">
            <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden>
              <rect width="32" height="32" rx="8" fill="currentColor" />
              <circle cx="9" cy="16" r="3" fill="#fb923c" />
              <circle cx="23" cy="9" r="3" fill="#5eead4" />
              <circle cx="23" cy="23" r="3" fill="#fff7ed" />
            </svg>
            <span>Systemmaxxing<small>AI engineering</small></span>
          </NavLink>
          <nav className="nav-links" aria-label="Primary">
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'active' : undefined)}>{label}</NavLink>
            ))}
          </nav>
          <div className="header-end">
            <button type="button" className="search-pill" onClick={() => setSearchOpen(true)}>
              <span className="label">Search lessons</span>
              <kbd>⌘K</kbd>
            </button>
            <div className="header-stats nums" title="Stored in this browser">
              <span>{streak}d</span>
              <span>{xp} XP</span>
              <span>{mastery}%</span>
            </div>
            <button type="button" className="icon-btn" onClick={toggle} aria-label="Toggle color theme">
              {theme === 'dark' ? '☀' : '☾'}
            </button>
          </div>
        </div>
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
          {' '}at commit 10bdeb25. Systemmaxxing is an independent interface. Progress stays in localStorage on this device.
        </div>
      </footer>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} onTerm={(id) => setTermId(id)} />
      <GlossaryDrawer termId={termId} onClose={() => setTermId(null)} />
    </div>
  )
}

function pageTitle(pathname: string) {
  if (pathname === '/') return 'Systemmaxxing'
  if (pathname === '/map') return 'Map · Systemmaxxing'
  if (pathname === '/arena') return 'Arena · Systemmaxxing'
  if (pathname === '/glossary') return 'Glossary · Systemmaxxing'
  const reference = pathname.match(/^\/reference\/([^/]+)$/)
  if (reference) return `${getLesson(`reference/${reference[1]}`)?.title ?? 'Reference'} · Systemmaxxing`
  const quiz = pathname.match(/^\/learn\/([^/]+)\/quiz$/)
  if (quiz) return `${getModule(quiz[1])?.title ?? 'Module'} quiz · Systemmaxxing`
  const lesson = pathname.match(/^\/learn\/([^/]+)\/([^/]+)$/)
  if (lesson) return `${getLesson(`${lesson[1]}/${lesson[2]}`)?.title ?? 'Lesson'} · Systemmaxxing`
  const mod = pathname.match(/^\/learn\/([^/]+)$/)
  if (mod) return `${getModule(mod[1])?.title ?? 'Module'} · Systemmaxxing`
  return 'Systemmaxxing'
}
