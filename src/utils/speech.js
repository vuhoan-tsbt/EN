// Text-to-speech using the browser's Web Speech API
import { store } from '../store.js'

let voices = []
function loadVoices() {
  if (!('speechSynthesis' in window)) return []
  voices = window.speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang))
  return voices
}
if ('speechSynthesis' in window) {
  loadVoices()
  window.speechSynthesis.onvoiceschanged = loadVoices
}

export const ttsSupported = () => 'speechSynthesis' in window

export function getVoices() {
  return voices.length ? voices : loadVoices()
}

const FEMALE = /female|woman|zira|susan|hazel|samantha|karen|moira|tessa|serena|victoria|fiona|libby|sonia|jenny|aria|emma|ava|allison|kate|google uk english female|google us english/i
const MALE = /male|man|david|mark|george|daniel|alex|fred|ryan|guy|brian|tom|arthur|oliver|google uk english male/i

function pickVoice(gender) {
  const list = getVoices()
  if (!list.length) return null
  const preferred = list.find(v => v.voiceURI === store.settings.voiceURI)
  if (!gender) return preferred || list[0]
  const re = gender === 'male' ? MALE : FEMALE
  const candidates = list.filter(v => re.test(v.name) && !(gender === 'female' && /\bmale\b/i.test(v.name) && !/female/i.test(v.name)))
  if (preferred && re.test(preferred.name)) return preferred
  return candidates[0] || preferred || list[0]
}

export function stop() {
  if (ttsSupported()) window.speechSynthesis.cancel()
}

export function speak(text, { rate, gender, onend } = {}) {
  return new Promise(resolve => {
    if (!ttsSupported() || !text) { onend?.(); return resolve() }
    const u = new SpeechSynthesisUtterance(text)
    const v = pickVoice(gender)
    if (v) { u.voice = v; u.lang = v.lang } else u.lang = 'en-US'
    u.rate = rate ?? store.settings.rate ?? 0.9
    if (gender === 'male') u.pitch = 0.9
    u.onend = () => { onend?.(); resolve() }
    u.onerror = () => { onend?.(); resolve() }
    window.speechSynthesis.speak(u)
  })
}

// Speak a sequence of lines; returns a controller with stop()
export function speakSequence(lines, { rate, onLine, onDone } = {}) {
  let stopped = false
  stop()
  ;(async () => {
    for (let i = 0; i < lines.length; i++) {
      if (stopped) return
      onLine?.(i)
      await speak(lines[i].text, { rate, gender: lines[i].gender })
      await new Promise(r => setTimeout(r, 250))
    }
    if (!stopped) onDone?.()
  })()
  return { stop() { stopped = true; stop() } }
}
