<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { isAccepted, distance, shuffle } from '../utils/text.js'
import { speak, stop } from '../utils/speech.js'
import { addXP } from '../store.js'

const props = defineProps({
  exercises: { type: Array, required: true },
  title: { type: String, default: 'Luyện tập' },
  allowRetryWrong: { type: Boolean, default: true },
  showSkillBadge: { type: Boolean, default: false }
})

const emit = defineEmits(['complete'])

const SKILL_LABEL = {
  vocab: 'Từ vựng',
  grammar: 'Ngữ pháp',
  reading: 'Đọc hiểu',
  listening: 'Nghe',
  writing: 'Viết'
}

const queue = ref([])
const idx = ref(0)
const answered = ref(false)
const isCorrect = ref(false)
const almostMsg = ref('')
const selectedOption = ref(null)
const textInput = ref('')
const orderBank = ref([])
const orderPicked = ref([])
const results = ref([]) // { ex, ok }
const finished = ref(false)
const isRetryRound = ref(false)

const current = computed(() => queue.value[idx.value] || null)
const total = computed(() => queue.value.length)
const progressPct = computed(() => total.value ? Math.round((idx.value / total.value) * 100) : 0)

function init(list, retry = false) {
  stop()
  queue.value = list.map((ex, i) => ({ ...ex, _uid: i }))
  idx.value = 0
  results.value = []
  finished.value = false
  isRetryRound.value = retry
  resetQuestion()
}

function resetQuestion() {
  answered.value = false
  isCorrect.value = false
  almostMsg.value = ''
  selectedOption.value = null
  textInput.value = ''
  const q = current.value
  if (q?.type === 'order') {
    const words = Array.isArray(q.words) ? q.words : String(q.answer).split(/\s+/)
    // Ensure shuffled
    let arr = words.map((w, i) => ({ id: i, text: w, used: false }))
    if (arr.map(x => x.text).join(' ') === q.answer) arr = shuffle(arr)
    orderBank.value = arr
    orderPicked.value = []
  } else {
    orderBank.value = []
    orderPicked.value = []
  }
  if (q?.type === 'dictation') {
    setTimeout(() => speak(q.text), 200)
  }
}

watch(() => props.exercises, val => {
  if (val?.length) init(val, false)
}, { immediate: true })

function pickWord(item) {
  if (answered.value || item.used) return
  item.used = true
  orderPicked.value.push(item)
}

function unpickWord(pos) {
  if (answered.value) return
  const [item] = orderPicked.value.splice(pos, 1)
  if (item) item.used = false
}

function clearOrder() {
  if (answered.value) return
  orderPicked.value = []
  orderBank.value.forEach(x => { x.used = false })
}

const canCheck = computed(() => {
  const q = current.value
  if (!q || answered.value) return false
  if (q.type === 'mcq' || q.type === 'truefalse') return selectedOption.value !== null
  if (q.type === 'fill' || q.type === 'translate' || q.type === 'dictation') return textInput.value.trim().length > 0
  if (q.type === 'order') return orderPicked.value.length > 0
  return false
})

function canonicalAnswerText(q) {
  if (!q) return ''
  if (q.type === 'mcq') return q.options[q.answer]
  if (q.type === 'truefalse') return q.answer ? 'Đúng (True)' : 'Sai (False)'
  if (q.type === 'dictation') return q.text
  return q.answer
}

