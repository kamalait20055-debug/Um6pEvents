import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import LoginView from '../views/LoginView.vue'
import EventsView from '../views/EventsView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'events', component: EventsView, meta: { requiresAuth: true } },
    { path: '/login', name: 'login', component: LoginView, meta: { guestOnly: true } },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})

// Garde de navigation : attend que Firebase ait restauré la session
router.beforeEach(async (to) => {
  const { authReady, user } = useAuth()
  await authReady
  if (to.meta.requiresAuth && !user.value) return { name: 'login' }
  if (to.meta.guestOnly && user.value) return { name: 'events' }
})

export default router
