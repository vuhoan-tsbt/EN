// Validate unit JSON files. Usage: node scripts/validate.mjs [file ...]
// Without arguments validates all files in src/data/units.
import fs from 'node:fs'
import path from 'node:path'

const dir = path.resolve('src/data/units')
let files = process.argv.slice(2)
if (!files.length) {
  files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => path.join(dir, f)) : []
}

const SKILLS = ['vocab', 'grammar', 'reading', 'listening', 'writing']
const TYPES = ['mcq', 'fill', 'truefalse', 'order', 'translate', 'dictation']
const norm = s => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[.!?,;:]+$/g, '').replace(/\s+/g, ' ').trim()
let totalErrors = 0

for (const file of files) {
  const errors = []
  const warn = []
  const err = m => errors.push(m)
  let u
  try {
    u = JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (e) {
    console.log(`✗ ${path.basename(file)}: invalid JSON – ${e.message}`)
    totalErrors++
    continue
  }
  const str = (v, name) => { if (typeof v !== 'string' || !v.trim()) err(`${name} must be a non-empty string`) }
  if (typeof u.id !== 'number') err('id must be a number')
  if (!['A1', 'A2', 'B1'].includes(u.level)) err('level invalid')
  str(u.title, 'title'); str(u.titleVi, 'titleVi')
  if (!Array.isArray(u.objectives) || u.objectives.length < 3) err('objectives: need >= 3')

  // vocabulary
  const v = u.vocabulary
  if (!Array.isArray(v)) err('vocabulary must be array')
  else {
    if (v.length < 20 || v.length > 30) err(`vocabulary count ${v.length} (need 20-30)`)
    const seen = new Set()
    v.forEach((w, i) => {
      for (const k of ['word', 'ipa', 'pos', 'meaning', 'example', 'exampleVi']) str(w[k], `vocabulary[${i}].${k}`)
      if (w.word && seen.has(w.word.toLowerCase())) err(`duplicate word "${w.word}"`)
      if (w.word) seen.add(w.word.toLowerCase())
      if (w.ipa && !/^\/.*\/$/.test(w.ipa)) err(`vocabulary[${i}].ipa must be wrapped in /.../`)
    })
  }

  // grammar
  const g = u.grammar || {}
  str(g.title, 'grammar.title'); str(g.intro, 'grammar.intro')
  if (!Array.isArray(g.sections) || g.sections.length < 2) err('grammar.sections need >= 2')
  else g.sections.forEach((s, i) => {
    str(s.heading, `grammar.sections[${i}].heading`); str(s.explanation, `grammar.sections[${i}].explanation`)
    if (!Array.isArray(s.examples) || !s.examples.length) err(`grammar.sections[${i}].examples required`)
    else s.examples.forEach((e, j) => { str(e.en, `grammar.sections[${i}].examples[${j}].en`); str(e.vi, `grammar.sections[${i}].examples[${j}].vi`) })
    if (s.table !== undefined && (!Array.isArray(s.table) || !s.table.every(r => Array.isArray(r)))) err(`grammar.sections[${i}].table must be array of arrays`)
  })
  if (!Array.isArray(g.tips) || !g.tips.length) err('grammar.tips required')

  // reading
  const r = u.reading || {}
  str(r.title, 'reading.title'); str(r.text, 'reading.text'); str(r.translation, 'reading.translation')
  if (r.text) {
    const wc = r.text.split(/\s+/).length
    const min = { A1: 100, A2: 160, B1: 230 }[u.level] || 100
    if (wc < min) err(`reading.text has ${wc} words (min ${min})`)
  }

  // listening
  const l = u.listening || {}
  str(l.title, 'listening.title'); str(l.context, 'listening.context')
  if (!Array.isArray(l.lines) || l.lines.length < 8) err('listening.lines need >= 8')
  else l.lines.forEach((ln, i) => {
    str(ln.speaker, `listening.lines[${i}].speaker`); str(ln.text, `listening.lines[${i}].text`)
    if (!['male', 'female'].includes(ln.gender)) err(`listening.lines[${i}].gender must be male|female`)
  })

  // writing
  const wr = u.writing || {}
  str(wr.prompt, 'writing.prompt'); str(wr.promptVi, 'writing.promptVi'); str(wr.sampleAnswer, 'writing.sampleAnswer')
  if (typeof wr.minWords !== 'number') err('writing.minWords must be number')
  if (!Array.isArray(wr.checklist) || !wr.checklist.length) err('writing.checklist required')
  if (!Array.isArray(wr.usefulPhrases) || !wr.usefulPhrases.length) err('writing.usefulPhrases required')

  // exercises
  const ex = u.exercises
  if (!Array.isArray(ex)) err('exercises must be array')
  else {
    if (ex.length < 40 || ex.length > 50) err(`exercises count ${ex.length} (need 40-50)`)
    const count = {}
    ex.forEach((e, i) => {
      const p = `exercises[${i}]`
      if (!TYPES.includes(e.type)) return err(`${p}.type invalid "${e.type}"`)
      if (!SKILLS.includes(e.skill)) err(`${p}.skill invalid "${e.skill}"`)
      count[e.skill] = (count[e.skill] || 0) + 1
      str(e.explanation, `${p}.explanation`)
      switch (e.type) {
        case 'mcq':
          str(e.question, `${p}.question`)
          if (!Array.isArray(e.options) || e.options.length !== 4) err(`${p}.options must have 4 items`)
          else if (new Set(e.options.map(norm)).size !== 4) err(`${p}.options duplicated`)
          if (!Number.isInteger(e.answer) || e.answer < 0 || e.answer > 3) err(`${p}.answer must be 0-3`)
          break
        case 'fill':
          str(e.question, `${p}.question`); str(e.answer, `${p}.answer`)
          if ((e.question || '').split('___').length !== 2) err(`${p}.question must contain "___" exactly once`)
          if (!Array.isArray(e.accept) || !e.accept.length) err(`${p}.accept required`)
          else if (!e.accept.map(norm).includes(norm(e.answer))) err(`${p}.accept must include answer`)
          break
        case 'truefalse':
          str(e.statement, `${p}.statement`)
          if (typeof e.answer !== 'boolean') err(`${p}.answer must be boolean`)
          break
        case 'order':
          str(e.vi, `${p}.vi`); str(e.answer, `${p}.answer`)
          if (!Array.isArray(e.words) || e.words.length < 3) err(`${p}.words need >= 3`)
          else {
            const a = [...e.words].sort().join(' ')
            const b = String(e.answer).split(/\s+/).sort().join(' ')
            if (a !== b) err(`${p}.words do not match answer tokens`)
            if (e.words.join(' ') === e.answer) warn.push(`${p}.words not shuffled`)
          }
          break
        case 'translate':
          str(e.vi, `${p}.vi`); str(e.answer, `${p}.answer`)
          if (!Array.isArray(e.accept) || !e.accept.length) err(`${p}.accept required`)
          else if (!e.accept.map(norm).includes(norm(e.answer))) err(`${p}.accept must include answer`)
          break
        case 'dictation':
          str(e.text, `${p}.text`)
          break
      }
    })
    const need = { vocab: 8, grammar: 10, reading: 6, listening: 6, writing: 5 }
    for (const [k, n] of Object.entries(need)) if ((count[k] || 0) < n) err(`skill "${k}" has ${count[k] || 0} exercises (min ${n})`)
  }

  if (errors.length) {
    totalErrors += errors.length
    console.log(`✗ ${path.basename(file)}: ${errors.length} error(s)`)
    errors.slice(0, 40).forEach(e => console.log('   - ' + e))
  } else {
    console.log(`✓ ${path.basename(file)}: OK (${u.vocabulary.length} words, ${u.exercises.length} exercises)`)
  }
  warn.forEach(w => console.log('   ! ' + w))
}
console.log(totalErrors ? `\n${totalErrors} error(s) total` : `\nAll ${files.length} file(s) valid`)
process.exit(totalErrors ? 1 : 0)
