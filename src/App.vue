<script setup>
import { computed } from 'vue'
import { store, currentStreak, todayXP, dueWords } from './store.js'

const streak = computed(() => currentStreak())
const xpToday = computed(() => todayXP())
const due = computed(() => dueWords().length)
const goalPct = computed(() => Math.min(100, Math.round((xpToday.value / store.settings.dailyGoal) * 100)))
</script>

<template>
  <div class="layout">
    <header class="topbar">
      <RouterLink to="/" class="brand">🎯 <span>English<b>Path</b></span></RouterLink>
      <nav class="nav">
        <RouterLink to="/">Trang chủ</RouterLink>
        <RouterLink to="/roadmap">Lộ trình</RouterLink>
        <RouterLink to="/review">Ôn tập <span v-if="due" class="badge">{{ due }}</span></RouterLink>
        <RouterLink to="/words">Sổ từ</RouterLink>
        <RouterLink to="/guide">Phương pháp</RouterLink>
        <RouterLink to="/settings">⚙️</RouterLink>
      </nav>
      <div class="stats">
        <span class="stat" title="Chuỗi ngày học liên tiếp">🔥 {{ streak }}</span>
        <span class="stat" :title="`Hôm nay: ${xpToday}/${store.settings.dailyGoal} XP`">
          <span class="ring" :style="{ '--p': goalPct }"></span> {{ xpToday }} XP
        </span>
      </div>
    </header>
    <main class="container">
      <RouterView v-slot="{ Component, route }">
        <component :is="Component" :key="route.fullPath" />
      </RouterView>
    </main>
    <nav class="bottomnav">
      <RouterLink to="/">🏠<small>Trang chủ</small></RouterLink>
      <RouterLink to="/roadmap">🗺️<small>Lộ trình</small></RouterLink>
      <RouterLink to="/review">🔁<small>Ôn tập</small><span v-if="due" class="badge">{{ due }}</span></RouterLink>
      <RouterLink to="/words">📒<small>Sổ từ</small></RouterLink>
      <RouterLink to="/settings">⚙️<small>Cài đặt</small></RouterLink>
    </nav>
  </div>
</template>
