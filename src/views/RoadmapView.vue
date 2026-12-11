<script setup>
import { ref, computed } from 'vue'
import { curriculum, levels } from '../data/curriculum.js'
import { store, isUnitDone, isUnitUnlocked, unitPercent } from '../store.js'

const filter = ref('ALL')

const visibleLevels = computed(() =>
  filter.value === 'ALL' ? levels : levels.filter(l => l.code === filter.value)
)

function unitsOf(code) {
  return curriculum.filter(u => u.level === code)
}
</script>

<template>
  <div>
    <div class="row between mb">
      <div>
        <h1>🗺️ Lộ trình học tiếng Anh A1 → B1</h1>
        <p class="muted" style="margin:0">30 bài học đầy đủ (~800 từ vựng, 1.350 câu bài tập 4 kỹ năng + ngữ pháp).</p>
      </div>
      <label class="row small" style="cursor:pointer">
        <input type="checkbox" v-model="store.settings.unlockAll" />
        <span>Mở khóa tự do tất cả bài</span>
      </label>
    </div>

    <div class="tabs">
      <button class="tab" :class="{ active: filter === 'ALL' }" @click="filter = 'ALL'">Tất cả (30)</button>
      <button v-for="lv in levels" :key="lv.code" class="tab" :class="{ active: filter === lv.code }" @click="filter = lv.code">
        {{ lv.code }} (10 bài)
      </button>
    </div>

    <div v-for="lv in visibleLevels" :key="lv.code" class="mb">
      <div class="row mb" style="margin-top:20px">
        <span class="pill" :class="lv.code">{{ lv.code }}</span>
        <h2 style="margin:0">{{ lv.name }}</h2>
      </div>
      <p class="muted small mb">{{ lv.desc }}</p>

      <div class="grid grid-2">
        <div
          v-for="u in unitsOf(lv.code)"
          :key="u.id"
          class="card unit-card"
          :class="{ locked: !isUnitUnlocked(u.id), done: isUnitDone(u.id) }"
        >
          <div class="row between">
            <div class="row">
              <span style="font-size:1.6rem">{{ u.icon }}</span>
              <div>
                <div class="small muted">Bài {{ u.id }} • {{ u.level }}</div>
                <h3 style="margin:0">{{ u.title }}</h3>
              </div>
            </div>
            <span v-if="isUnitDone(u.id)" class="pill ok">✓ Hoàn thành</span>
            <span v-else-if="!isUnitUnlocked(u.id)" class="pill">🔒 Khóa</span>
            <span v-else class="pill">{{ unitPercent(u.id) }}%</span>
          </div>

          <p class="small" style="margin:10px 0 4px"><b>{{ u.titleVi }}</b></p>
          <p class="small muted" style="margin:0 0 12px">Ngữ pháp: {{ u.grammar }}</p>

          <div class="progress thin mb" :class="{ ok: isUnitDone(u.id) }">
            <div :style="{ width: unitPercent(u.id) + '%' }"></div>
          </div>

          <div class="row between">
            <span class="small muted">25–30 từ • 45 câu hỏi</span>
            <RouterLink
              v-if="isUnitUnlocked(u.id)"
              :to="`/unit/${u.id}`"
              class="btn sm"
              :class="{ ghost: isUnitDone(u.id) }"
            >{{ isUnitDone(u.id) ? 'Ôn lại' : unitPercent(u.id) ? 'Học tiếp →' : 'Bắt đầu →' }}</RouterLink>
            <span v-else class="small muted">Hoàn thành Bài {{ u.id - 1 }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.unit-card { transition: .15s; }
.unit-card.locked { opacity: .6; }
.unit-card.done { border-color: #bbf7d0; }
</style>
