import { Link } from 'react-router-dom'
import { AREAS, AREA_COUNT, QUESTIONS } from '../lib/data'
import { useStore } from '../lib/store'
import { Ring } from '../components/Ring'
import { pct, fmtDate } from '../lib/util'

export default function Stats() {
  const { stats, exams, settings } = useStore()
  const seen = Object.keys(stats).length
  const mastered = Object.values(stats).filter(s => s.l).length
  const ans = Object.values(stats).reduce((a, s) => a + s.c + s.w, 0)
  const good = Object.values(stats).reduce((a, s) => a + s.c, 0)
  const rows = AREAS.map(a => {
    const qs = QUESTIONS.filter(q => q.a === a.id)
    const m = qs.filter(q => stats[q.id]?.l).length, v = qs.filter(q => stats[q.id]).length
    const c = qs.reduce((x, q) => x + (stats[q.id]?.c || 0), 0), t = qs.reduce((x, q) => x + (stats[q.id] ? stats[q.id].c + stats[q.id].w : 0), 0)
    return { ...a, m, v, acc: pct(c, t), has: t > 0 }
  })
  const weak = rows.filter(r => r.has).sort((a, b) => a.acc - b.acc).slice(0, 2)
  const hist = exams.slice(0, 12).reverse()
  return (
    <div className="page">
      <h1 className="h1">Statistiche</h1>
      <section className="statrow">
        <Ring value={pct(mastered, 1000)} size={132} stroke={13} color="var(--c-violet)"><b className="big">{pct(mastered, 1000)}%</b><span>padroneggiate</span></Ring>
        <div className="kpis">
          <div><b>{seen}</b><span>domande viste su 1000</span></div>
          <div><b>{pct(good, ans)}%</b><span>risposte esatte in totale</span></div>
          <div><b>{exams.length}</b><span>simulazioni svolte</span></div>
        </div>
      </section>
      <p className="muted">“Padroneggiata” significa che hai risposto bene all’ultimo tentativo.</p>
      {weak.length > 0 && <p className="callout">Punti deboli: <b>{weak.map(w => w.name).join(' e ')}</b>. <Link to={`/studio?area=${weak[0].id}&pool=errori`}>Ripassa gli errori di {weak[0].name}</Link></p>}
      <section className="block">
        <h2 className="h2">Per argomento</h2>
        <div className="bars">
          {rows.map(r => (
            <div key={r.id} className="bar"><span>{r.name}</span><div><i style={{ width: pct(r.m, AREA_COUNT[r.id]) + '%', background: r.color }} /></div><em>{r.m}/{AREA_COUNT[r.id]}</em></div>
          ))}
        </div>
      </section>
      <section className="block">
        <h2 className="h2">Voti delle simulazioni</h2>
        {hist.length === 0 ? <p className="muted empty">Nessuna simulazione ancora. <Link to="/esame">Fai la prima.</Link></p> : (
          <>
            <div className="chart" role="img" aria-label="Voti delle ultime simulazioni">
              <div className="thr" style={{ bottom: (settings.passVote / 30) * 100 + '%' }}><span>{settings.passVote}</span></div>
              {hist.map(e => <Link to={`/esame/risultato/${e.id}`} key={e.id} className={'col ' + (e.passed ? 'ok' : 'ko')} style={{ height: (e.vote / 30) * 100 + '%' }}><em>{e.vote}</em></Link>)}
            </div>
            <p className="muted">Dal {fmtDate(hist[0].date)} al {fmtDate(hist[hist.length - 1].date)}. Tocca una colonna per rivedere la correzione.</p>
          </>
        )}
      </section>
    </div>
  )
}
