<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { shuffle } from '../utils/text.js'
import { recordSection, addXP } from '../store.js'
import { curriculum } from '../data/curriculum.js'
import ExerciseRunner from './ExerciseRunner.vue'

const props = defineProps({ unit: { type: Object, required: true } })
const router = useRouter()

const started = ref(false)
const mode = ref('full') // full (all 45) | quick (20)
const questions = ref([])
const passed = ref(false)

const hasNextUnit = computed(() => props.unit.id < curriculum.length)

function startTest(m) {
  mode.value = m
  const all = props.unit.exercises || []
  questions.value = m === 'full' ? shuffle(all) : shuffle(all).slice(0, Math.min(20, all.length))
  passed.value = false
  started.value = true
}

function onComplete({ score }) {
  recordSection(props.unit.id, 'test', score)
  if (score >= 70) {
    passed.value = true
    addXP(30)
  }
}
</script>

<template>
  <div>
    <div v-if="!started" class="card center">
      <div style="font-size:3rem">🏁</div>
      <h2>Kiểm tra tổng hợp – Bài {{ unit.id }}</h2>
      <p class="muted">
        Đạt ít nhất <b>70%</b> để hoàn thành bài học và mở khóa Bài {{ unit.id + 1 }}.
      </p>
      <div class="grid grid-2 mt" style="max-width:620px;margin-left:auto;margin-right:auto">
        <div class="card">
          <h3>📝 Đề đầy đủ ({{ unit.exercises.length }} câu)</h3>
          <p class="muted small">Bao quát toàn bộ Từ vựng, Ngữ pháp, Đọc, Nghe và Viết của bài.</p>
          <button class="btn block" @click="startTest('full')">Bắt đầu đề đầy đủ</button>
        </div>
        <div class="card">
          <h3>⚡ Đề nhanh (20 câu)</h3>
          <p class="muted small">20 câu ngẫu nhiên trộn đủ các kỹ năng – phù hợp khi cần ôn nhanh.</p>
          <button class="btn ghost block" @click="startTest('quick')">Bắt đầu đề nhanh</button>
        </div>
      </div>
    </div>

    <ExerciseRunner
      v-else
      :exercises="questions"
      :title="`Kiểm tra tổng hợp (${questions.length} câu)`"
      :show-skill-badge="true"
      @complete="onComplete"
    >
      <template #done-actions>
        <button v-if="passed && hasNextUnit" class="btn ok" @click="router.push(`/unit/${unit.id + 1}`)">
          Mở Bài {{ unit.id + 1 }} →
        </button>
        <button class="btn ghost" @click="router.push(`/unit/${unit.id}`)">Về trang bài học</button>
      </template>
    </ExerciseRunner>
  </div>
</template>
