import { curriculum } from './curriculum.js'

// Lazy-load each unit's JSON (code splitting)
const modules = import.meta.glob('./units/unit-*.json')
const cache = {}

export function availableUnitIds() {
  return Object.keys(modules).map(p => Number(p.match(/unit-(\d+)/)[1])).sort((a, b) => a - b)
}

export async function loadUnit(id) {
  if (cache[id]) return cache[id]
  const path = `./units/unit-${String(id).padStart(2, '0')}.json`
  if (!modules[path]) return null
  const mod = await modules[path]()
  cache[id] = mod.default || mod
  return cache[id]
}

export async function loadAllUnits() {
  const ids = availableUnitIds()
  return Promise.all(ids.map(loadUnit))
}

export function unitMeta(id) {
  return curriculum.find(u => u.id === Number(id))
}
