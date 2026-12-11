<script setup>
import { computed } from 'vue'
import { curriculum, levels } from '../data/curriculum.js'
import { store, currentStreak, todayXP, dueWords, isUnitDone, isUnitUnlocked, unitPercent, wordStatus } from '../store.js'

const streak = computed(() => currentStreak())
const xpToday = computed(() => todayXP())
const due = computed(() => dueWords().length)

const completedUnits = computed(() => curriculum.filter(u => isUnitDone(u.id)).length)
const nextUnit = computed(() => curriculum.find(u => !isUnitDone(u.id) && isUnitUnlocked(u.id)) || curriculum[0])

const allWords = computed(() => Object.values(store.words))
const masteredWords = computed(() => allWords.value.filter(w => wordStatus(w) === 'mastered').length)
const learningWords = computed(() => allWords.value.filter(w => wordStatus(w) === 'learning').length)

function levelStats(code) {
  const list = curriculum.filter(u => u.level === code)
  const done = list.filter(u => isUnitDone(u.id)).length
  return { done, total: list.length, pct: Math.round((done / list.length) * 100) }
}
</script>

<template>
  <div>
    <!-- Hero -->
    <div class="card hero mb">
      <div class="row between">
        <div>
          <span class="pill" :class="nextUnit.level">Tiếp tục lộ trình • {{ nextUnit.level }}</span>
          <h1 class="mt" style="margin-top:10px">{{ nextUnit.icon }} Bài {{ nextUnit.id }}: {{ nextUnit.title }}</h1>
          <p class="muted">{{ nextUnit.titleVi }} — {{ nextUnit.grammar }}</p>
          <div class="row mt">
            <RouterLink :to="`/unit/${nextUnit.id}`" class="btn lg">Học ngay →</RouterLink>
            <RouterLink v-if="due" to="/review" class="btn ghost lg">🔁 Ôn tập {{ due }} từ đến hạn</RouterLink>
          </div>
        </div>
        <div class="hero-pct">
          <div class="big-num">{{ unitPercent(nextUnit.id) }}%</div>
          <div class="small muted">Bài hiện tại</div>
        </div>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-4 mb">
      <div class="card stat-box">
        <div class="stat-val">🔥 {{ streak }}</div>
        <div class="muted small">Chuỗi ngày học (kỷ lục: {{ store.streak.best }})</div>
      </div>
      <div class="card stat-box">
        <div class="stat-val">⚡ {{ xpToday }} / {{ store.settings.dailyGoal }}</div>
        <div class="muted small">XP hôm nay (tổng: {{ store.xp }})</div>
      </div>
      <div class="card stat-box">
        <div class="stat-val">📘 {{ completedUnits }} / {{ curriculum.length }}</div>
        <div class="muted small">Bài đã hoàn thành</div>
      </div>
      <div class="card stat-box">
        <div class="stat-val">🧠 {{ allWords.length }}</div>
        <div class="muted small">Từ đã gặp ({{ masteredWords }} thuộc, {{ learningWords }} đang học)</div>
      </div>
    </div>

    <!-- Level overview -->
    <div class="row between mb">
      <h2 style="margin:0">Lộ trình A1 → A2 → B1</h2>
      <RouterLink to="/roadmap" class="btn ghost sm">Xem toàn bộ 30 bài →</RouterLink>
    </div>
    <div class="grid grid-3 mb">
      <div v-for="lv in levels" :key="lv.code" class="card">
        <div class="row between mb">
          <span class="pill" :class="lv.code">{{ lv.code }}</span>
          <span class="small muted">{{ levelStats(lv.code).done }}/{{ levelStats(lv.code).total }} bài</span>
        </div>
        <h3>{{ lv.name }}</h3>
        <p class="small muted">{{ lv.desc }}</p>
        <div class="progress thin mt" :class="{ ok: levelStats(lv.code).pct === 100 }">
          <div :style="{ width: levelStats(lv.code).pct + '%', background: lv.color }"></div>
        </div>
      </div>
    </div>

    <!-- Method banner -->
    <div class="card row between">
      <div>
        <h3>🧭 Quy trình 6 bước chuẩn Quizlet + Duolingo + Cambridge</h3>
        <p class="muted small" style="margin:0">
          Từ vựng (Flashcards → Learn → Match) → Ngữ pháp → Đọc hiểu → Nghe & Chép chính tả → Viết → Kiểm tra tổng hợp + Ôn tập ngắt quãng (SRS).
        </p>
      </div>
      <RouterLink to="/guide" class="btn ghost sm">Xem phương pháp học</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.hero { background: linear-gradient(135deg, #ffffff 0%, #eef0ff 100%); border-color: #dbe1ff; }
.hero-pct { text-align: center; padding: 14px 22px; background: #fff; border-radius: 14px; border: 1px solid var(--line); }
.big-num { font-size: 2rem; font-weight: 800; color: var(--primary); }
.stat-box { padding: 16px; }
.stat-val { font-size: 1.45rem; font-weight: 800; margin-bottom: 4px; }
</style>
