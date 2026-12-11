<script setup>
import { ref, computed, watch } from 'vue'
import { wordCount } from '../utils/text.js'
import { speak } from '../utils/speech.js'
import { store, recordSection, addXP } from '../store.js'
import ExerciseRunner from './ExerciseRunner.vue'

const props = defineProps({ unit: { type: Object, required: true } })
const emit = defineEmits(['next-section'])

const tab = ref('guided') // guided | free
const writing = computed(() => props.unit.writing)
const exercises = computed(() => (props.unit.exercises || []).filter(e => e.skill === 'writing'))

const draft = ref(store.writings[props.unit.id] || '')
const checked = ref(writing.value.checklist.map(() => false))
const showSample = ref(false)
const savedNotice = ref(false)

watch(draft, val => {
  store.writings[props.unit.id] = val
})

const words = computed(() => wordCount(draft.value))
const meetsMin = computed(() => words.value >= (writing.value.minWords || 30))

function insertPhrase(p) {
  const clean = p.replace(/\.{3}$/, '').trim()
  draft.value = draft.value ? `${draft.value.trim()} ${clean} ` : `${clean} `
}

function submitWriting() {
  if (!meetsMin.value) return
  recordSection(props.unit.id, 'writing', 100)
  addXP(15)
  savedNotice.value = true
}

function onGuidedDone({ score }) {
  recordSection(props.unit.id, 'writing', score)
}
</script>

<template>
  <div>
    <div class="tabs">
      <button class="tab" :class="{ active: tab === 'guided' }" @click="tab = 'guided'">🧩 Ghép câu & Dịch ({{ exercises.length }})</button>
      <button class="tab" :class="{ active: tab === 'free' }" @click="tab = 'free'">✍️ Viết đoạn văn</button>
    </div>

    <ExerciseRunner
      v-if="tab === 'guided'"
      :exercises="exercises"
      title="Bài tập Viết có hướng dẫn"
      @complete="onGuidedDone"
    >
      <template #done-actions>
        <button class="btn ok" @click="tab = 'free'">Sang phần Viết đoạn văn →</button>
      </template>
    </ExerciseRunner>

    <div v-else>
      <div class="card">
        <h2>✍️ {{ writing.prompt }}</h2>
        <p class="muted">{{ writing.promptVi }}</p>

        <div class="mt">
          <b class="small">Cụm từ gợi ý (nhấn để chèn vào bài viết):</b>
          <div class="row mt" style="gap:8px">
            <button v-for="p in writing.usefulPhrases" :key="p" class="phrase-chip" @click="insertPhrase(p)">
              + {{ p }}
            </button>
          </div>
        </div>

        <div class="mt">
          <b class="small">Checklist cần có trong bài:</b>
          <div class="checklist mt">
            <label v-for="(item, i) in writing.checklist" :key="i" class="check-item">
              <input type="checkbox" v-model="checked[i]" />
              <span>{{ item }}</span>
            </label>
          </div>
        </div>

        <div class="mt">
          <div class="row between mb">
            <b>Bài viết của bạn (tự động lưu):</b>
            <span class="pill" :class="{ ok: meetsMin }">{{ words }} / {{ writing.minWords }} từ</span>
          </div>
          <textarea v-model="draft" class="input" placeholder="Bắt đầu viết đoạn văn tiếng Anh của bạn ở đây..."></textarea>
        </div>

        <div class="row between mt">
          <button class="btn ghost" @click="showSample = !showSample">
            {{ showSample ? 'Ẩn bài mẫu' : '👀 Xem bài mẫu tham khảo' }}
          </button>
          <div class="row">
            <button class="btn ok" :disabled="!meetsMin" @click="submitWriting">
              ✅ Lưu & Hoàn thành phần Viết
            </button>
            <button class="btn" @click="emit('next-section')">Sang Kiểm tra tổng hợp →</button>
          </div>
        </div>

        <div v-if="savedNotice" class="feedback ok pop">
          <b>🎉 Đã lưu bài viết của bạn! (+15 XP)</b>
          <p style="margin:0">Bạn có thể so sánh với bài mẫu bên dưới để tự sửa lỗi ngữ pháp và cách diễn đạt.</p>
        </div>

        <div v-if="showSample" class="sample-box mt pop">
          <div class="row between mb">
            <b>Bài mẫu tham khảo</b>
            <button class="btn ghost sm" @click="speak(writing.sampleAnswer)">🔊 Nghe bài mẫu</button>
          </div>
          <p style="margin:0;white-space:pre-line">{{ writing.sampleAnswer }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.phrase-chip {
  padding: 6px 12px; border: 1px solid var(--primary); border-radius: 99px;
  background: var(--primary-l); color: var(--primary-d); font-size: .875rem; font-weight: 600;
}
.phrase-chip:hover { background: var(--primary); color: #fff; }
.checklist { display: flex; flex-direction: column; gap: 6px; }
.check-item { display: flex; align-items: center; gap: 8px; cursor: pointer; }
.sample-box { background: #f8fafc; border-left: 4px solid var(--ok); padding: 14px 16px; border-radius: 8px; }
</style>
