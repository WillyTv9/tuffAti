export const fmtTime = (sec: number) => {
  const s = Math.max(0, Math.round(sec)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60
  return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(r).padStart(2, '0')
}
export const fmtDate = (t: number) => new Date(t).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' })
export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)
export const voteOf = (correct: number, total: number) => Math.round((correct / total) * 30 * 10) / 10
