import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Sheet } from './Sheet'
import { Icon } from './Icons'
import { TOTAL_PAGES, pageUrl, sectionOfPage } from '../lib/data'

/** Mostra la pagina delle dispense suggerita per una domanda */
export function PageSheet({ page, onClose }: { page: number; onClose: () => void }) {
  const [p, setP] = useState(page)
  const sec = sectionOfPage(p)
  return (
    <Sheet title={sec ? sec.title : 'Dispense'} onClose={onClose} wide>
      <div className="pg-bar">
        <button className="icon-btn" disabled={p <= 1} onClick={() => setP(p - 1)} aria-label="Pagina precedente"><Icon n="left" /></button>
        <span>Pagina {p} di {TOTAL_PAGES}</span>
        <button className="icon-btn" disabled={p >= TOTAL_PAGES} onClick={() => setP(p + 1)} aria-label="Pagina successiva"><Icon n="right" /></button>
        <Link className="btn ghost sm" to={`/dispense/${p}`} onClick={onClose}>Apri nelle dispense</Link>
      </div>
      <img className="pg-img" src={pageUrl(p)} alt={`Dispense, pagina ${p}`} />
    </Sheet>
  )
}
