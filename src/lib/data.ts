import raw from '../data/questions.json'
import sections from '../data/sections.json'

export type AreaId = 'scuola' | 'metodologia' | 'psico' | 'biofisiologia' | 'cultura' | 'attivita' | 'fitness'
export interface Q { id: number; a: AreaId; q: string; o: string[]; c: number; p: number; n?: string[] }
export interface Section { id: string; title: string; from: number; to: number }

export const QUESTIONS = raw as Q[]
export const BY_ID = new Map(QUESTIONS.map(q => [q.id, q]))
export const SECTIONS = sections as Section[]
export const TOTAL_PAGES = 386

export const AREAS: { id: AreaId; name: string; color: string }[] = [
  { id: 'scuola', name: 'La scuola nuoto', color: 'var(--c-violet)' },
  { id: 'metodologia', name: 'Metodologia', color: 'var(--c-pink)' },
  { id: 'psico', name: 'Psicopedagogia', color: 'var(--c-amber)' },
  { id: 'biofisiologia', name: 'Biofisiologia', color: 'var(--c-mint)' },
  { id: 'cultura', name: 'La cultura dell’acqua', color: 'var(--c-orange)' },
  { id: 'attivita', name: 'Attività speciali', color: 'var(--c-plum)' },
  { id: 'fitness', name: 'Fitness in acqua', color: 'var(--c-lime)' }
]
export const AREA = Object.fromEntries(AREAS.map(a => [a.id, a])) as Record<AreaId, (typeof AREAS)[number]>
export const AREA_COUNT = Object.fromEntries(AREAS.map(a => [a.id, QUESTIONS.filter(q => q.a === a.id).length])) as Record<AreaId, number>
export const LETTERS = ['A', 'B', 'C', 'D']

export const sectionOfPage = (p: number) => SECTIONS.find(s => p >= s.from && p <= s.to)
export const pageUrl = (p: number) => `${import.meta.env.BASE_URL}dispense/p${String(p).padStart(3, '0')}.webp`

export function shuffle<T>(a: T[]): T[] {
  const r = a.slice()
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] }
  return r
}
