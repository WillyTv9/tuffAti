import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AREA, AREAS, BY_ID, QUESTIONS, shuffle, type AreaId } from '../lib/data'
import { getState, recordAnswer, update, useStore, type ExamResult, type ExamRun } from '../lib/store'
import { fmtDate, fmtTime, pct, voteOf } from '../lib/util'
import { QuestionView } from '../components/QuestionView'
import { Confirm, Sheet } from '../components/Sheet'
import { Icon } from '../components/Icons'
import { Ring } from '../components/Ring'

export default function Exam() {
  const { run } = useStore()
  return run ? <Runner run={run} /> : <Setup />
}

function Setup() {
  const { settings, exams } = useStore()
  const nav = useNavigate()
  const start = () => {
    const qids = shuffle(QUESTIONS).slice(0, settings.questions).map(q => q.id)
    const now = Date.now()
    update(s => ({ ...s, run: { id: String(now), startedAt: now, endsAt: now + settings.minutes * 60000, qids, answers: {}, flags: [], minutes: settings.minutes, cur: 0 } }))
  }
  const needed = Math.ceil((settings.passVote / 30) * settings.questions)
  return (
    <div className="page">
      <h1 className="h1">Simulazione d’esame</h1>
      <p className="lead">Le condizioni della prova scritta: domande pescate a caso dall’intero archivio, nessuna correzione finché non consegni.</p>
      <div className="rules">
        <div><b>{settings.questions}</b><span>domande a risposta multipla</span></div>
        <div><b>{settings.minutes}′</b><span>tempo a disposizione</span></div>
        <div><b>{settings.passVote}/30</b><span>voto minimo ({needed} giuste su {settings.questions})</span></div>
      </div>
      <ul className="bullets">
        <li>Una sola risposta corretta per domanda, nessuna penalità per gli errori.</li>
        <li>Puoi cambiare risposta, saltare e tornare indietro, segnare le domande da rivedere.</li>
        <li>Se esci dall’app la prova resta in corso e il tempo continua a scorrere.</li>
        <li>Al termine vedi voto, errori e la pagina delle dispense per ogni domanda.</li>
      </ul>
      <div className="row"><button className="btn primary lg" onClick={start}><Icon n="bolt" />Inizia la prova</button><Link className="btn ghost lg" to="/impostazioni">Cambia regole</Link></div>
      {exams.length > 0 && (
        <section className="block">
          <h2 className="h2">Ultime prove</h2>
          <div className="list">
            {exams.slice(0, 5).map(e => (
              <Link key={e.id} to={`/esame/risultato/${e.id}`} className="li">
                <span className={'pill ' + (e.passed ? 'ok' : 'ko')}>{e.passed ? 'Superata' : 'Non superata'}</span>
                <span className="grow">{e.correct}/{e.total} giuste · voto {e.vote}/30</span><span className="muted">{fmtDate(e.date)}</span><Icon n="right" size={18} />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function Runner({ run }: { run: ExamRun }) {
  const nav = useNavigate()
  const [now, setNow] = useState(Date.now())
  const [grid, setGrid] = useState(false)
  const [confirm, setConfirm] = useState<'end' | 'quit' | null>(null)
  const left = Math.max(0, Math.round((run.endsAt - now) / 1000))
  const q = BY_ID.get(run.qids[run.cur])!
  const answered = Object.keys(run.answers).length
  const total = run.qids.length

  const finish = () => {
    const res = buildResult(run)
    update(s => {
      let n = { ...s }
      for (const id of run.qids) if (id in run.answers) n = recordAnswer(n, id, run.answers[id] === BY_ID.get(id)!.c)
      return { ...n, run: null, exams: [res, ...s.exams].slice(0, 40) }
    })
    nav(`/esame/risultato/${res.id}`, { replace: true })
  }
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  useEffect(() => { if (left <= 0) finish() /* eslint-disable-line */ }, [left <= 0])

  const set = (patch: Partial<ExamRun>) => update(s => ({ ...s, run: s.run ? { ...s.run, ...patch } : null }))
  const go = (i: number) => set({ cur: Math.min(total - 1, Math.max(0, i)) })
  const pick = (i: number) => set({ answers: { ...run.answers, [q.id]: i } })
  const flagged = run.flags.includes(q.id)

  return (
    <div className="page runner">
      <div className="topbar">
        <button className="icon-btn" onClick={() => setConfirm('quit')} aria-label="Abbandona la prova"><Icon n="x" /></button>
        <div className="prog" role="progressbar" aria-valuenow={answered} aria-valuemax={total}><i style={{ width: pct(answered, total) + '%' }} /></div>
        <span className={'timer' + (left < 300 ? ' low' : '')}><Icon n="clock" size={18} />{fmtTime(left)}</span>
        <button className="icon-btn" onClick={() => setGrid(true)} aria-label="Elenco domande"><Icon n="grid" /></button>
      </div>
      <p className="counter">Domanda {run.cur + 1} di {total} <span className="muted">· {answered} risposte</span></p>
      <div key={q.id} className="slide">
        <QuestionView q={q} selected={run.answers[q.id]} onPick={pick}
          flag={{ on: flagged, toggle: () => set({ flags: flagged ? run.flags.filter(x => x !== q.id) : [...run.flags, q.id] }) }} />
      </div>
      <div className="footbar">
        <button className="btn ghost" disabled={run.cur === 0} onClick={() => go(run.cur - 1)}><Icon n="left" size={18} />Indietro</button>
        {run.cur < total - 1
          ? <button className="btn primary" onClick={() => go(run.cur + 1)}>Avanti<Icon n="right" size={18} /></button>
          : <button className="btn accent" onClick={() => setConfirm('end')}>Consegna</button>}
      </div>
      {grid && (
        <Sheet title="Elenco domande" onClose={() => setGrid(false)}>
          <div className="gridq">
            {run.qids.map((id, i) => (
              <button key={id} className={['tile', id in run.answers ? 'done' : '', run.flags.includes(id) ? 'flag' : '', i === run.cur ? 'cur' : ''].join(' ')} onClick={() => { go(i); setGrid(false) }}>{i + 1}</button>
            ))}
          </div>
          <p className="legend"><i className="k done" />risposta data <i className="k flag" />da rivedere <i className="k" />senza risposta</p>
          <button className="btn accent block-btn" onClick={() => { setGrid(false); setConfirm('end') }}>Consegna la prova</button>
        </Sheet>
      )}
      {confirm === 'end' && (
        <Confirm title="Consegnare la prova?" ok="Consegna" onCancel={() => setConfirm(null)} onOk={finish}
          text={total - answered > 0 ? `Hai ${total - answered} domande senza risposta${run.flags.length ? ` e ${run.flags.length} segnate da rivedere` : ''}. Dopo la consegna non potrai modificarle.` : 'Hai risposto a tutte le domande. Dopo la consegna non potrai modificarle.'} />
      )}
      {confirm === 'quit' && (
        <Confirm title="Abbandonare la prova?" ok="Abbandona" danger cancel="Continua" onCancel={() => setConfirm(null)}
          onOk={() => { update(s => ({ ...s, run: null })); nav('/esame') }} text="La prova in corso verrà cancellata e non comparirà nelle statistiche." />
      )}
    </div>
  )
}

function buildResult(run: ExamRun): ExamResult {
  const passVote = getState().settings.passVote
  let correct = 0, wrong = 0
  const byArea: ExamResult['byArea'] = {}
  for (const id of run.qids) {
    const q = BY_ID.get(id)!; const a = byArea[q.a] || [0, 0]
    a[1]++
    if (id in run.answers) { if (run.answers[id] === q.c) { correct++; a[0]++ } else wrong++ }
    byArea[q.a] = a
  }
  const total = run.qids.length
  const vote = voteOf(correct, total)
  return { id: run.id, date: Date.now(), total, correct, wrong, blank: total - correct - wrong, seconds: Math.min(run.minutes * 60, Math.round((Date.now() - run.startedAt) / 1000)), minutes: run.minutes, vote, passVote, passed: vote >= passVote, byArea, qids: run.qids, answers: run.answers }
}

export function ExamResultPage() {
  const { id } = useParams()
  const { exams } = useStore()
  const r = exams.find(e => e.id === id)
  const [filter, setFilter] = useState<'tutte' | 'errate' | 'vuote' | 'giuste'>('errate')
  const list = useMemo(() => r ? r.qids.filter(q => {
    const a = r.answers[q], ok = a === BY_ID.get(q)!.c
    return filter === 'tutte' || (filter === 'errate' && a !== undefined && !ok) || (filter === 'vuote' && a === undefined) || (filter === 'giuste' && ok)
  }) : [], [r, filter])
  if (!r) return <div className="page"><h1 className="h1">Prova non trovata</h1><Link className="btn primary" to="/esame">Torna alla simulazione</Link></div>
  const rows = AREAS.filter(a => r.byArea[a.id as AreaId])
  return (
    <div className="page">
      <section className={'verdict ' + (r.passed ? 'ok' : 'ko')}>
        <Ring value={(r.correct / r.total) * 100} size={150} stroke={14} color={r.passed ? 'var(--c-mint)' : 'var(--c-pink)'}>
          <b className="big">{r.vote}</b><span>su 30</span>
        </Ring>
        <div>
          <h1 className="h1">{r.passed ? 'Prova superata' : 'Prova non superata'}</h1>
          <p className="lead">{r.correct} giuste, {r.wrong} sbagliate, {r.blank} senza risposta. Soglia {r.passVote}/30 · {fmtTime(r.seconds)} su {r.minutes}:00.</p>
          <div className="row"><Link className="btn primary" to="/esame" onClick={() => window.scrollTo(0, 0)}>Nuova simulazione</Link><Link className="btn ghost" to="/studio?pool=errori">Ripassa gli errori</Link></div>
        </div>
      </section>
      <section className="block">
        <h2 className="h2">Risultato per argomento</h2>
        <div className="bars">
          {rows.map(a => { const [c, t] = r.byArea[a.id as AreaId]!; return (
            <div key={a.id} className="bar"><span>{AREA[a.id].name}</span><div><i style={{ width: pct(c, t) + '%', background: a.color }} /></div><em>{c}/{t}</em></div>
          ) })}
        </div>
      </section>
      <section className="block">
        <h2 className="h2">Correzione</h2>
        <div className="seg" role="tablist">
          {(['errate', 'vuote', 'giuste', 'tutte'] as const).map(f => <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>{f[0].toUpperCase() + f.slice(1)}</button>)}
        </div>
        {list.length === 0 && <p className="muted empty">Nessuna domanda in questa categoria.</p>}
        <div className="stack">{list.map(qid => <QuestionView key={qid} q={BY_ID.get(qid)!} selected={r.answers[qid]} reveal />)}</div>
      </section>
    </div>
  )
}
