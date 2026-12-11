<script setup>
import { ref, computed, onMounted } from 'vue'
import { loadAllUnits } from '../data/units.js'
import { getWord, toggleStar, wordStatus } from '../store.js'
import { speak } from '../utils/speech.js'

const loading = ref(true)
const all = ref([])
const q = ref('')
const levelFilter = ref('ALL')
const statusFilter = ref('ALL') // ALL | starred | mastered | learning | new

onMounted(async () => {
  const units = await loadAllUnits()
  const rows = []
  for (const u of units) {
    if (!u?.vocabulary) continue
    for (const w of u.vocabulary) {
      rows.push({ ...w, unit: u.id, level: u.level, unitTitle: u.title })
    }
  }
  all.value = rows
  loading.value = false
})

const filtered = computed(() => {
  const term = q.value.trim().toLowerCase()
  return all.value.filter(w => {
    if (levelFilter.value !== 'ALL' && w.level !== levelFilter.value) return false
    const c = getWord(w.unit, w.word)
    const st = wordStatus(c)
    if (statusFilter.value === 'starred' && !c?.starred) return false
    if (statusFilter.value === 'mastered' && st !== 'mastered') return false
    if (statusFilter.value === 'learning' && st !== 'learning') return false
    if (term && !w.word.toLowerCase().includes(term) && !w.meaning.toLowerCase().includes(term)) return false
    return true
  })
})

const STATUS_LABEL = { new: 'Chưa học', seen: 'Đã xem', learning: 'Đang nhớ', mastered: 'Thành thạo' }
</script>

<template>
  <div>
    <h1>📒 Sổ từ vựng ({{ all.length }} từ)</h1>
    <p class="muted mb">Tra cứu nhanh toàn bộ từ vựng từ A1 đến B1, nghe phát âm và lọc từ đã đánh dấu sao.</p>

    <div class="card mb">
      <div class="grid grid-3">
        <input v-model="q" class="input" placeholder="Tìm tiếng Anh hoặc nghĩa tiếng Việt..." />
        <select v-model="levelFilter" class="input">
          <option value="ALL">Tất cả cấp độ</option>
          <option value="A1">A1 – Sơ cấp</option>
          <option value="A2">A2 – Sơ trung cấp</option>
          <option value="B1">B1 – Trung cấp</option>
        </select>
        <select v-model="statusFilter" class="input">
          <option value="ALL">Mọi trạng thái</option>
          <option value="starred">★ Đã đánh dấu sao</option>
          <option value="learning">Đang học</option>
          <option value="mastered">Đã thành thạo</option>
        </select>
      </div>
      <div class="small muted mt">Hiển thị {{ filtered.length }} từ</div>
    </div>

    <div v-if="loading" class="card empty">Đang tải từ vựng...</div>
    <div v-else-if="!filtered.length" class="card empty">Không tìm thấy từ phù hợp.</div>
    <div v-else class="grid grid-2">
      <div v-for="w in filtered.slice(0, 120)" :key="`${w.unit}-${w.word}`" class="card" style="padding:14px">
        <div class="row between">
          <div class="row" style="gap:8px">
            <button class="icon-btn sm" @click="speak(w.word)">🔊</button>
            <b>{{ w.word }}</b>
            <span class="ipa small">{{ w.ipa }}</span>
          </div>
          <div class="row" style="gap:6px">
            <span class="pill" :class="w.level">Bài {{ w.unit }}</span>
            <span class="pill" :class="{ ok: wordStatus(getWord(w.unit, w.word)) === 'mastered' }">
              {{ STATUS_LABEL[wordStatus(getWord(w.unit, w.word))] }}
            </span>
            <button
              style="border:none;background:none;font-size:1.2rem;color:var(--warn)"
              @click="toggleStar(w.unit, w)"
            >{{ getWord(w.unit, w.word)?.starred ? '★' : '☆' }}</button>
          </div>
        </div>
        <div style="margin:6px 0;color:var(--primary-d);font-weight:600">{{ w.meaning }} <span class="muted small">({{ w.pos }})</span></div>
        <div class="small muted">{{ w.example }}</div>
      </div>
    </div>
    <p v-if="filtered.length > 120" class="center muted small mt">
      Đang hiển thị 120/{{ filtered.length }} từ đầu tiên. Hãy nhập từ khóa hoặc lọc theo cấp độ để xem thêm.
    </p>
  </div>
</template>
