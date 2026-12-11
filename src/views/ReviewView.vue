<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { loadUnit } from '../data/units.js'
import { store, dueWords, reviewWord } from '../store.js'
import { speak, stop } from '../utils/speech.js'

const loading = ref(true)
const queue = ref([]) // enriched { ...card, detail }
const idx = ref(0)
const flipped = ref(false)
const doneCount = ref(0)

const current = computed(() => queue.value[idx.value] || null)

async function buildQueue() {
  loading.value = true
  const due = dueWords().sort((a, b) => a.due - b.due).slice(0, 30)
  const unitIds = [...new Set(due.map(w => w.unit))]
  const loaded = {}
  await Promise.all(unitIds.map(async id => { loaded[id] = await loadUnit(id) }))

  queue.value = due.map(card => {
    const u = loaded[card.unit]
    const detail = u?.vocabulary?.find(v => v.word === card.word)
    return detail ? { ...card, detail, level: u.level } : null
  }).filter(Boolean)

  idx.value = 0
  flipped.value = false
  doneCount.value = 0
  loading.value = false
  if (store.settings.autoplay && queue.value[0]) speak(queue.value[0].detail.word)
}

function grade(g) {
  const item = current.value
  if (!item) return
  reviewWord(item.unit, item.word, g)
  doneCount.value++
  if (g === 0) {
    // Re-insert soon in session (Anki style)
    queue.value.push({ ...item })
  }
  idx.value++
  flipped.value = false
  if (store.settings.autoplay && current.value) speak(current.value.detail.word)
}

function onKey(e) {
  if (!current.value) return
  if (e.code === 'Space') { e.preventDefault(); flipped.value = !flipped.value }
  if (!flipped.value) return
  if (e.key === '1') grade(0)
  else if (e.key === '2') grade(1)
  else if (e.key === '3') grade(2)
  else if (e.key === '4') grade(3)
}

onMounted(() => { buildQueue(); window.addEventListener('keydown', onKey) })
onUnmounted(() => { window.removeEventListener('keydown', onKey); stop() })
</script>

<template>
  <div>
    <h1>🔁 Ôn tập ngắt quãng (Spaced Repetition)</h1>
    <p class="muted mb">Thuật toán SM-2 (giống Anki & Quizlet) tự động nhắc lại từ đúng lúc bạn sắp quên.</p>

    <div v-if="loading" class="card empty">Đang chuẩn bị thẻ ôn tập...</div>

    <div v-else-if="!queue.length" class="card empty">
      <div style="font-size:3rem">🎉</div>
      <h2>Tuyệt vời! Không còn từ nào đến hạn ôn hôm nay.</h2>
      <p class="muted">Hãy học thêm bài mới trong lộ trình để thêm từ vào bộ thẻ SRS.</p>
      <RouterLink to="/roadmap" class="btn mt">Đi tới Lộ trình →</RouterLink>
    </div>

    <div v-else-if="!current" class="card center pop">
      <div style="font-size:3rem">🏆</div>
      <h2>Hoàn thành phiên ôn tập!</h2>
      <p class="muted">Bạn đã ôn xong {{ doneCount }} lượt thẻ (+{{ doneCount }} XP).</p>
      <div class="row mt" style="justify-content:center">
        <button class="btn" @click="buildQueue">Kiểm tra thẻ đến hạn khác</button>
        <RouterLink to="/roadmap" class="btn ghost">Về Lộ trình</RouterLink>
      </div>
    </div>

    <div v-else class="card">
      <div class="row between mb">
        <div class="row">
          <span class="pill" :class="current.level">Bài {{ current.unit }} • {{ current.level }}</span>
          <span class="pill">{{ current.detail.pos }}</span>
        </div>
        <span class="muted small">Còn lại: {{ queue.length - idx }} thẻ</span>
      </div>
      <div class="progress thin mb"><div :style="{ width: Math.round((idx / queue.length) * 100) + '%' }"></div></div>

      <div class="srs-card" @click="flipped = !flipped">
        <div class="row" style="justify-content:center">
          <div style="font-size:2rem;font-weight:800">{{ current.detail.word }}</div>
          <button class="icon-btn sm" @click.stop="speak(current.detail.word)">🔊</button>
        </div>
        <div class="ipa">{{ current.detail.ipa }}</div>

        <div v-if="flipped" class="srs-answer pop mt">
          <div style="font-size:1.45rem;font-weight:800;color:var(--primary-d)">{{ current.detail.meaning }}</div>
          <div class="mt">{{ current.detail.example }}</div>
          <div class="muted small">{{ current.detail.exampleVi }}</div>
          <button class="btn ghost sm mt" @click.stop="speak(current.detail.example)">🔊 Nghe ví dụ</button>
        </div>
        <p v-else class="muted small mt">Nhấn vào thẻ hoặc <kbd>Space</kbd> để xem đáp án</p>
      </div>

      <div v-if="!flipped" class="center mt">
        <button class="btn lg" @click="flipped = true">Hiện đáp án</button>
      </div>
      <div v-else class="grid grid-4 mt">
        <button class="btn bad" @click="grade(0)">1 • Quên<br><small style="font-weight:400">Học lại ngay</small></button>
        <button class="btn" style="background:#f59e0b" @click="grade(1)">2 • Khó<br><small style="font-weight:400">Ôn sớm</small></button>
        <button class="btn ok" @click="grade(2)">3 • Nhớ<br><small style="font-weight:400">Đúng lịch</small></button>
        <button class="btn" @click="grade(3)">4 • Rất dễ<br><small style="font-weight:400">Giãn lâu hơn</small></button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.srs-card {
  min-height: 240px; padding: 28px; border: 2px solid var(--line); border-radius: 16px;
  text-align: center; display: flex; flex-direction: column; justify-content: center; cursor: pointer;
  background: var(--bg);
}
.srs-answer { border-top: 1px solid var(--line); padding-top: 16px; }
</style>
