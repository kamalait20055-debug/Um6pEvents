<script setup>
import { computed } from 'vue'

const props = defineProps({
  event: { type: Object, required: true },
  myVote: { type: String, default: null }, // 'yes' | 'no' | null
  busy: { type: Boolean, default: false }
})
const emit = defineEmits(['vote'])

const total = computed(() => (props.event.yesVotes || 0) + (props.event.noVotes || 0))
const yesPercent = computed(() =>
  total.value ? Math.round(((props.event.yesVotes || 0) / total.value) * 100) : 0
)
const dateLabel = computed(() =>
  new Date(props.event.date).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })
)
const priceLabel = computed(() =>
  props.event.isFree ? 'Gratuit' : `${props.event.price ?? props.event.Price} MAD`
)
const hasVoted = computed(() => !!props.myVote)
</script>

<template>
  <article class="card event">
    <img v-if="event.img" :src="event.img" :alt="event.title" loading="lazy" />
    <div class="body">
      <div class="row">
        <h2>{{ event.title }}</h2>
        <span class="badge" :class="{ free: event.isFree }">{{ priceLabel }}</span>
      </div>
      <p class="date">📅 {{ dateLabel }}</p>
      <p>{{ event.description }}</p>

      <div class="bar" role="img" :aria-label="`${yesPercent}% de Yes`">
        <div class="bar-yes" :style="{ width: yesPercent + '%' }"></div>
      </div>
      <p class="counts">
        <span>👍 Yes : <strong>{{ event.yesVotes || 0 }}</strong></span>
        <span>👎 No : <strong>{{ event.noVotes || 0 }}</strong></span>
      </p>

      <div class="actions">
        <button class="btn btn-yes" :class="{ chosen: myVote === 'yes' }"
                :disabled="hasVoted || busy" @click="emit('vote', { eventId: event.id, vote: 'yes' })">
          Yes
        </button>
        <button class="btn btn-no" :class="{ chosen: myVote === 'no' }"
                :disabled="hasVoted || busy" @click="emit('vote', { eventId: event.id, vote: 'no' })">
          No
        </button>
      </div>
      <p v-if="hasVoted" class="muted small">
        Vous avez voté « {{ myVote === 'yes' ? 'Yes' : 'No' }} ».
      </p>
    </div>
  </article>
</template>