function check() {
  if (!canCheck.value) return
  const q = current.value
  let ok = false
  almostMsg.value = ''

  if (q.type === 'mcq') {
    ok = selectedOption.value === q.answer
  } else if (q.type === 'truefalse') {
    ok = selectedOption.value === q.answer
  } else if (q.type === 'fill' || q.type === 'translate') {
    const accepts = Array.isArray(q.accept) && q.accept.length ? q.accept : [q.answer]
    ok = isAccepted(textInput.value, accepts)
    if (!ok && distance(textInput.value, q.answer) <= 2) {
      almostMsg.value = 'Gần đúng rồi! Kiểm tra lại chính tả nhé.'
    }
  } else if (q.type === 'dictation') {
    ok = isAccepted(textInput.value, [q.text])
    if (!ok && distance(textInput.value, q.text) <= 2) {
      almostMsg.value = 'Rất sát rồi! Chú ý lại một vài ký tự.'
    }
  } else if (q.type === 'order') {
    const built = orderPicked.value.map(x => x.text).join(' ')
    ok = isAccepted(built, [q.answer])
  }

  answered.value = true
  isCorrect.value = ok
  results.value.push({ ex: q, ok })
  if (ok) addXP(2)
}

function next() {
  stop()
  if (idx.value + 1 < total.value) {
    idx.value++
    resetQuestion()
  } else {
    finished.value = true
    const score = scorePct.value
    if (!isRetryRound.value) {
      emit('complete', {
        score,
        correct: correctCount.value,
        total: total.value,
        results: results.value
      })
    }
  }
}

function onKey(e) {
  if (finished.value) return
  if (e.key === 'Enter') {
    const tag = document.activeElement?.tagName
    if (tag === 'TEXTAREA') return
    if (answered.value) { e.preventDefault(); next() }
    else if (canCheck.value) { e.preventDefault(); check() }
  }
}

onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => { window.removeEventListener('keydown', onKey); stop() })

const correctCount = computed(() => results.value.filter(r => r.ok).length)
const scorePct = computed(() => total.value ? Math.round((correctCount.value / total.value) * 100) : 0)
const wrongItems = computed(() => results.value.filter(r => !r.ok).map(r => r.ex))

const skillBreakdown = computed(() => {
  const map = {}
  for (const r of results.value) {
    const k = r.ex.skill || 'other'
    if (!map[k]) map[k] = { key: k, label: SKILL_LABEL[k] || k, ok: 0, total: 0 }
    map[k].total++
    if (r.ok) map[k].ok++
  }
  return Object.values(map)
})

function retryWrong() {
  init(wrongItems.value, true)
}

function restartAll() {
  init(props.exercises, false)
}
</script>

