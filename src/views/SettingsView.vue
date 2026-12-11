<script setup>
import { ref, onMounted } from 'vue'
import { store, resetAll } from '../store.js'
import { getVoices, speak, ttsSupported } from '../utils/speech.js'

const voices = ref([])
const importMsg = ref('')

onMounted(() => {
  voices.value = getVoices()
  setTimeout(() => { voices.value = getVoices() }, 300)
})

function testVoice() {
  speak('Hello! Welcome to English Path. Let us practice English every day.')
}

function exportData() {
  const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `englishpath-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
}

function importData(e) {
  const file = e.target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result)
      Object.assign(store, data)
      importMsg.value = '✅ Khôi phục dữ liệu thành công!'
    } catch {
      importMsg.value = '❌ Tệp không hợp lệ.'
    }
  }
  reader.readAsText(file)
}

function confirmReset() {
  if (confirm('Bạn chắc chắn muốn xóa toàn bộ tiến độ học tập trên trình duyệt này?')) {
    resetAll()
  }
}
</script>

<template>
  <div>
    <h1>⚙️ Cài đặt</h1>

    <div class="card">
      <h3>🔊 Giọng đọc (Web Speech API)</h3>
      <p v-if="!ttsSupported()" class="muted">Trình duyệt của bạn không hỗ trợ Web Speech API.</p>
      <template v-else>
        <div class="grid grid-2 mt">
          <div>
            <label class="small muted">Giọng tiếng Anh mặc định</label>
            <select v-model="store.settings.voiceURI" class="input mt" style="margin-top:6px">
              <option value="">Tự động chọn giọng tốt nhất</option>
              <option v-for="v in voices" :key="v.voiceURI" :value="v.voiceURI">
                {{ v.name }} ({{ v.lang }})
              </option>
            </select>
          </div>
          <div>
            <label class="small muted">Tốc độ đọc: <b>{{ store.settings.rate }}x</b></label>
            <input type="range" min="0.6" max="1.2" step="0.05" v-model.number="store.settings.rate" style="width:100%;margin-top:16px" />
          </div>
        </div>
        <div class="row mt">
          <button class="btn sm" @click="testVoice">🔊 Nghe thử</button>
          <label class="row small" style="cursor:pointer">
            <input type="checkbox" v-model="store.settings.autoplay" />
            <span>Tự động phát âm khi mở thẻ từ mới</span>
          </label>
        </div>
      </template>
    </div>

    <div class="card">
      <h3>🎯 Lộ trình & Mục tiêu</h3>
      <div class="grid grid-2 mt">
        <div>
          <label class="small muted">Mục tiêu XP mỗi ngày</label>
          <select v-model.number="store.settings.dailyGoal" class="input" style="margin-top:6px">
            <option :value="30">30 XP / ngày (Nhẹ nhàng – 15 phút)</option>
            <option :value="50">50 XP / ngày (Khuyên dùng – 25 phút)</option>
            <option :value="100">100 XP / ngày (Tăng tốc – 45 phút)</option>
          </select>
        </div>
        <div class="row" style="align-items:flex-end">
          <label class="row" style="cursor:pointer">
            <input type="checkbox" v-model="store.settings.unlockAll" />
            <span>Mở khóa tất cả 30 bài (không cần học tuần tự)</span>
          </label>
        </div>
      </div>
    </div>

    <div class="card">
      <h3>💾 Sao lưu & Dữ liệu</h3>
      <p class="small muted">Toàn bộ tiến độ được lưu cục bộ trên trình duyệt (localStorage). Bạn có thể xuất file JSON để sao lưu hoặc chuyển sang máy khác.</p>
      <div class="row mt">
        <button class="btn ghost" @click="exportData">⬇️ Xuất file sao lưu</button>
        <label class="btn ghost" style="cursor:pointer">
          ⬆️ Nhập file sao lưu
          <input type="file" accept="application/json" style="display:none" @change="importData" />
        </label>
        <button class="btn bad" @click="confirmReset">🗑️ Xóa toàn bộ tiến độ</button>
      </div>
      <p v-if="importMsg" class="mt small">{{ importMsg }}</p>
    </div>
  </div>
</template>
