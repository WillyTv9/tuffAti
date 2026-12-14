import { useState } from 'react'
import { LETTERS, type Q, AREA } from '../lib/data'
import { Icon } from './Icons'
import { PageSheet } from './PageSheet'
import { toggleFav, useStore } from '../lib/store'

interface Props {
  q: Q
  selected?: number            // risposta data
  reveal?: boolean             // mostra giusta/sbagliata
  onPick?: (i: number) => void // se assente: sola lettura
  flag?: { on: boolean; toggle: () => void }
  showMeta?: boolean
}

export function QuestionView({ q, selected, reveal, onPick, flag, showMeta = true }: Props) {
  const { fav } = useStore()
  const [page, setPage] = useState(false)
  const isFav = fav.includes(q.id)
  const area = AREA[q.a]
  return (
    <article className="qcard">
      {showMeta && (
        <header className="qmeta">
          <span className="chip" style={{ ['--chip' as string]: area.color }}><i />{area.name}</span>
          <span className="qid">Domanda {q.id}</span>
          <span className="grow" />
          {flag && <button className={'icon-btn' + (flag.on ? ' on warn' : '')} onClick={flag.toggle} aria-pressed={flag.on} aria-label="Segna per rivedere"><Icon n="flag" fill={flag.on} /></button>}
          <button className={'icon-btn' + (isFav ? ' on' : '')} onClick={() => toggleFav(q.id)} aria-pressed={isFav} aria-label="Salva tra i preferiti"><Icon n="star" fill={isFav} /></button>
        </header>
      )}
      <h2 className="qtext">{q.q}</h2>
      <div className="opts" role="radiogroup">
        {q.o.map((t, i) => {
          const picked = selected === i
          const cls = ['opt', picked && !reveal ? 'sel' : '', reveal && i === q.c ? 'right' : '', reveal && picked && i !== q.c ? 'wrong' : ''].join(' ')
          return (
            <button key={i} className={cls} role="radio" aria-checked={picked} disabled={!onPick} onClick={() => onPick?.(i)}>
              <b>{LETTERS[i]}</b><span>{t}</span>
              {reveal && i === q.c && <Icon n="check" />}
              {reveal && picked && i !== q.c && <Icon n="x" />}
            </button>
          )
        })}
      </div>
      {reveal && (
        <div className="why">
          {selected === undefined && <p className="muted">Non hai risposto. La risposta corretta è la <b>{LETTERS[q.c]}</b>.</p>}
          {q.p > 0
            ? <button className="btn soft sm" onClick={() => setPage(true)}><Icon n="book" size={18} />Perché? Rivedi sulla dispensa (pag. {q.p})</button>
            : <p className="muted">Nessuna pagina delle dispense abbinata a questa domanda.</p>}
          {q.n && <p className="muted note">Nota sulla fonte: {q.n.join('; ')}.</p>}
        </div>
      )}
      {page && <PageSheet page={q.p} onClose={() => setPage(false)} />}
    </article>
  )
}
