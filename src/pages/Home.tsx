import { Link } from 'react-router-dom'
import { AREAS, AREA_COUNT, QUESTIONS } from '../lib/data'
import { useStore } from '../lib/store'
import { Wave } from '../components/Wave'
import { Icon } from '../components/Icons'
import { pct } from '../lib/util'

export default function Home() {
  const { stats, exams, run, fav, settings } = useStore()
  const mastered = Object.values(stats).filter(s => s.l).length
  const wrong = Object.values(stats).filter(s => !s.l).length
  const last = exams[0]
  const level = pct(mastered, QUESTIONS.length)
  return (
    <div className="page home">
      <section className="hero">
        <Wave level={level} />
        <div className="hero-in">
          <p className="hero-k">Istruttore di nuoto</p>
          <h1>Tuffati.</h1>
          <p className="hero-s">{mastered === 0 ? '1000 domande ti aspettano. Più ne padroneggi, più sale l’acqua.' : `Hai padroneggiato ${mastered} domande su ${QUESTIONS.length}. L’acqua è al ${level}%.`}</p>
          <Link className="btn accent lg" to="/esame"><Icon n="bolt" />{run ? 'Riprendi la prova in corso' : 'Simulazione d’esame'}</Link>
        </div>
      </section>
      <div className="tiles">
        <Link to="/studio" className="tile-l t1"><Icon n="study" size={26} /><b>Studia per argomento</b><span>Feedback immediato su ogni risposta</span></Link>
        <Link to="/studio?pool=errori" className="tile-l t2"><Icon n="retry" size={26} /><b>Ripassa gli errori</b><span>{wrong ? `${wrong} domande da rivedere` : 'Nessun errore, per ora'}</span></Link>
        <Link to="/dispense" className="tile-l t3"><Icon n="book" size={26} /><b>Dispense</b><span>386 pagine, con ricerca</span></Link>
        <Link to="/studio?pool=preferite" className="tile-l t4"><Icon n="star" size={26} /><b>Preferite</b><span>{fav.length ? `${fav.length} salvate` : 'Salva le domande ostiche'}</span></Link>
      </div>
      {last && (
        <Link to={`/esame/risultato/${last.id}`} className={'lastexam ' + (last.passed ? 'ok' : 'ko')}>
          <span>Ultima simulazione</span><b>{last.vote}/30</b><em>{last.correct} giuste su {last.total} · soglia {last.passVote}/30</em><Icon n="right" size={20} />
        </Link>
      )}
      <section className="block">
        <h2 className="h2">Gli argomenti</h2>
        <div className="areas">
          {AREAS.map(a => {
            const m = QUESTIONS.filter(q => q.a === a.id && stats[q.id]?.l).length
            return (
              <Link key={a.id} to={`/studio?area=${a.id}`} className="area" style={{ ['--chip' as string]: a.color }}>
                <i /><b>{a.name}</b><span>{m}/{AREA_COUNT[a.id]}</span><div className="mini"><u style={{ width: pct(m, AREA_COUNT[a.id]) + '%' }} /></div>
              </Link>
            )
          })}
        </div>
      </section>
      <p className="muted foot">Prova: {settings.questions} domande · {settings.minutes} minuti · soglia {settings.passVote}/30</p>
    </div>
  )
}
