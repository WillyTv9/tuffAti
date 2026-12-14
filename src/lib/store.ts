import { useSyncExternalStore } from 'react'
import type { AreaId } from './data'

export interface Stat { s: number; c: number; w: number; l: boolean } // viste, giuste, sbagliate, ultima corretta
export interface Settings { questions: number; minutes: number; passVote: number }
export interface ExamRun { id: string; startedAt: number; endsAt: number; qids: number[]; answers: Record<number, number>; flags: number[]; minutes: number; cur: number }
export interface ExamResult {
  id: string; date: number; total: number; correct: number; wrong: number; blank: number; seconds: number; minutes: number
  vote: number; passVote: number; passed: boolean; byArea: Partial<Record<AreaId, [number, number]>>; qids: number[]; answers: Record<number, number>
}
export interface State { stats: Record<number, Stat>; fav: number[]; exams: ExamResult[]; settings: Settings; run: ExamRun | null }

const KEY = 'tuffati:v1'
export const DEFAULTS: State = { stats: {}, fav: [], exams: [], settings: { questions: 50, minutes: 60, passVote: 27 }, run: null }

function load(): State {
  try {
    const r = localStorage.getItem(KEY)
    if (r) { const j = JSON.parse(r); return { ...DEFAULTS, ...j, settings: { ...DEFAULTS.settings, ...(j.settings || {}) } } }
  } catch { /* storage non disponibile */ }
  return structuredClone(DEFAULTS)
}

let state: State = load()
const subs = new Set<() => void>()
export const getState = () => state
export function update(fn: (s: State) => State) {
  state = fn(state)
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  subs.forEach(f => f())
}
export function useStore(): State {
  return useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, getState)
}

export const recordAnswer = (s: State, qid: number, ok: boolean): State => {
  const o = s.stats[qid] || { s: 0, c: 0, w: 0, l: false }
  return { ...s, stats: { ...s.stats, [qid]: { s: o.s + 1, c: o.c + (ok ? 1 : 0), w: o.w + (ok ? 0 : 1), l: ok } } }
}
export const toggleFav = (qid: number) => update(s => ({ ...s, fav: s.fav.includes(qid) ? s.fav.filter(x => x !== qid) : [...s.fav, qid] }))

export const exportData = () => JSON.stringify(state, null, 1)
export function importData(txt: string): boolean {
  try {
    const j = JSON.parse(txt)
    if (!j || typeof j !== 'object' || !j.stats || !j.settings) return false
    update(() => ({ ...DEFAULTS, ...j }))
    return true
  } catch { return false }
}
export const resetData = () => update(() => structuredClone(DEFAULTS))
