<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { speak, stop } from '../utils/speech.js'
import { shuffle, sample, isAccepted, clozeSentence } from '../utils/text.js'
import { store, addWordsToDeck, getWord, toggleStar, nudgeWord, recordSection, addXP } from '../store.js'
import ExerciseRunner from './ExerciseRunner.vue'

const props = defineProps({ unit: { type: Object, required: true } })
const emit = defineEmits(['next-section'])

const mode = ref('list') // list | flashcard | learn | match | quiz
const vocab = computed(() => props.unit.vocabulary || [])
const vocabExercises = computed(() => (props.unit.exercises || []).filter(e => e.skill === 'vocab'))

onMounted(() => {
  addWordsToDeck(props.unit.id, vocab.value)
})
onUnmounted(() => stop())

function isStarred(w) {
  return !!getWord(props.unit.id, w.word)?.starred
}

// ---------- FLASHCARDS (Quizlet style) ----------
const fcList = ref([])
const fcIdx = ref(0)
const fcFlipped = ref(false)
const fcKnown = ref(0)
const fcStill = ref([])
const fcDone = ref(false)

function startFlashcards(list = vocab.value) {
  fcList.value = [...list]
  fcIdx.value = 0
  fcFlipped.value = false
  fcKnown.value = 0
  fcStill.value = []
  fcDone.value = false
  if (store.settings.autoplay && fcList.value[0]) speak(fcList.value[0].word)
}

const fcCard = computed(() => fcList.value[fcIdx.value])

function flipCard() {
  fcFlipped.value = !fcFlipped.value
}

function gradeCard(known) {
  if (!fcCard.value) return
  if (known) { fcKnown.value++; addXP(1) }
  else fcStill.value.push(fcCard.value)
  nudgeWord(props.unit.id, fcCard.value.word, known)

  if (fcIdx.value + 1 < fcList.value.length) {
    fcIdx.value++
    fcFlipped.value = false
    if (store.settings.autoplay && fcList.value[fcIdx.value]) speak(fcList.value[fcIdx.value].word)
  } else {
    fcDone.value = true
  }
}

function onKey(e) {
  if (mode.value !== 'flashcard' || fcDone.value) return
  if (e.code === 'Space') { e.preventDefault(); flipCard() }
  else if (e.key === 'ArrowRight') { e.preventDefault(); gradeCard(true) }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); gradeCard(false) }
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))

// ---------- LEARN MODE (Quizlet Learn adaptive mastery) ----------
// Each word needs stage 0 (MCQ) -> stage 1 (Type/Cloze) -> mastered (2)
const learnStages = ref({})
const learnCurrent = ref(null) // { wordObj, kind: 'mcq'|'type', prompt, sub, options, answer }
const learnAnswered = ref(false)
const learnOk = ref(false)
const learnInput = ref('')
const learnSelected = ref(null)

const learnMasteredCount = computed(() => vocab.value.filter(w => (learnStages.value[w.word] || 0) >= 2).length)
const learnFinished = computed(() => vocab.value.length > 0 && learnMasteredCount.value >= vocab.value.length)

function startLearn() {
  const s = {}
  vocab.value.forEach(w => { s[w.word] = 0 })
  learnStages.value = s
  nextLearnItem()
}

function nextLearnItem() {
  learnAnswered.value = false
  learnOk.value = false
  learnInput.value = ''
  learnSelected.value = null
  const remaining = vocab.value.filter(w => (learnStages.value[w.word] || 0) < 2)
  if (!remaining.length) {
    learnCurrent.value = null
    recordSection(props.unit.id, 'vocab', 90)
    return
  }
  const w = remaining[Math.floor(Math.random() * Math.min(remaining.length, 6))]
  const stage = learnStages.value[w.word] || 0
  if (stage === 0) {
    const distractors = sample(vocab.value, 3, [w]).map(x => x.meaning)
    const options = shuffle([w.meaning, ...distractors])
    learnCurrent.value = { wordObj: w, kind: 'mcq', prompt: w.word, sub: `${w.ipa} • ${w.pos}`, options, answer: w.meaning }
    if (store.settings.autoplay) speak(w.word)
  } else {
    const cloze = clozeSentence(w.example, w.word)
    learnCurrent.value = {
      wordObj: w,
      kind: 'type',
      prompt: w.meaning,
      sub: cloze ? `Điền từ vào câu: "${cloze}"` : `Từ loại: ${w.pos}`,
      answer: w.word
    }
  }
}

