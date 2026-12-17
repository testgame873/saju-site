// 로컬 저장 (Supabase 연결 전 임시). 키 이름은 나중에 서버로 옮길 때도 유지.
import { useEffect, useState } from 'react'
import { calcSaju, CITIES } from './engine/saju.js'

const KEY = 'saju.v1'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }
let state = { profiles: [], active: null, roast: '보통', yajasi: false, solarFix: true, ...load() }
const subs = new Set()
export function setStore(patch) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* 저장 불가 환경 */ }
  subs.forEach(f => f(state))
}
export function useStore() {
  const [s, set] = useState(state)
  useEffect(() => { subs.add(set); return () => subs.delete(set) }, [])
  return s
}

export function chartOf(p, s = state) {
  if (!p) return null
  const lon = (CITIES.find(c => c[0] === p.city) || CITIES[0])[1]
  return calcSaju({ y: +p.y, m: +p.m, d: +p.d, hour: p.noTime ? null : p.hour, minute: p.minute, calendar: p.calendar, leap: p.leap, gender: p.gender, lon, yajasi: s.yajasi, solarFix: s.solarFix })
}
export const activeProfile = (s = state) => s.profiles.find(p => p.id === s.active) || s.profiles[0] || null
