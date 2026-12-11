import { reactive, watch } from 'vue'
import { today } from './utils/text.js'

const KEY = 'englishpath-v1'
const DAY = 86400000

function defaults() {
  return {
    xp: 0,
    streak: { count: 0, last: null, best: 0 },
    history: {},          // { 'YYYY-MM-DD': xp }
    units: {},            // { [id]: { sections: { vocab: 80, ... }, test: 0, completedAt } }
    words: {},            // { 'id|word': { unit, word, interval, ease, due, reps, lapses, starred, seen } }
    writings: {},         // { [id]: text }
    settings: { voiceURI: '', rate: 0.9, unlockAll: false, dailyGoal: 50, autoplay: true }
  }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaults()
    const data = JSON.parse(raw)
    const d = defaults()
    return { ...d, ...data, settings: { ...d.settings, ...(data.settings || {}) }, streak: { ...d.streak, ...(data.streak || {}) } }
  } catch {
    return defaults()
  }
}

export const store = reactive(load())

watch(store, v => localStorage.setItem(KEY, JSON.stringify(v)), { deep: true })

// ---------- XP & streak ----------
export function addXP(n) {
  if (!n) return
  const t = today()
  store.xp += n
  store.history[t] = (store.history[t] || 0) + n
  if (store.streak.last !== t) {
    const y = new Date(Date.now() - DAY)
    const yest = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`
    store.streak.count = store.streak.last === yest ? store.streak.count + 1 : 1
    store.streak.last = t
    store.streak.best = Math.max(store.streak.best, store.streak.count)
  }
}

export function todayXP() {
  return store.history[today()] || 0
}

export function currentStreak() {
  const t = today()
  const y = new Date(Date.now() - DAY)
  const yest = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`
  return store.streak.last === t || store.streak.last === yest ? store.streak.count : 0
}

// ---------- Unit progress ----------
export const SECTIONS = [
  { key: 'vocab', label: 'Từ vựng', icon: '📚', pass: 80 },
  { key: 'grammar', label: 'Ngữ pháp', icon: '🧩', pass: 70 },
  { key: 'reading', label: 'Đọc hiểu', icon: '📖', pass: 70 },
  { key: 'listening', label: 'Nghe', icon: '🎧', pass: 70 },
  { key: 'writing', label: 'Viết', icon: '✍️', pass: 70 },
  { key: 'test', label: 'Kiểm tra tổng hợp', icon: '🏁', pass: 70 }
]

export function unitProgress(id) {
  if (!store.units[id]) store.units[id] = { sections: {}, test: 0 }
  return store.units[id]
}

export function sectionScore(id, key) {
  const u = store.units[id]
  if (!u) return 0
  return key === 'test' ? u.test || 0 : u.sections?.[key] || 0
}

export function isSectionDone(id, key) {
  const s = SECTIONS.find(s => s.key === key)
  return sectionScore(id, key) >= s.pass
}

export function recordSection(id, key, score) {
  const u = unitProgress(id)
  const before = isSectionDone(id, key)
  if (key === 'test') u.test = Math.max(u.test || 0, score)
  else u.sections[key] = Math.max(u.sections[key] || 0, score)
  const after = isSectionDone(id, key)
  if (!before && after) addXP(20)
  if (key === 'test' && after && !u.completedAt) u.completedAt = Date.now()
}

export function unitPercent(id) {
  const done = SECTIONS.filter(s => isSectionDone(id, s.key)).length
  return Math.round((done / SECTIONS.length) * 100)
}

export function isUnitDone(id) {
  return isSectionDone(id, 'test')
}

export function isUnitUnlocked(id) {
  if (store.settings.unlockAll || id === 1) return true
  return isUnitDone(id - 1)
}

// ---------- SRS (simplified SM-2, Anki-like) ----------
export function wordKey(unit, word) {
  return `${unit}|${word}`
}

export function addWordsToDeck(unit, vocab) {
  const now = Date.now()
  for (const w of vocab) {
    const k = wordKey(unit, w.word)
    if (!store.words[k]) store.words[k] = { unit, word: w.word, interval: 0, ease: 2.5, due: now, reps: 0, lapses: 0, starred: false }
  }
}

export function getWord(unit, word) {
  return store.words[wordKey(unit, word)]
}

export function toggleStar(unit, w) {
  const k = wordKey(unit, w.word)
  if (!store.words[k]) addWordsToDeck(unit, [w])
  store.words[k].starred = !store.words[k].starred
}

// grade: 0 = Again, 1 = Hard, 2 = Good, 3 = Easy
export function reviewWord(unit, word, grade) {
  const k = wordKey(unit, word)
  const c = store.words[k]
  if (!c) return
  const now = Date.now()
  if (grade === 0) {
    c.lapses++
    c.reps = 0
    c.interval = 0
    c.ease = Math.max(1.3, c.ease - 0.2)
    c.due = now + 60 * 1000 // 1 minute
  } else {
    if (c.reps === 0) c.interval = grade === 1 ? 0.5 : grade === 2 ? 1 : 3
    else if (c.reps === 1) c.interval = grade === 1 ? 2 : grade === 2 ? 3 : 6
    else c.interval = Math.round(c.interval * (grade === 1 ? 1.2 : grade === 2 ? c.ease : c.ease * 1.3) * 10) / 10
    if (grade === 1) c.ease = Math.max(1.3, c.ease - 0.15)
    if (grade === 3) c.ease += 0.15
    c.reps++
    c.due = now + c.interval * DAY
  }
  addXP(1)
}

// Quick update from quizzes: correct -> push forward a bit, wrong -> due now
export function nudgeWord(unit, word, correct) {
  const c = store.words[wordKey(unit, word)]
  if (!c) return
  if (!correct) { c.due = Date.now(); c.ease = Math.max(1.3, c.ease - 0.1) }
}

export function dueWords() {
  const now = Date.now()
  return Object.values(store.words).filter(w => w.due <= now)
}

export function wordStatus(c) {
  if (!c) return 'new'
  if (c.interval >= 21) return 'mastered'
  if (c.reps >= 1) return 'learning'
  return 'seen'
}

export function resetAll() {
  const s = store.settings
  Object.assign(store, defaults())
  store.settings = s
}