function answerLearnMcq(opt) {
  if (learnAnswered.value) return
  learnSelected.value = opt
  const ok = opt === learnCurrent.value.answer
  finishLearnStep(ok)
}

function answerLearnType() {
  if (learnAnswered.value || !learnInput.value.trim()) return
  const ok = isAccepted(learnInput.value, [learnCurrent.value.answer])
  finishLearnStep(ok)
}

function finishLearnStep(ok) {
  learnAnswered.value = true
  learnOk.value = ok
  const w = learnCurrent.value.wordObj
  if (ok) {
    learnStages.value[w.word] = (learnStages.value[w.word] || 0) + 1
    addXP(2)
  } else {
    learnStages.value[w.word] = 0
  }
  nudgeWord(props.unit.id, w.word, ok)
  speak(w.word)
}

// ---------- MATCH GAME (Quizlet Match) ----------
const matchTiles = ref([])
const matchFirst = ref(null)
const matchWrong = ref([])
const matchTime = ref(0)
const matchBest = ref(null)
const matchDone = ref(false)
let matchTimer = null

function startMatch() {
  clearInterval(matchTimer)
  const picked = shuffle(vocab.value).slice(0, Math.min(6, vocab.value.length))
  const tiles = []
  picked.forEach((w, i) => {
    tiles.push({ id: `e-${i}`, pair: i, side: 'en', text: w.word, matched: false })
    tiles.push({ id: `v-${i}`, pair: i, side: 'vi', text: w.meaning, matched: false })
  })
  matchTiles.value = shuffle(tiles)
  matchFirst.value = null
  matchWrong.value = []
  matchTime.value = 0
  matchDone.value = false
  matchTimer = setInterval(() => { matchTime.value = +(matchTime.value + 0.1).toFixed(1) }, 100)
}

function clickTile(tile) {
  if (tile.matched || matchWrong.value.length) return
  if (tile.side === 'en') speak(tile.text)
  if (!matchFirst.value) { matchFirst.value = tile; return }
  if (matchFirst.value.id === tile.id) { matchFirst.value = null; return }

  if (matchFirst.value.pair === tile.pair && matchFirst.value.side !== tile.side) {
    matchFirst.value.matched = true
    tile.matched = true
    matchFirst.value = null
    if (matchTiles.value.every(t => t.matched)) {
      clearInterval(matchTimer)
      matchDone.value = true
      addXP(10)
      if (!matchBest.value || matchTime.value < matchBest.value) matchBest.value = matchTime.value
    }
  } else {
    const a = matchFirst.value
    matchWrong.value = [a.id, tile.id]
    matchFirst.value = null
    setTimeout(() => { matchWrong.value = [] }, 450)
  }
}

onUnmounted(() => clearInterval(matchTimer))

function switchMode(m) {
  stop()
  clearInterval(matchTimer)
  mode.value = m
  if (m === 'flashcard') startFlashcards()
  if (m === 'learn') startLearn()
  if (m === 'match') startMatch()
}

function onQuizDone({ score }) {
  recordSection(props.unit.id, 'vocab', score)
}
</script>

