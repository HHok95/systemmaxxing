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
    ;(async () => {
      try {
        const mermaid = (await import('mermaid')).default
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          suppressErrorRendering: true,
          fontFamily: 'Figtree, sans-serif',
          theme: theme === 'dark' ? 'dark' : 'neutral',
        })
        const rendered = await mermaid.render(id, chart.trim())
        if (!cancelled) {
          setSvg(rendered.svg)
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
      <figure className="diagram-frame">
        <button type="button" className="btn" style={{ position: 'absolute', right: 8, top: 8 }} onClick={() => setOpen(true)}>
          Expand
        </button>
        <div dangerouslySetInnerHTML={{ __html: svg }} />
      </figure>
      {open ? <DiagramDialog svg={svg} onClose={() => setOpen(false)} /> : null}
    </>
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
