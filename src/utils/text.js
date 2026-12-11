// Text helpers
export function normalize(s) {
  return String(s ?? '')
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[.!?,;:"]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// Expand common contractions so "I'm" == "I am"
const CONTRACTIONS = [
  [/\bi'm\b/g, 'i am'], [/\byou're\b/g, 'you are'], [/\bwe're\b/g, 'we are'], [/\bthey're\b/g, 'they are'],
  [/\bhe's\b/g, 'he is'], [/\bshe's\b/g, 'she is'], [/\bit's\b/g, 'it is'], [/\bthat's\b/g, 'that is'],
  [/\bwhat's\b/g, 'what is'], [/\bwhere's\b/g, 'where is'], [/\bwho's\b/g, 'who is'], [/\bthere's\b/g, 'there is'],
  [/\bisn't\b/g, 'is not'], [/\baren't\b/g, 'are not'], [/\bwasn't\b/g, 'was not'], [/\bweren't\b/g, 'were not'],
  [/\bdon't\b/g, 'do not'], [/\bdoesn't\b/g, 'does not'], [/\bdidn't\b/g, 'did not'], [/\bcan't\b/g, 'cannot'],
  [/\bcan not\b/g, 'cannot'], [/\bwon't\b/g, 'will not'], [/\bwouldn't\b/g, 'would not'], [/\bshouldn't\b/g, 'should not'],
  [/\bhaven't\b/g, 'have not'], [/\bhasn't\b/g, 'has not'], [/\bhadn't\b/g, 'had not'], [/\bmustn't\b/g, 'must not'],
  [/\bcouldn't\b/g, 'could not'], [/\bi've\b/g, 'i have'], [/\byou've\b/g, 'you have'], [/\bwe've\b/g, 'we have'],
  [/\bthey've\b/g, 'they have'], [/\bi'll\b/g, 'i will'], [/\byou'll\b/g, 'you will'], [/\bhe'll\b/g, 'he will'],
  [/\bshe'll\b/g, 'she will'], [/\bwe'll\b/g, 'we will'], [/\bthey'll\b/g, 'they will'], [/\bit'll\b/g, 'it will'],
  [/\bi'd\b/g, 'i would'], [/\byou'd\b/g, 'you would'], [/\bhe'd\b/g, 'he would'], [/\bshe'd\b/g, 'she would'],
  [/\bwe'd\b/g, 'we would'], [/\bthey'd\b/g, 'they would'], [/\blet's\b/g, 'let us']
]
export function canonical(s) {
  let t = normalize(s)
  for (const [re, rep] of CONTRACTIONS) t = t.replace(re, rep)
  return t
}

export function isAccepted(input, answers) {
  const c = canonical(input)
  if (!c) return false
  return answers.filter(Boolean).some(a => canonical(a) === c)
}

// Levenshtein distance for "almost correct" feedback
export function distance(a, b) {
  a = normalize(a); b = normalize(b)
  const m = a.length, n = b.length
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)])
  for (let j = 1; j <= n; j++) d[0][j] = j
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[m][n]
}

export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function sample(arr, n, exclude = []) {
  return shuffle(arr.filter(x => !exclude.includes(x))).slice(0, n)
}

export function wordCount(s) {
  return String(s || '').trim().split(/\s+/).filter(Boolean).length
}

export function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Blank out a word inside an example sentence (for cloze questions)
export function clozeSentence(sentence, word) {
  const base = word.toLowerCase().split(' ')[0].replace(/[^a-z']/g, '')
  if (!base) return null
  const stem = base.length > 4 ? base.slice(0, base.length - (base.endsWith('e') ? 1 : 0)) : base
  const re = new RegExp(`\\b(${escapeRe(word)}|${escapeRe(stem)}[a-z]*)\\b`, 'i')
  if (!re.test(sentence)) return null
  return sentence.replace(re, '_____')
}
function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') }
