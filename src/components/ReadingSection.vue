<script setup>
import { ref, computed, onUnmounted } from 'vue'
import { speak, stop } from '../utils/speech.js'
import { recordSection } from '../store.js'
import ExerciseRunner from './ExerciseRunner.vue'

const props = defineProps({ unit: { type: Object, required: true } })
const emit = defineEmits(['next-section'])

const showVi = ref(false)
const speaking = ref(false)
const reading = computed(() => props.unit.reading)
const paragraphs = computed(() => String(reading.value.text || '').split(/\n\n+/))
const viParagraphs = computed(() => String(reading.value.translation || '').split(/\n\n+/))
const exercises = computed(() => (props.unit.exercises || []).filter(e => e.skill === 'reading'))

function toggleRead(rate) {
  if (speaking.value) { stop(); speaking.value = false; return }
  speaking.value = true
  speak(reading.value.text, { rate, onend: () => { speaking.value = false } })
}

onUnmounted(() => stop())

function onDone({ score }) {
  recordSection(props.unit.id, 'reading', score)
}
</script>

<template>
  <div>
    <div class="card">
      <div class="row between mb">
        <h2 style="margin:0">📖 {{ reading.title }}</h2>
        <div class="row">
          <button class="btn sm" @click="toggleRead()">{{ speaking ? '⏹ Dừng đọc' : '🔊 Nghe bài đọc' }}</button>
          <button class="btn ghost sm" @click="toggleRead(0.72)">🐢 Đọc chậm</button>
          <button class="btn ghost sm" @click="showVi = !showVi">{{ showVi ? 'Ẩn bản dịch' : '🇻🇳 Xem bản dịch' }}</button>
        </div>
      </div>

      <div class="passage">
        <p v-for="(p, i) in paragraphs" :key="i">{{ p }}</p>
      </div>

      <div v-if="showVi" class="vi-box mt pop">
        <b class="small muted">Bản dịch tiếng Việt:</b>
        <p v-for="(p, i) in viParagraphs" :key="i">{{ p }}</p>
      </div>
    </div>

    <div class="mt">
      <ExerciseRunner
        :exercises="exercises"
        title="Câu hỏi Đọc hiểu"
        @complete="onDone"
      >
        <template #done-actions>
          <button class="btn ok" @click="emit('next-section')">Sang phần Nghe →</button>
        </template>
      </ExerciseRunner>
    </div>
  </div>
</template>

<style scoped>
.passage { font-size: 1.08rem; line-height: 1.8; background: var(--bg); padding: 18px 20px; border-radius: 12px; }
.vi-box { background: #f8fafc; border-left: 4px solid var(--primary); padding: 14px 16px; border-radius: 8px; color: var(--muted); }
</style>
