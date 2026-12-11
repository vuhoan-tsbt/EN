<script setup>
import { ref, computed, onUnmounted } from 'vue'
import { speak, speakSequence, stop } from '../utils/speech.js'
import { recordSection } from '../store.js'
import ExerciseRunner from './ExerciseRunner.vue'

const props = defineProps({ unit: { type: Object, required: true } })
const emit = defineEmits(['next-section'])

const listening = computed(() => props.unit.listening)
const exercises = computed(() => (props.unit.exercises || []).filter(e => e.skill === 'listening'))

const playing = ref(false)
const activeLine = ref(-1)
const showScript = ref(false)
let controller = null

function playAll(rate) {
  stopAll()
  playing.value = true
  controller = speakSequence(listening.value.lines, {
    rate,
    onLine: i => { activeLine.value = i },
    onDone: () => { playing.value = false; activeLine.value = -1 }
  })
}

function stopAll() {
  controller?.stop()
  controller = null
  stop()
  playing.value = false
  activeLine.value = -1
}

function playLine(line, idx) {
  stopAll()
  activeLine.value = idx
  speak(line.text, { gender: line.gender, onend: () => { if (activeLine.value === idx) activeLine.value = -1 } })
}

onUnmounted(stopAll)

function onDone({ score }) {
  recordSection(props.unit.id, 'listening', score)
}
</script>

<template>
  <div>
    <div class="card">
      <div class="row between mb">
        <div>
          <h2 style="margin:0">🎧 {{ listening.title }}</h2>
          <p class="muted small" style="margin:4px 0 0">{{ listening.context }}</p>
        </div>
      </div>

      <div class="player-bar">
        <button v-if="!playing" class="btn" @click="playAll()">▶ Nghe toàn bộ hội thoại</button>
        <button v-else class="btn bad" @click="stopAll">⏹ Dừng</button>
        <button class="btn ghost" @click="playAll(0.72)">🐢 Nghe chậm (0.72x)</button>
        <button class="btn ghost" @click="showScript = !showScript">
          {{ showScript ? '🙈 Ẩn lời thoại (Transcript)' : '📄 Hiện lời thoại' }}
        </button>
      </div>

      <p v-if="!showScript" class="muted small mt" style="margin-bottom:0">
        💡 Mẹo: Hãy nghe 1–2 lần không nhìn chữ trước, sau đó làm bài tập rồi mới mở lời thoại kiểm tra.
      </p>

      <div v-if="showScript" class="script-box mt pop">
        <div
          v-for="(ln, i) in listening.lines"
          :key="i"
          class="line"
          :class="{ active: activeLine === i }"
          @click="playLine(ln, i)"
        >
          <span class="speaker">{{ ln.speaker }}:</span>
          <span class="line-text">{{ ln.text }}</span>
          <span class="muted small">🔊</span>
        </div>
      </div>
    </div>

    <div class="mt">
      <ExerciseRunner
        :exercises="exercises"
        title="Bài tập Nghe & Chép chính tả"
        @complete="onDone"
      >
        <template #done-actions>
          <button class="btn ok" @click="emit('next-section')">Sang phần Viết →</button>
        </template>
      </ExerciseRunner>
    </div>
  </div>
</template>

<style scoped>
.player-bar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; background: var(--bg); padding: 14px; border-radius: 12px; }
.script-box { display: flex; flex-direction: column; gap: 6px; }
.line {
  display: flex; gap: 10px; align-items: baseline; padding: 10px 12px; border-radius: 10px;
  background: var(--bg); cursor: pointer; transition: .12s;
}
.line:hover { background: var(--primary-l); }
.line.active { background: var(--primary-l); outline: 2px solid var(--primary); }
.speaker { font-weight: 700; color: var(--primary-d); min-width: 72px; flex-shrink: 0; }
.line-text { flex: 1; }
</style>
