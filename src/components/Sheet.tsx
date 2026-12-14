import { useEffect, type ReactNode } from 'react'
import { Icon } from './Icons'

export function Sheet({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    const o = document.body.style.overflow; document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = o }
  }, [onClose])
  return (
    <div className="scrim" onClick={onClose}>
      <div className={'sheet' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}>
        <div className="sheet-h"><h3>{title}</h3><button className="icon-btn" onClick={onClose} aria-label="Chiudi"><Icon n="x" /></button></div>
        <div className="sheet-b">{children}</div>
      </div>
    </div>
  )
}

export function Confirm({ title, text, ok, cancel = 'Annulla', danger, onOk, onCancel }: { title: string; text: string; ok: string; cancel?: string; danger?: boolean; onOk: () => void; onCancel: () => void }) {
  return (
    <div className="scrim center" onClick={onCancel}>
      <div className="dialog" role="alertdialog" aria-label={title} onClick={e => e.stopPropagation()}>
        <h3>{title}</h3><p>{text}</p>
        <div className="row end"><button className="btn ghost" onClick={onCancel}>{cancel}</button><button className={'btn ' + (danger ? 'danger' : 'primary')} onClick={onOk}>{ok}</button></div>
      </div>
    </div>
  )
}