<template>
  <div class="card">
    <template v-if="!finished && current">
      <div class="row between mb">
        <div class="row">
          <b>{{ title }}</b>
          <span v-if="isRetryRound" class="pill" style="background:#fef3c7;color:#b45309">Làm lại câu sai</span>
          <span v-if="showSkillBadge && current.skill" class="pill">{{ SKILL_LABEL[current.skill] || current.skill }}</span>
        </div>
        <span class="muted small">Câu {{ idx + 1 }} / {{ total }}</span>
      </div>
      <div class="progress thin mb"><div :style="{ width: progressPct + '%' }"></div></div>

      <!-- MCQ -->
      <div v-if="current.type === 'mcq'" class="pop">
        <h3 class="mb">{{ current.question }}</h3>
        <div class="grid" style="gap:10px">
          <button
            v-for="(opt, i) in current.options"
            :key="i"
            class="opt-btn"
            :class="{
              selected: !answered && selectedOption === i,
              ok: answered && i === current.answer,
              bad: answered && selectedOption === i && i !== current.answer
            }"
            :disabled="answered"
            @click="selectedOption = i"
          >
            <span class="opt-key">{{ String.fromCharCode(65 + i) }}</span>
            <span>{{ opt }}</span>
          </button>
        </div>
      </div>

      <!-- TRUE / FALSE -->
      <div v-else-if="current.type === 'truefalse'" class="pop">
        <p class="muted small">Nhận định sau đúng hay sai?</p>
        <h3 class="mb">“{{ current.statement }}”</h3>
        <div class="grid grid-2" style="gap:12px">
          <button
            v-for="val in [true, false]"
            :key="String(val)"
            class="opt-btn"
            :class="{
              selected: !answered && selectedOption === val,
              ok: answered && val === current.answer,
              bad: answered && selectedOption === val && val !== current.answer
            }"
            :disabled="answered"
            @click="selectedOption = val"
          >
            <span class="opt-key">{{ val ? 'T' : 'F' }}</span>
            <span>{{ val ? 'Đúng (True)' : 'Sai (False)' }}</span>
          </button>
        </div>
      </div>

      <!-- FILL -->
      <div v-else-if="current.type === 'fill'" class="pop">
        <p class="muted small">Điền từ thích hợp vào chỗ trống:</p>
        <h3 class="mb">{{ current.question }}</h3>
        <p v-if="current.hint" class="muted small mb">💡 Gợi ý: {{ current.hint }}</p>
        <input
          v-model="textInput"
          class="input"
          :class="{ ok: answered && isCorrect, bad: answered && !isCorrect }"
          :disabled="answered"
          placeholder="Nhập đáp án..."
          autocomplete="off"
        />
      </div>

      <!-- TRANSLATE -->
      <div v-else-if="current.type === 'translate'" class="pop">
        <p class="muted small">Dịch câu sau sang tiếng Anh:</p>
        <h3 class="mb">🇻🇳 {{ current.vi }}</h3>
        <input
          v-model="textInput"
          class="input"
          :class="{ ok: answered && isCorrect, bad: answered && !isCorrect }"
          :disabled="answered"
          placeholder="Nhập câu tiếng Anh..."
          autocomplete="off"
        />
      </div>

      <!-- DICTATION -->
      <div v-else-if="current.type === 'dictation'" class="pop">
        <p class="muted small">Nghe và gõ lại chính xác câu tiếng Anh:</p>
        <div class="row mb mt">
          <button class="btn" @click="speak(current.text)">🔊 Nghe bình thường</button>
          <button class="btn ghost" @click="speak(current.text, { rate: 0.65 })">🐢 Nghe chậm</button>
        </div>
        <input
          v-model="textInput"
          class="input"
          :class="{ ok: answered && isCorrect, bad: answered && !isCorrect }"
          :disabled="answered"
          placeholder="Gõ câu bạn nghe được..."
          autocomplete="off"
        />
      </div>

      <!-- ORDER (Duolingo style) -->
      <div v-else-if="current.type === 'order'" class="pop">
        <p class="muted small">Sắp xếp các từ thành câu tiếng Anh đúng:</p>
        <h3 class="mb">🇻🇳 {{ current.vi }}</h3>
        <div class="order-box" :class="{ ok: answered && isCorrect, bad: answered && !isCorrect }">
          <span v-if="!orderPicked.length" class="muted small">Nhấn vào các từ bên dưới để ghép câu...</span>
          <button
            v-for="(w, i) in orderPicked"
            :key="w.id"
            class="word-chip picked"
            :disabled="answered"
            @click="unpickWord(i)"
          >{{ w.text }}</button>
        </div>
        <div class="row mt" style="gap:8px">
          <button
            v-for="w in orderBank"
            :key="w.id"
            class="word-chip"
            :class="{ used: w.used }"
            :disabled="answered || w.used"
            @click="pickWord(w)"
          >{{ w.text }}</button>
          <button v-if="orderPicked.length && !answered" class="btn ghost sm" @click="clearOrder">↺ Xóa hết</button>
        </div>
      </div>

      <!-- FEEDBACK -->
      <div v-if="answered" class="feedback" :class="isCorrect ? 'ok pop' : 'bad shake'">
        <b>{{ isCorrect ? '✅ Chính xác! (+2 XP)' : '❌ Chưa đúng rồi' }}</b>
        <p v-if="!isCorrect && almostMsg">{{ almostMsg }}</p>
        <p v-if="!isCorrect">Đáp án đúng: <strong>{{ canonicalAnswerText(current) }}</strong></p>
        <p v-if="current.explanation" class="small" style="margin-bottom:0">💡 {{ current.explanation }}</p>
      </div>

      <!-- ACTIONS -->
      <div class="row between mt">
        <span class="muted small">Phím <kbd>Enter</kbd> để kiểm tra / tiếp tục</span>
        <button v-if="!answered" class="btn" :disabled="!canCheck" @click="check">Kiểm tra</button>
        <button v-else class="btn ok" @click="next">
          {{ idx + 1 < total ? 'Câu tiếp theo →' : 'Xem kết quả 🏁' }}
        </button>
      </div>
    </template>

    <!-- SUMMARY -->
    <template v-else-if="finished">
      <div class="center pop">
        <div style="font-size:3rem">{{ scorePct >= 80 ? '🎉' : scorePct >= 70 ? '👍' : '💪' }}</div>
        <h2>Hoàn thành: {{ correctCount }} / {{ total }} câu đúng ({{ scorePct }}%)</h2>
        <p class="muted" v-if="isRetryRound">Bạn vừa ôn lại các câu làm sai. Tuyệt vời!</p>
        <p class="muted" v-else-if="scorePct >= 70">Bạn đã đạt yêu cầu của phần này!</p>
        <p class="muted" v-else>Cần đạt ít nhất 70% để hoàn thành phần này. Hãy làm lại câu sai hoặc thử lại nhé!</p>

        <div v-if="skillBreakdown.length > 1" class="grid grid-3 mt mb" style="text-align:left">
          <div v-for="s in skillBreakdown" :key="s.key" class="card" style="padding:12px">
            <div class="row between small">
              <b>{{ s.label }}</b>
              <span>{{ s.ok }}/{{ s.total }}</span>
            </div>
            <div class="progress thin mt" :class="{ ok: s.ok / s.total >= 0.7 }">
              <div :style="{ width: Math.round((s.ok / s.total) * 100) + '%' }"></div>
            </div>
          </div>
        </div>

        <div class="row mt" style="justify-content:center">
          <button v-if="allowRetryWrong && wrongItems.length" class="btn" @click="retryWrong">
            🔁 Làm lại {{ wrongItems.length }} câu sai
          </button>
          <button class="btn ghost" @click="restartAll">↺ Làm lại toàn bộ</button>
          <slot name="done-actions"></slot>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.opt-btn {
  display: flex; align-items: center; gap: 12px; width: 100%; text-align: left;
  padding: 12px 14px; border: 2px solid var(--line); border-radius: 12px; background: #fff; transition: .12s;
}
.opt-btn:hover:not(:disabled) { border-color: var(--primary); background: var(--primary-l); }
.opt-btn.selected { border-color: var(--primary); background: var(--primary-l); font-weight: 600; }
.opt-btn.ok { border-color: var(--ok); background: var(--ok-l); color: #14532d; font-weight: 700; }
.opt-btn.bad { border-color: var(--bad); background: var(--bad-l); color: #7f1d1d; }
.opt-key {
  width: 28px; height: 28px; border-radius: 8px; background: var(--bg);
  display: inline-flex; align-items: center; justify-content: center; font-weight: 700; flex-shrink: 0;
}
.order-box {
  min-height: 60px; padding: 10px; border: 2px dashed var(--line); border-radius: 12px;
  display: flex; flex-wrap: wrap; gap: 8px; align-items: center; background: var(--bg);
}
.order-box.ok { border-color: var(--ok); background: var(--ok-l); }
.order-box.bad { border-color: var(--bad); background: var(--bad-l); }
.word-chip {
  padding: 8px 14px; border-radius: 10px; border: 2px solid var(--line); background: #fff; font-weight: 600; transition: .12s;
}
.word-chip:hover:not(:disabled) { border-color: var(--primary); color: var(--primary); }
.word-chip.picked { border-color: var(--primary); background: var(--primary-l); color: var(--primary-d); }
.word-chip.used { opacity: .3; }
</style>