<template>
  <div>
    <div class="tabs">
      <button class="tab" :class="{ active: mode === 'list' }" @click="switchMode('list')">📋 Danh sách ({{ vocab.length }})</button>
      <button class="tab" :class="{ active: mode === 'flashcard' }" @click="switchMode('flashcard')">🃏 Flashcards</button>
      <button class="tab" :class="{ active: mode === 'learn' }" @click="switchMode('learn')">🧠 Học chủ động (Learn)</button>
      <button class="tab" :class="{ active: mode === 'match' }" @click="switchMode('match')">⚡ Ghép cặp (Match)</button>
      <button class="tab" :class="{ active: mode === 'quiz' }" @click="switchMode('quiz')">✅ Bài tập từ vựng ({{ vocabExercises.length }})</button>
    </div>

    <!-- 1. LIST -->
    <div v-if="mode === 'list'">
      <div class="card mb row between">
        <div>
          <b>{{ vocab.length }} từ mới của bài này</b>
          <p class="muted small" style="margin:0">Nghe phát âm, đọc ví dụ, rồi chuyển sang <b>Flashcards → Learn → Bài tập</b> để nhớ sâu.</p>
        </div>
        <button class="btn sm" @click="switchMode('flashcard')">Học bằng Flashcards →</button>
      </div>
      <div class="grid grid-2">
        <div v-for="w in vocab" :key="w.word" class="card word-card">
          <div class="row between">
            <div class="row" style="gap:8px">
              <button class="icon-btn sm" @click="speak(w.word)" title="Nghe phát âm">🔊</button>
              <strong style="font-size:1.1rem">{{ w.word }}</strong>
              <span class="ipa small">{{ w.ipa }}</span>
              <span class="pill">{{ w.pos }}</span>
            </div>
            <button class="star-btn" :class="{ on: isStarred(w) }" @click="toggleStar(unit.id, w)" title="Đánh dấu từ khó">
              {{ isStarred(w) ? '★' : '☆' }}
            </button>
          </div>
          <div style="margin:8px 0;font-weight:600;color:var(--primary-d)">{{ w.meaning }}</div>
          <div class="example-box">
            <div class="row" style="gap:6px;align-items:flex-start">
              <button class="icon-btn sm" style="width:24px;height:24px;font-size:.7rem" @click="speak(w.example)">▶</button>
              <div>
                <div class="small">{{ w.example }}</div>
                <div class="small muted">{{ w.exampleVi }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 2. FLASHCARDS -->
    <div v-else-if="mode === 'flashcard'" class="card">
      <template v-if="!fcDone && fcCard">
        <div class="row between mb">
          <span class="muted small">Thẻ {{ fcIdx + 1 }} / {{ fcList.length }} (Đã thuộc: {{ fcKnown }})</span>
          <div class="row">
            <button class="btn ghost sm" @click="startFlashcards(shuffle(vocab))">🔀 Xáo trộn</button>
            <button class="icon-btn sm" @click="speak(fcCard.word)">🔊</button>
          </div>
        </div>
        <div class="progress thin mb"><div :style="{ width: Math.round((fcIdx / fcList.length) * 100) + '%' }"></div></div>

        <div class="flashcard" :class="{ flipped: fcFlipped }" @click="flipCard">
          <div class="fc-face fc-front">
            <span class="pill mb">{{ fcCard.pos }}</span>
            <div class="fc-word">{{ fcCard.word }}</div>
            <div class="ipa">{{ fcCard.ipa }}</div>
            <p class="muted small mt">Nhấn vào thẻ (hoặc <kbd>Space</kbd>) để lật</p>
          </div>
          <div class="fc-face fc-back">
            <div class="fc-meaning">{{ fcCard.meaning }}</div>
            <div class="mt">{{ fcCard.example }}</div>
            <div class="muted small">{{ fcCard.exampleVi }}</div>
            <button class="btn ghost sm mt" @click.stop="speak(fcCard.example)">🔊 Nghe ví dụ</button>
          </div>
        </div>

        <div class="row mt" style="justify-content:center;gap:14px">
          <button class="btn bad" @click="gradeCard(false)">← Chưa thuộc (Học lại)</button>
          <button class="btn ok" @click="gradeCard(true)">Đã thuộc →</button>
        </div>
      </template>

      <div v-else class="center pop">
        <div style="font-size:3rem">🃏</div>
        <h2>Xong lượt Flashcards!</h2>
        <p class="muted">Đã thuộc {{ fcKnown }} / {{ fcList.length }} từ.</p>
        <div class="row mt" style="justify-content:center">
          <button v-if="fcStill.length" class="btn" @click="startFlashcards(fcStill)">🔁 Ôn lại {{ fcStill.length }} từ chưa thuộc</button>
          <button class="btn ghost" @click="startFlashcards(vocab)">↺ Học lại tất cả</button>
          <button class="btn ok" @click="switchMode('learn')">Chuyển sang chế độ Learn →</button>
        </div>
      </div>
    </div>

    <!-- 3. LEARN (Quizlet Learn) -->
    <div v-else-if="mode === 'learn'" class="card">
      <template v-if="!learnFinished && learnCurrent">
        <div class="row between mb">
          <b>Chế độ Learn (Ghi nhớ chủ động)</b>
          <span class="muted small">Thành thạo: {{ learnMasteredCount }} / {{ vocab.length }} từ</span>
        </div>
        <div class="progress ok thin mb"><div :style="{ width: Math.round((learnMasteredCount / vocab.length) * 100) + '%' }"></div></div>

        <div v-if="learnCurrent.kind === 'mcq'" class="pop">
          <p class="muted small">Chọn nghĩa tiếng Việt đúng:</p>
          <div class="row mb">
            <h2 style="margin:0">{{ learnCurrent.prompt }}</h2>
            <button class="icon-btn sm" @click="speak(learnCurrent.wordObj.word)">🔊</button>
          </div>
          <p class="muted small mb">{{ learnCurrent.sub }}</p>
          <div class="grid grid-2">
            <button
              v-for="opt in learnCurrent.options"
              :key="opt"
              class="learn-opt"
              :class="{
                ok: learnAnswered && opt === learnCurrent.answer,
                bad: learnAnswered && learnSelected === opt && opt !== learnCurrent.answer
              }"
              :disabled="learnAnswered"
              @click="answerLearnMcq(opt)"
            >{{ opt }}</button>
          </div>
        </div>

        <div v-else class="pop">
          <p class="muted small">Gõ từ tiếng Anh tương ứng:</p>
          <h2 class="mb">🇻🇳 {{ learnCurrent.prompt }}</h2>
          <p class="muted small mb">{{ learnCurrent.sub }}</p>
          <form @submit.prevent="learnAnswered ? nextLearnItem() : answerLearnType()">
            <input
              v-model="learnInput"
              class="input"
              :class="{ ok: learnAnswered && learnOk, bad: learnAnswered && !learnOk }"
              :disabled="learnAnswered"
              placeholder="Gõ từ tiếng Anh..."
              autocomplete="off"
            />
            <div class="row mt" style="justify-content:flex-end">
              <button v-if="!learnAnswered" type="submit" class="btn" :disabled="!learnInput.trim()">Kiểm tra</button>
            </div>
          </form>
        </div>

        <div v-if="learnAnswered" class="feedback" :class="learnOk ? 'ok pop' : 'bad shake'">
          <b>{{ learnOk ? '✅ Chính xác! (+2 XP)' : `❌ Đáp án đúng: ${learnCurrent.wordObj.word} (${learnCurrent.wordObj.meaning})` }}</b>
          <div class="small">{{ learnCurrent.wordObj.example }} — {{ learnCurrent.wordObj.exampleVi }}</div>
        </div>
        <div v-if="learnAnswered" class="row mt" style="justify-content:flex-end">
          <button class="btn ok" @click="nextLearnItem">Tiếp tục →</button>
        </div>
      </template>

      <div v-else class="center pop">
        <div style="font-size:3rem">🏆</div>
        <h2>Xuất sắc! Bạn đã thành thạo toàn bộ {{ vocab.length }} từ!</h2>
        <p class="muted">Tiếp tục làm bài tập từ vựng hoặc thử tốc độ với chế độ Match.</p>
        <div class="row mt" style="justify-content:center">
          <button class="btn ghost" @click="startLearn">↺ Luyện lại</button>
          <button class="btn" @click="switchMode('quiz')">Làm bài tập từ vựng →</button>
        </div>
      </div>
    </div>

    <!-- 4. MATCH GAME -->
    <div v-else-if="mode === 'match'" class="card">
      <div class="row between mb">
        <b>⚡ Ghép cặp tiếng Anh – tiếng Việt</b>
        <div class="row">
          <span class="pill">⏱️ {{ matchTime.toFixed(1) }}s</span>
          <span v-if="matchBest" class="pill ok">Kỷ lục: {{ matchBest.toFixed(1) }}s</span>
          <button class="btn ghost sm" @click="startMatch">🔀 Ván mới</button>
        </div>
      </div>
      <div v-if="!matchDone" class="match-grid">
        <button
          v-for="t in matchTiles"
          :key="t.id"
          class="match-tile"
          :class="{
            selected: matchFirst?.id === t.id,
            matched: t.matched,
            wrong: matchWrong.includes(t.id)
          }"
          :disabled="t.matched"
          @click="clickTile(t)"
        >{{ t.text }}</button>
      </div>
      <div v-else class="center pop">
        <div style="font-size:3rem">⚡</div>
        <h2>Hoàn thành trong {{ matchTime.toFixed(1) }} giây! (+10 XP)</h2>
        <div class="row mt" style="justify-content:center">
          <button class="btn" @click="startMatch">Chơi ván mới (từ ngẫu nhiên)</button>
          <button class="btn ok" @click="switchMode('quiz')">Làm bài tập từ vựng →</button>
        </div>
      </div>
    </div>

    <!-- 5. UNIT VOCAB EXERCISES -->
    <ExerciseRunner
      v-else
      :exercises="vocabExercises"
      title="Bài tập Từ vựng"
      @complete="onQuizDone"
    >
      <template #done-actions>
        <button class="btn ok" @click="emit('next-section')">Sang phần Ngữ pháp →</button>
      </template>
    </ExerciseRunner>
  </div>
