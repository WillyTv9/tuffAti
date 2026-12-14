import { useRef, useState } from 'react'
import { exportData, importData, resetData, update, useStore } from '../lib/store'
import { Confirm } from '../components/Sheet'
import { Icon } from '../components/Icons'

export default function Settings() {
  const { settings } = useStore()
  const [msg, setMsg] = useState('')
  const [rs, setRs] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const set = (k: keyof typeof settings, v: number, min: number, max: number) => update(s => ({ ...s, settings: { ...s.settings, [k]: Math.min(max, Math.max(min, v || min)) } }))
  const needed = Math.ceil((settings.passVote / 30) * settings.questions)
  const download = () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([exportData()], { type: 'application/json' }))
    a.download = `tuffati-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setMsg('Backup scaricato.')
  }
  return (
    <div className="page">
      <h1 className="h1">Impostazioni</h1>
      <section className="block">
        <h2 className="h2">Regole della simulazione</h2>
        <div className="form">
          <label>Numero di domande<input type="number" value={settings.questions} min={10} max={100} onChange={e => set('questions', +e.target.value, 10, 100)} /></label>
          <label>Tempo in minuti<input type="number" value={settings.minutes} min={5} max={180} onChange={e => set('minutes', +e.target.value, 5, 180)} /></label>
          <label>Voto minimo (su 30)<input type="number" value={settings.passVote} min={18} max={30} onChange={e => set('passVote', +e.target.value, 18, 30)} /></label>
        </div>
        <p className="muted">Con queste regole servono {needed} risposte giuste su {settings.questions}. I valori predefiniti (50 domande, 60 minuti, 27/30) seguono le linee guida FIN per l’esame di uscita; il tempo e la soglia possono cambiare da corso a corso.</p>
      </section>
      <section className="block">
        <h2 className="h2">Dati e backup</h2>
        <p className="muted">I progressi stanno solo su questo dispositivo. Scarica un backup per spostarli su un altro dispositivo.</p>
        <div className="row">
          <button className="btn soft" onClick={download}><Icon n="download" size={18} />Scarica backup</button>
          <button className="btn soft" onClick={() => file.current?.click()}>Importa backup</button>
          <button className="btn ghost danger-t" onClick={() => setRs(true)}>Azzera tutto</button>
        </div>
        <input ref={file} type="file" accept="application/json" hidden onChange={async e => { const f = e.target.files?.[0]; if (f) setMsg(importData(await f.text()) ? 'Backup importato.' : 'File non valido: serve un backup di Tuffati.'); e.target.value = '' }} />
        {msg && <p className="callout" role="status">{msg}</p>}
      </section>
      <section className="block">
        <h2 className="h2">Info</h2>
        <p className="muted">Tuffati è un progetto personale per studiare. Domande e dispense appartengono alla Federazione Italiana Nuoto – Settore Istruzione Tecnica. Tema chiaro e scuro seguono il sistema.</p>
      </section>
      {rs && <Confirm title="Azzerare tutti i dati?" text="Statistiche, preferiti e simulazioni verranno cancellati da questo dispositivo." ok="Azzera" danger onCancel={() => setRs(false)} onOk={() => { resetData(); setRs(false); setMsg('Dati azzerati.') }} />}
    </div>
  )
}
