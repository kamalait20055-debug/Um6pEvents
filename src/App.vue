<script setup>
import { useRouter } from 'vue-router'
import { useAuth } from './composables/useAuth'

const { user, logout } = useAuth()
const router = useRouter()

async function onLogout() {
  await logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <header class="topbar">
    <router-link to="/" class="brand">🗳️ Vote Événements</router-link>
    <div v-if="user" class="user">
      <span class="email">{{ user.email }}</span>
      <button class="btn btn-ghost" @click="onLogout">Déconnexion</button>
    </div>
  </header>
  <main class="container">
    <router-view />
  </main>
</template>
