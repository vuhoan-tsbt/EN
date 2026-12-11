<script setup>
import { ref, computed } from 'vue'
import { speak } from '../utils/speech.js'
import { recordSection } from '../store.js'
import ExerciseRunner from './ExerciseRunner.vue'

const props = defineProps({ unit: { type: Object, required: true } })
const emit = defineEmits(['next-section'])

const tab = ref('lesson')
const g = computed(() => props.unit.grammar)
const exercises = computed(() => (props.unit.exercises || []).filter(e => e.skill === 'grammar'))

function onDone({ score }) {
  recordSection(props.unit.id, 'grammar', score)
}
</script>

<template>
  <div>
    <div class="tabs">
      <button class="tab" :class="{ active: tab === 'lesson' }" @click="tab = 'lesson'">📘 Lý thuyết & Ví dụ</button>
      <button class="tab" :class="{ active: tab === 'quiz' }" @click="tab = 'quiz'">✅ Bài tập Ngữ pháp ({{ exercises.length }})</button>
    </div>

    <div v-if="tab === 'lesson'">
      <div class="card">
        <h2>{{ g.title }}</h2>
        <p>{{ g.intro }}</p>
      </div>

      <div v-for="(sec, i) in g.sections" :key="i" class="card">
        <h3>{{ sec.heading }}</h3>
        <p>{{ sec.explanation }}</p>
        <div v-if="sec.table?.length" style="overflow-x:auto">
          <table class="table">
            <thead>
              <tr><th v-for="(cell, j) in sec.table[0]" :key="j">{{ cell }}</th></tr>
            </thead>
            <tbody>
              <tr v-for="(row, r) in sec.table.slice(1)" :key="r">
                <td v-for="(cell, j) in row" :key="j">{{ cell }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="mt">
          <div v-for="(ex, j) in sec.examples" :key="j" class="ex-row">
            <button class="icon-btn sm" @click="speak(ex.en)">🔊</button>
            <div>
              <div><b>{{ ex.en }}</b></div>
              <div class="small muted">{{ ex.vi }}</div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="g.tips?.length" class="card tip-card">
        <h3>💡 Mẹo & lỗi thường gặp của người Việt</h3>
        <ul style="margin:6px 0 0;padding-left:20px">
          <li v-for="(t, i) in g.tips" :key="i" style="margin-bottom:6px">{{ t }}</li>
        </ul>
      </div>

      <div class="row mt" style="justify-content:flex-end">
        <button class="btn lg" @click="tab = 'quiz'">Làm {{ exercises.length }} câu bài tập Ngữ pháp →</button>
      </div>
    </div>

    <ExerciseRunner
      v-else
      :exercises="exercises"
      title="Bài tập Ngữ pháp"
      @complete="onDone"
    >
      <template #done-actions>
        <button class="btn ok" @click="emit('next-section')">Sang phần Đọc hiểu →</button>
      </template>
    </ExerciseRunner>
  </div>
</template>

<style scoped>
.ex-row { display: flex; gap: 10px; align-items: flex-start; padding: 8px 10px; background: var(--bg); border-radius: 10px; margin-bottom: 8px; }
.tip-card { background: #fffbeb; border-color: #fde68a; }
</style>
