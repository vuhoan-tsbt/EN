<script setup>
import { ref, onMounted } from 'vue'
import { loadUnit, unitMeta } from '../data/units.js'
import { SECTIONS, sectionScore, isSectionDone, unitPercent, addWordsToDeck } from '../store.js'

const props = defineProps({ id: [String, Number] })
const unit = ref(null)
const loading = ref(true)
const meta = unitMeta(props.id)

onMounted(async () => {
  unit.value = await loadUnit(Number(props.id))
  if (unit.value?.vocabulary) addWordsToDeck(unit.value.id, unit.value.vocabulary)
  loading.value = false
})

function countFor(key) {
  if (!unit.value) return ''
  if (key === 'vocab') return `${unit.value.vocabulary.length} từ mới + 10 câu`
  if (key === 'test') return `${unit.value.exercises.length} câu tổng hợp`
  const n = unit.value.exercises.filter(e => e.skill === key).length
  return `${n} câu bài tập`
}
</script>

<template>
  <div>
    <RouterLink to="/roadmap" class="back">← Quay lại Lộ trình</RouterLink>

    <div v-if="loading" class="card empty">Đang tải bài học...</div>
    <div v-else-if="!unit" class="card empty">Không tìm thấy nội dung bài {{ id }}.</div>
    <template v-else>
      <div class="card mb">
        <div class="row between">
          <div>
            <span class="pill" :class="unit.level">Bài {{ unit.id }} • {{ unit.level }}</span>
            <h1 class="mt" style="margin-top:8px">{{ meta?.icon }} {{ unit.title }}</h1>
            <p class="muted">{{ unit.titleVi }}</p>
          </div>
          <div class="center" style="min-width:110px">
            <div style="font-size:1.7rem;font-weight:800;color:var(--primary)">{{ unitPercent(unit.id) }}%</div>
            <div class="small muted">Tiến độ bài</div>
          </div>
        </div>

        <div class="progress thin mt mb" :class="{ ok: unitPercent(unit.id) === 100 }">
          <div :style="{ width: unitPercent(unit.id) + '%' }"></div>
        </div>

        <div>
          <b class="small">🎯 Sau bài học này bạn có thể:</b>
          <ul class="small" style="margin:6px 0 0;padding-left:20px">
            <li v-for="(obj, i) in unit.objectives" :key="i">{{ obj }}</li>
          </ul>
        </div>
      </div>

      <h2 class="mb">6 bước hoàn thành bài học</h2>
      <div class="grid grid-2">
        <RouterLink
          v-for="(s, idx) in SECTIONS"
          :key="s.key"
          :to="`/unit/${unit.id}/${s.key}`"
          class="card step-card"
          :class="{ done: isSectionDone(unit.id, s.key) }"
        >
          <div class="row between">
            <div class="row">
              <span class="step-num">{{ idx + 1 }}</span>
              <div>
                <h3 style="margin:0;color:var(--text)">{{ s.icon }} {{ s.label }}</h3>
                <div class="small muted">{{ countFor(s.key) }}</div>
              </div>
            </div>
            <span v-if="isSectionDone(unit.id, s.key)" class="pill ok">✓ {{ sectionScore(unit.id, s.key) }}%</span>
            <span v-else-if="sectionScore(unit.id, s.key)" class="pill">{{ sectionScore(unit.id, s.key) }}%</span>
            <span v-else class="pill">Chưa làm</span>
          </div>
        </RouterLink>
      </div>
    </template>
  </div>
</template>

<style scoped>
.step-card { display: block; transition: .15s; color: inherit; }
.step-card:hover { border-color: var(--primary); transform: translateY(-2px); }
.step-card.done { border-color: #86efac; background: #f0fdf4; }
.step-num {
  width: 32px; height: 32px; border-radius: 50%; background: var(--primary-l); color: var(--primary);
  display: inline-flex; align-items: center; justify-content: center; font-weight: 800; flex-shrink: 0;
}
.step-card.done .step-num { background: var(--ok); color: #fff; }
</style>
