<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useAuth } from '../composables/useAuth'
import { subscribeEvents, subscribeUserVotes, castVote, seedEvents } from '../services/events'
import EventCard from '../components/EventCard.vue'

const { user, isAdmin } = useAuth()

const events = ref([])
const myVotes = ref({}) // { eventId: 'yes' | 'no' }
const loading = ref(true)
const error = ref('')
const pending = ref(null) // id de l'événement en cours de vote

let unsubEvents = null
let unsubVotes = null

onMounted(() => {
  // Mises à jour en temps réel depuis Firestore
  unsubEvents = subscribeEvents(
    (list) => {
      events.value = list
      loading.value = false
    },
    (e) => {
      error.value = 'Impossible de charger les événements : ' + e.message
      loading.value = false
    }
  )
  unsubVotes = subscribeUserVotes(
    user.value.uid,
    (votes) => (myVotes.value = votes),
    (e) => (error.value = 'Impossible de charger vos votes : ' + e.message)
  )
})

onUnmounted(() => {
  unsubEvents && unsubEvents()
  unsubVotes && unsubVotes()
})

async function onVote({ eventId, vote }) {
  error.value = ''
  pending.value = eventId
  try {
    await castVote(eventId, user.value.uid, vote)
  } catch (e) {
    error.value = e.message
  } finally {
    pending.value = null
  }
}

async function onSeed() {
  try {
    await seedEvents()
  } catch (e) {
    error.value = e.message
  }
}
</script>

<template>
  <section>
    <div class="head">
      <h1>Événements proposés</h1>
      <button v-if="isAdmin" class="btn btn-ghost" @click="onSeed">
        + Ajouter des événements de démo
      </button>
    </div>

    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <p v-if="loading" class="muted">Chargement…</p>
    <p v-else-if="!events.length" class="muted">Aucun événement pour le moment.</p>

    <div class="grid">
      <EventCard
        v-for="e in events"
        :key="e.id"
        :event="e"
        :my-vote="myVotes[e.id] || null"
        :busy="pending === e.id"
        @vote="onVote"
      />
    </div>
  </section>
</template>
