import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'

export default createRouter({
  history: createWebHashHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/roadmap', name: 'roadmap', component: () => import('./views/RoadmapView.vue') },
    { path: '/unit/:id', name: 'unit', component: () => import('./views/UnitView.vue'), props: true },
    { path: '/unit/:id/:section', name: 'section', component: () => import('./views/SectionView.vue'), props: true },
    { path: '/review', name: 'review', component: () => import('./views/ReviewView.vue') },
    { path: '/words', name: 'words', component: () => import('./views/WordsView.vue') },
    { path: '/guide', name: 'guide', component: () => import('./views/GuideView.vue') },
    { path: '/settings', name: 'settings', component: () => import('./views/SettingsView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})
