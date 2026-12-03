// Accès à Firestore : événements et votes
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  where,
  runTransaction,
  increment,
  serverTimestamp,
  addDoc
} from 'firebase/firestore'
import { db } from '../firebase'

const EVENTS = 'Events'
const VOTES = 'Votes'

/** Écoute en temps réel la liste des événements (triés par date). */
export function subscribeEvents(callback, onError) {
  const q = query(collection(db, EVENTS), orderBy('date', 'asc'))
  return onSnapshot(
    q,
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError
  )
}

/** Écoute en temps réel les votes de l'utilisateur → { eventId: 'yes' | 'no' }. */
export function subscribeUserVotes(userId, callback, onError) {
  const q = query(collection(db, VOTES), where('userId', '==', userId))
  return onSnapshot(
    q,
    (snap) => {
      const votes = {}
      snap.docs.forEach((d) => {
        votes[d.data().eventId] = d.data().vote
      })
      callback(votes)
    },
    onError
  )
}

/**
 * Enregistre un vote de façon atomique (transaction).
 * - L'ID du vote est `${eventId}_${userId}` : impossible de voter deux fois.
 * - Le compteur de l'événement est incrémenté dans la même transaction.
 */
export async function castVote(eventId, userId, vote) {
  if (!['yes', 'no'].includes(vote)) throw new Error('Vote invalide.')

  const eventRef = doc(db, EVENTS, eventId)
  const voteRef = doc(db, VOTES, `${eventId}_${userId}`)

  await runTransaction(db, async (tx) => {
    const [voteSnap, eventSnap] = await Promise.all([tx.get(voteRef), tx.get(eventRef)])

    if (!eventSnap.exists()) throw new Error("Cet événement n'existe plus.")
    if (voteSnap.exists()) throw new Error('Vous avez déjà voté pour cet événement.')

    tx.set(voteRef, {
      eventId,
      userId,
      vote,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })
    tx.update(eventRef, {
      [vote === 'yes' ? 'yesVotes' : 'noVotes']: increment(1),
      updatedAt: serverTimestamp()
    })
  })
}

/** (Admin) Ajoute des événements de démonstration. */
export async function seedEvents() {
  const day = 24 * 3600 * 1000
  const inDays = (n) => new Date(Date.now() + n * day).toISOString()
  const demo = [
    {
      img: 'https://picsum.photos/seed/concert/600/360',
      title: "Concert de fin d'année",
      description: "Un concert pour célébrer la fin de l'année universitaire.",
      date: inDays(20),
      isFree: false,
      price: 100
    },
    {
      img: 'https://picsum.photos/seed/hackathon/600/360',
      title: 'Hackathon IA 48h',
      description: "Deux jours pour construire un projet autour de l'intelligence artificielle.",
      date: inDays(35),
      isFree: true,
      price: 0
    },
    {
      img: 'https://picsum.photos/seed/tournoi/600/360',
      title: 'Tournoi de football inter-écoles',
      description: 'Tournoi amical entre les écoles de la ville, ouvert à tous les étudiants.',
      date: inDays(50),
      isFree: true,
      price: 0
    }
  ]
  for (const e of demo) {
    await addDoc(collection(db, EVENTS), {
      ...e,
      yesVotes: 0,
      noVotes: 0,
      createdAt: new Date().toISOString(),
      updatedAt: serverTimestamp()
    })
  }
}
