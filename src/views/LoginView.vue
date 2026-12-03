<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const { login, register } = useAuth()
const router = useRouter()

const mode = ref('login') // 'login' | 'register'
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  loading.value = true
  try {
    if (mode.value === 'login') await login(email.value, password.value)
    else await register(email.value, password.value)
    router.push({ name: 'events' })
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

function switchMode(m) {
  mode.value = m
  error.value = ''
}
</script>

<template>
  <section class="card auth-card">
    <h1>{{ mode === 'login' ? 'Connexion' : 'Inscription' }}</h1>
    <p class="muted">Utilisez votre adresse e-mail universitaire.</p>

    <form @submit.prevent="submit">
      <label for="email">E-mail universitaire</label>
      <input id="email" v-model="email" type="email" required autocomplete="email"
             placeholder="prenom.nom@uca.ac.ma" />

      <label for="password">Mot de passe</label>
      <input id="password" v-model="password" type="password" required minlength="6"
             :autocomplete="mode === 'login' ? 'current-password' : 'new-password'" />

      <p v-if="error" class="error" role="alert">{{ error }}</p>

      <button class="btn btn-primary" :disabled="loading">
        {{ loading ? 'Veuillez patienter…' : mode === 'login' ? 'Se connecter' : "S'inscrire" }}
      </button>
    </form>

    <p class="switch">
      <template v-if="mode === 'login'">
        Pas de compte ? <a href="#" @click.prevent="switchMode('register')">S'inscrire</a>
      </template>
      <template v-else>
        Déjà un compte ? <a href="#" @click.prevent="switchMode('login')">Se connecter</a>
      </template>
    </p>
  </section>
</template>
