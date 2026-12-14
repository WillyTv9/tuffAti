import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AREA, SECTIONS, TOTAL_PAGES, pageUrl, sectionOfPage, type AreaId } from '../lib/data'
import { Icon } from '../components/Icons'

type PageRow = [number, string, string]
let cache: PageRow[] | null = null
const loadPages = async () => cache ?? (cache = await (await fetch(`${import.meta.env.BASE_URL}pages.json`)).json())

export default function Dispense() {
  const { page } = useParams()
  return page ? <Viewer p={Math.min(TOTAL_PAGES, Math.max(1, parseInt(page) || 1))} /> : <Index />
}

function Index() {
  const [q, setQ] = useState('')
  const [pages, setPages] = useState<PageRow[] | null>(null)
  useEffect(() => { if (q.length > 1 && !pages) loadPages().then(setPages) }, [q, pages])
  const hits = useMemo(() => {
    const t = q.toLowerCase().split(/\s+/).filter(w => w.length > 2)
    if (!pages || !t.length) return []
    return pages.map(([p, , txt]) => {
      const l = txt.toLowerCase(); const m = t.filter(w => l.includes(w))
      if (m.length < t.length) return null
      const at = Math.max(0, l.indexOf(t[0]) - 60)
      return { p, score: t.reduce((s, w) => s + l.split(w).length - 1, 0), snip: txt.slice(at, at + 190) }
    }).filter(Boolean).sort((a, b) => b!.score - a!.score).slice(0, 25) as { p: number; score: number; snip: string }[]
  }, [q, pages])
  return (
    <div className="page">
      <h1 className="h1">Dispense</h1>
      <p className="lead">Il materiale del corso, pagina per pagina. Cerca un termine o scegli un capitolo.</p>
      <label className="search"><Icon n="search" size={20} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Cerca nelle dispense (es. dorso, apnea, motivazione)" inputMode="search" enterKeyHint="search" /></label>
      {q.length > 1 ? (
        <div className="list">
          {!pages && <p className="muted empty">Carico l’indice…</p>}
          {pages && hits.length === 0 && <p className="muted empty">Nessun risultato per “{q}”.</p>}
          {hits.map(h => (
            <Link key={h.p} className="li col" to={`/dispense/${h.p}`}>
              <span className="li-t">{sectionOfPage(h.p)?.title} · pagina {h.p}</span><span className="muted snip">…{h.snip}…</span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="secs">
          {SECTIONS.slice().sort((a, b) => (a.id === 'mappe' ? -1 : b.id === 'mappe' ? 1 : a.from - b.from)).map(s => (
            <Link key={s.id} to={`/dispense/${s.from}`} className="sec" style={{ ['--chip' as string]: s.id === 'mappe' ? 'var(--c-violet)' : AREA[s.id as AreaId]?.color }}>
              <i /><b>{s.title}</b><span>pagine {s.from}–{s.to} · {s.to - s.from + 1} pag.</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

function Viewer({ p }: { p: number }) {
  const nav = useNavigate()
  const [inv, setInv] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  const sec = sectionOfPage(p)
  const go = (n: number) => { if (n >= 1 && n <= TOTAL_PAGES) { nav(`/dispense/${n}`, { replace: true }); window.scrollTo(0, 0) } }
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(p + 1); if (e.key === 'ArrowLeft') go(p - 1) }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  })
  useEffect(() => { [p + 1, p - 1].forEach(n => { if (n > 0 && n <= TOTAL_PAGES) new Image().src = pageUrl(n) }) }, [p])
  return (
    <div className="page viewer">
      <div className="topbar">
        <Link className="icon-btn" to="/dispense" aria-label="Indice delle dispense"><Icon n="book" /></Link>
        <b className="grow ell">{sec?.title}</b>
        <button className={'icon-btn' + (inv ? ' on' : '')} onClick={() => setInv(!inv)} aria-pressed={inv} aria-label="Pagina con sfondo scuro"><Icon n="moon" /></button>
        <button className="icon-btn" disabled={p <= 1} onClick={() => go(p - 1)} aria-label="Pagina precedente"><Icon n="left" /></button>
        <label className="pnum"><input type="number" min={1} max={TOTAL_PAGES} value={p} onChange={e => go(parseInt(e.target.value))} aria-label="Numero pagina" />/{TOTAL_PAGES}</label>
        <button className="icon-btn" disabled={p >= TOTAL_PAGES} onClick={() => go(p + 1)} aria-label="Pagina successiva"><Icon n="right" /></button>
      </div>
      <img key={p} className={'pg-img full' + (inv ? ' inv' : '')} src={pageUrl(p)} alt={`Dispense, pagina ${p}`} />
    </div>
  )
}