</template>

<style scoped>
.word-card { padding: 16px; }
.star-btn { border: none; background: none; font-size: 1.35rem; color: var(--muted); }
.star-btn.on { color: var(--warn); }
.example-box { background: var(--bg); padding: 8px 10px; border-radius: 10px; }

.flashcard {
  position: relative; min-height: 240px; cursor: pointer; perspective: 1000px; user-select: none;
}
.fc-face {
  position: absolute; inset: 0; backface-visibility: hidden; transition: transform .45s;
  border: 2px solid var(--line); border-radius: 16px; padding: 28px; background: #fff;
  display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
  box-shadow: var(--shadow);
}
.fc-back { transform: rotateY(180deg); background: var(--primary-l); border-color: var(--primary); }
.flashcard.flipped .fc-front { transform: rotateY(180deg); }
.flashcard.flipped .fc-back { transform: rotateY(360deg); }
.fc-word { font-size: 2rem; font-weight: 800; color: var(--text); }
.fc-meaning { font-size: 1.6rem; font-weight: 800; color: var(--primary-d); }

.learn-opt {
  padding: 14px 16px; border: 2px solid var(--line); border-radius: 12px; background: #fff; text-align: left; font-weight: 600;
}
.learn-opt:hover:not(:disabled) { border-color: var(--primary); background: var(--primary-l); }
.learn-opt.ok { border-color: var(--ok); background: var(--ok-l); color: #14532d; }
.learn-opt.bad { border-color: var(--bad); background: var(--bad-l); color: #7f1d1d; }

.match-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
.match-tile {
  min-height: 74px; padding: 10px; border: 2px solid var(--line); border-radius: 12px;
  background: #fff; font-weight: 600; transition: .15s;
}
.match-tile:hover:not(:disabled) { border-color: var(--primary); }
.match-tile.selected { border-color: var(--primary); background: var(--primary-l); color: var(--primary-d); }
.match-tile.matched { opacity: 0; pointer-events: none; transform: scale(.85); }
.match-tile.wrong { border-color: var(--bad); background: var(--bad-l); animation: shake .3s; }
</style>
