import { useEffect, useId, useRef, useState } from 'react'
import { useTheme } from '../lib/theme.tsx'

export function Mermaid({ chart }: { chart: string }) {
  const { theme } = useTheme()
  const reactId = useId().replace(/:/g, '')
  const [svg, setSvg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    const id = `mmd${reactId}${theme}${Math.random().toString(36).slice(2, 8)}`
    const dark = theme === 'dark'
    ;(async () => {
      try {
        const mermaid = (await import('mermaid')).default
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          suppressErrorRendering: true,
          fontFamily: 'Figtree, sans-serif',
          theme: 'base',
          themeVariables: {
            fontFamily: 'Figtree, sans-serif',
            fontSize: '15px',
            darkMode: dark,
            background: 'transparent',
            primaryColor: dark ? '#1c1a17' : '#ffffff',
            primaryTextColor: dark ? '#f6f1e8' : '#1c1915',
            primaryBorderColor: dark ? 'rgba(246,241,232,0.16)' : 'rgba(28,25,21,0.16)',
            secondaryColor: dark ? '#2a160c' : '#fff4eb',
            secondaryTextColor: dark ? '#f6f1e8' : '#1c1915',
            secondaryBorderColor: dark ? '#fb923c' : '#c2410c',
            tertiaryColor: dark ? '#12110f' : '#f5f2eb',
            tertiaryTextColor: dark ? '#f6f1e8' : '#1c1915',
            lineColor: dark ? '#b7ad9f' : '#5f584e',
            textColor: dark ? '#f6f1e8' : '#1c1915',
            mainBkg: dark ? '#1c1a17' : '#ffffff',
            nodeBorder: dark ? 'rgba(246,241,232,0.16)' : 'rgba(28,25,21,0.16)',
            clusterBkg: dark ? '#1c1a17' : '#f5f2eb',
          },
        })
        const rendered = await mermaid.render(id, chart.trim())
        const cleaned = rendered.svg.replace(/\sfilter="url\([^"]+\)"/g, '')
        if (!cancelled) {
          setSvg(cleaned)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setSvg(null)
          setError(err instanceof Error ? err.message : 'Diagram failed to render')
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [chart, reactId, theme])

  if (error) {
    return (
      <div className="diagram-error card">
        <strong>Diagram could not be drawn.</strong>
        <p>{error}</p>
        <CodeFallback chart={chart} />
      </div>
    )
  }
  if (!svg) return <div className="diagram-frame" style={{ minHeight: 120 }} aria-hidden />

  return (
    <>
      <DiagramStage svg={svg} onFull={() => setOpen(true)} />
      {open ? <DiagramDialog svg={svg} onClose={() => setOpen(false)} /> : null}
    </>
  )
}

function DiagramStage({ svg, onFull }: { svg: string; onFull: () => void }) {
  const [view, setView] = useState({ x: 0, y: 0, s: 1 })
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)
  const zoom = (factor: number) => setView((current) => ({ ...current, s: Math.min(2.6, Math.max(0.6, current.s * factor)) }))
  return (
    <figure className="diagram-frame">
      <div className="diagram-tools">
        <button type="button" aria-label="Zoom out" onClick={() => zoom(0.9)}>−</button>
        <button type="button" aria-label="Zoom in" onClick={() => zoom(1.12)}>+</button>
        <button type="button" aria-label="Reset view" onClick={() => setView({ x: 0, y: 0, s: 1 })}>Reset</button>
        <button type="button" aria-label="Full screen" onClick={onFull}>Full</button>
      </div>
      <div
        className="diagram-canvas"
        onPointerDown={(event) => {
          drag.current = { x: event.clientX, y: event.clientY, ox: view.x, oy: view.y }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          if (!drag.current) return
          setView((current) => ({
            ...current,
            x: drag.current!.ox + event.clientX - drag.current!.x,
            y: drag.current!.oy + event.clientY - drag.current!.y,
          }))
        }}
        onPointerUp={() => { drag.current = null }}
      >
        <div style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})`, transformOrigin: 'center top' }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
    </figure>
  )
}

function CodeFallback({ chart }: { chart: string }) {
  return (
    <pre style={{ overflow: 'auto', fontSize: '0.8rem' }}>
      <code>{chart}</code>
    </pre>
  )
}

function DiagramDialog({ svg, onClose }: { svg: string; onClose: () => void }) {
  const frame = useRef<HTMLDivElement>(null)
  const [view, setView] = useState({ x: 0, y: 0, s: 1 })
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)

  useEffect(() => {
    const el = frame.current
    if (!el) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const factor = event.deltaY < 0 ? 1.08 : 0.92
      setView((current) => ({ ...current, s: Math.min(3.2, Math.max(0.35, current.s * factor)) }))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  return (
    <div className="dialog-back" role="presentation" onClick={onClose}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Diagram"
        style={{ width: 'min(1100px, 100%)', padding: '0.6rem' }}
        onClick={(event) => event.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
          <span className="kicker">Drag to pan · scroll to zoom</span>
          <span style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn" onClick={() => setView({ x: 0, y: 0, s: 1 })}>
              Reset
            </button>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Close
            </button>
          </span>
        </div>
        <div
          ref={frame}
          style={{ height: '70vh', overflow: 'hidden', cursor: 'grab', borderRadius: 12, background: 'var(--paper)' }}
          onPointerDown={(event) => {
            drag.current = { x: event.clientX, y: event.clientY, ox: view.x, oy: view.y }
            event.currentTarget.setPointerCapture(event.pointerId)
          }}
          onPointerMove={(event) => {
            if (!drag.current) return
            setView((current) => ({
              ...current,
              x: drag.current!.ox + event.clientX - drag.current!.x,
              y: drag.current!.oy + event.clientY - drag.current!.y,
            }))
          }}
          onPointerUp={() => {
            drag.current = null
          }}
        >
          <div
            style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})`, transformOrigin: 'center center' }}
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        </div>
      </div>
    </div>
  )
}
