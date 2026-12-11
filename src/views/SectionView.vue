<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { loadUnit } from '../data/units.js'
import { SECTIONS, isSectionDone } from '../store.js'
import VocabSection from '../components/VocabSection.vue'
import GrammarSection from '../components/GrammarSection.vue'
import ReadingSection from '../components/ReadingSection.vue'
import ListeningSection from '../components/ListeningSection.vue'
import WritingSection from '../components/WritingSection.vue'
import TestSection from '../components/TestSection.vue'

const props = defineProps({
  id: [String, Number],
  section: String
})

const router = useRouter()
const unit = ref(null)
const loading = ref(true)

const compMap = {
  vocab: VocabSection,
  grammar: GrammarSection,
  reading: ReadingSection,
  listening: ListeningSection,
  writing: WritingSection,
  test: TestSection
}

const activeComp = computed(() => compMap[props.section] || VocabSection)

onMounted(async () => {
  unit.value = await loadUnit(Number(props.id))
  loading.value = false
})

function goNext() {
  const i = SECTIONS.findIndex(s => s.key === props.section)
  if (i >= 0 && i + 1 < SECTIONS.length) {
    router.push(`/unit/${props.id}/${SECTIONS[i + 1].key}`)
  } else {
    router.push(`/unit/${props.id}`)
  }
}
</script>

<template>
  <div>
    <div class="row between mb">
      <RouterLink :to="`/unit/${id}`" class="back" style="margin:0">← Bài {{ id }}<span v-if="unit">: {{ unit.title }}</span></RouterLink>
      <span v-if="unit" class="pill" :class="unit.level">{{ unit.level }}</span>
    </div>

    <div class="tabs">
      <RouterLink
        v-for="s in SECTIONS"
        :key="s.key"
        :to="`/unit/${id}/${s.key}`"
        class="tab"
        :class="{ active: section === s.key }"
      >
        {{ s.icon }} {{ s.label }}
        <span v-if="isSectionDone(Number(id), s.key)" style="color:var(--ok);margin-left:4px">✓</span>
      </RouterLink>
    </div>

    <div v-if="loading" class="card empty">Đang tải...</div>
    <div v-else-if="!unit" class="card empty">Không tìm thấy bài học.</div>
    <component v-else :is="activeComp" :unit="unit" @next-section="goNext" />
  </div>
</template>
