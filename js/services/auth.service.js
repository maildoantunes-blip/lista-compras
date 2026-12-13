import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { auth, AUTHORIZED_EMAILS } from "../config/firebase.js";
import { showToast } from "../utils/helpers.js";

export function isEmailAuthorized(email) {
  if (!email) return false;
  if (!Array.isArray(AUTHORIZED_EMAILS) || AUTHORIZED_EMAILS.length === 0) return true;
  const normalized = email.trim().toLowerCase();
  return AUTHORIZED_EMAILS.some(allowed => allowed.trim().toLowerCase() === normalized);
}

export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    if (error.code === 'auth/popup-blocked' || error.code === 'auth/operation-not-supported-in-this-environment') {
      await signInWithRedirect(auth, provider);
    } else if (error.code !== 'auth/popup-closed-by-user') {
      console.error("Erro no login Google:", error);
      showToast("Erro ao iniciar sessão com Google.", "error");
    }
  }
}

export async function logoutUser() {
  try {
    await signOut(auth);
    showToast("Sessão terminada.");
  } catch (error) {
    console.error("Erro ao sair:", error);
  }
}

export function observeAuthState(onAuthorizedCallback, onUnauthenticatedCallback) {
  onAuthStateChanged(auth, (user) => {
    const authGate = document.getElementById('auth-gate');
    const authLoading = document.getElementById('auth-loading');
    const authLoginBox = document.getElementById('auth-login-box');
    const authDeniedBox = document.getElementById('auth-denied-box');

    authLoading.classList.add('hidden');

    if (!user) {
      authGate.classList.remove('hidden');
      authLoginBox.classList.remove('hidden');
      authDeniedBox.classList.add('hidden');
      onUnauthenticatedCallback();
      return;
    }

    if (!isEmailAuthorized(user.email)) {
      authGate.classList.remove('hidden');
      authLoginBox.classList.add('hidden');
      authDeniedBox.classList.remove('hidden');
      document.getElementById('denied-email').textContent = user.email;
      onUnauthenticatedCallback();
      return;
    }

    authGate.classList.add('hidden');
    onAuthorizedCallback(user);
  });
}