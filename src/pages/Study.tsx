import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AREAS, QUESTIONS, shuffle, type AreaId, type Q } from '../lib/data'
import { recordAnswer, update, useStore } from '../lib/store'
import { QuestionView } from '../components/QuestionView'
import { Icon } from '../components/Icons'
import { Ring } from '../components/Ring'
import { pct } from '../lib/util'

type Pool = 'tutte' | 'nuove' | 'errori' | 'preferite'
const POOLS: { id: Pool; name: string }[] = [{ id: 'tutte', name: 'Tutte' }, { id: 'nuove', name: 'Mai viste' }, { id: 'errori', name: 'Da ripassare' }, { id: 'preferite', name: 'Preferite' }]

export default function Study() {
  const store = useStore()
  const [sp] = useSearchParams()
  const [areas, setAreas] = useState<AreaId[]>(() => { const a = sp.get('area'); return a ? [a as AreaId] : [] })
  const [pool, setPool] = useState<Pool>((sp.get('pool') as Pool) || 'tutte')
  const [count, setCount] = useState(20)
  const [session, setSession] = useState<number[] | null>(null)

  const filtered = useMemo(() => QUESTIONS.filter(q => {
    if (areas.length && !areas.includes(q.a)) return false
    const st = store.stats[q.id]
    if (pool === 'nuove') return !st
    if (pool === 'errori') return !!st && !st.l
    if (pool === 'preferite') return store.fav.includes(q.id)
    return true
  }), [areas, pool, store.stats, store.fav])

  if (session) return <Session qids={session} onExit={() => setSession(null)} />
  const n = Math.min(count, filtered.length)
  const toggle = (a: AreaId) => setAreas(v => v.includes(a) ? v.filter(x => x !== a) : [...v, a])
  return (
    <div className="page">
      <h1 className="h1">Studio</h1>
      <p className="lead">Rispondi e vedi subito se hai ragione. Ogni risposta sbagliata rimanda alla pagina giusta delle dispense.</p>
      <h2 className="h2">Argomenti</h2>
      <div className="chips">
        <button className={'chipb' + (!areas.length ? ' on' : '')} onClick={() => setAreas([])}>Tutti</button>
        {AREAS.map(a => <button key={a.id} className={'chipb' + (areas.includes(a.id) ? ' on' : '')} style={{ ['--chip' as string]: a.color }} onClick={() => toggle(a.id)}><i />{a.name}</button>)}
      </div>
      <h2 className="h2">Quali domande</h2>
      <div className="seg">{POOLS.map(p => <button key={p.id} className={pool === p.id ? 'on' : ''} onClick={() => setPool(p.id)}>{p.name}</button>)}</div>
      <h2 className="h2">Quante</h2>
      <div className="seg">{[10, 20, 50, 100].map(c => <button key={c} className={count === c ? 'on' : ''} onClick={() => setCount(c)}>{c}</button>)}</div>
      <div className="row start-row">
        <button className="btn primary lg" disabled={!n} onClick={() => setSession(shuffle(filtered).slice(0, n).map(q => q.id))}><Icon n="bolt" />{n ? `Inizia con ${n} domande` : 'Nessuna domanda disponibile'}</button>
        <span className="muted">{filtered.length} domande corrispondono ai filtri</span>
      </div>
      {!n && pool !== 'tutte' && <p className="muted empty">{pool === 'errori' ? 'Nessun errore da ripassare: ottimo.' : pool === 'preferite' ? 'Tocca la stella su una domanda per salvarla qui.' : 'Hai già visto tutte le domande di questi argomenti.'}</p>}
    </div>
  )
}

function Session({ qids, onExit }: { qids: number[]; onExit: () => void }) {
  const [i, setI] = useState(0)
  const [sel, setSel] = useState<number | undefined>()
  const [ok, setOk] = useState(0)
  const [byId] = useState(() => new Map<number, Q>(QUESTIONS.map(q => [q.id, q])))
  const done = i >= qids.length
  if (done) return (
    <div className="page center-col">
      <Ring value={pct(ok, qids.length)} size={150} stroke={14} color="var(--c-mint)"><b className="big">{pct(ok, qids.length)}%</b><span>corrette</span></Ring>
      <h1 className="h1">Sessione completata</h1>
      <p className="lead">{ok} giuste su {qids.length}.</p>
      <div className="row"><button className="btn primary" onClick={onExit}>Nuova sessione</button></div>
    </div>
  )
  const q = byId.get(qids[i])!
  const pick = (k: number) => {
    if (sel !== undefined) return
    setSel(k); const right = k === q.c; if (right) setOk(o => o + 1)
    update(s => recordAnswer(s, q.id, right))
  }
  return (
    <div className="page runner">
      <div className="topbar">
        <button className="icon-btn" onClick={onExit} aria-label="Termina la sessione"><Icon n="x" /></button>
        <div className="prog"><i style={{ width: pct(i + (sel !== undefined ? 1 : 0), qids.length) + '%' }} /></div>
        <span className="timer plain">{i + 1}/{qids.length}</span>
      </div>
      <div key={q.id} className={'slide' + (sel !== undefined && sel !== q.c ? ' shake' : '')}>
        <QuestionView q={q} selected={sel} reveal={sel !== undefined} onPick={sel === undefined ? pick : undefined} />
      </div>
      <div className="footbar">
        <span />
        <button className="btn primary" disabled={sel === undefined} onClick={() => { setI(i + 1); setSel(undefined); window.scrollTo(0, 0) }}>{i === qids.length - 1 ? 'Fine' : 'Avanti'}<Icon n="right" size={18} /></button>
      </div>
    </div>
  )
}
