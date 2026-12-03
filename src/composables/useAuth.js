// Composable d'authentification (Firebase Authentication, e-mail + mot de passe)
import { ref, computed } from 'vue'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth'
import { auth } from '../firebase'

// État partagé entre tous les composants
const user = ref(null)

// Promesse résolue une fois la session restaurée au chargement de la page
const authReady = new Promise((resolve) => {
  onAuthStateChanged(auth, (u) => {
    user.value = u
    resolve()
  })
})

// Domaines universitaires autorisés (VITE_ALLOWED_DOMAINS)
const allowedDomains = (import.meta.env.VITE_ALLOWED_DOMAINS || 'uca.ac.ma')
  .split(',')
  .map((d) => d.trim().toLowerCase())
  .filter(Boolean)

export function isUniversityEmail(email) {
  const domain = email.trim().toLowerCase().split('@')[1] || ''
  return allowedDomains.some((d) => domain === d || domain.endsWith('.' + d))
}

const domainMessage = () =>
  `Utilisez votre adresse universitaire (@${allowedDomains.join(', @')}).`

// Traduction des codes d'erreur Firebase en messages lisibles
function friendlyError(err) {
  const messages = {
    'auth/email-already-in-use': 'Cette adresse e-mail est déjà utilisée.',
    'auth/invalid-email': 'Adresse e-mail invalide.',
    'auth/weak-password': 'Mot de passe trop faible (6 caractères minimum).',
    'auth/invalid-credential': 'E-mail ou mot de passe incorrect.',
    'auth/user-not-found': 'E-mail ou mot de passe incorrect.',
    'auth/wrong-password': 'E-mail ou mot de passe incorrect.',
    'auth/too-many-requests': 'Trop de tentatives. Réessayez plus tard.',
    'auth/network-request-failed': 'Problème de connexion réseau.'
  }
  return messages[err.code] || err.message
}

export function useAuth() {
  const isAdmin = computed(
    () => !!user.value && user.value.email === import.meta.env.VITE_ADMIN_EMAIL
  )

  async function register(email, password) {
    if (!isUniversityEmail(email)) throw new Error(domainMessage())
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password)
    } catch (e) {
      throw new Error(friendlyError(e))
    }
  }

  async function login(email, password) {
    if (!isUniversityEmail(email)) throw new Error(domainMessage())
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
    } catch (e) {
      throw new Error(friendlyError(e))
    }
  }

  const logout = () => signOut(auth)

  return { user, isAdmin, authReady, register, login, logout }
}
