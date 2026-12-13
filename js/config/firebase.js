import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDmhuTh47pEutCErZbz7Wa6T0iT_PkJWzI",
  authDomain: "lista-de-compras-f6d49.firebaseapp.com",
  databaseURL: "https://lista-de-compras-f6d49-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "lista-de-compras-f6d49",
  storageBucket: "lista-de-compras-f6d49.firebasestorage.app",
  messagingSenderId: "285815034811",
  appId: "1:285815034811:web:461e9c5c23e20a995c2a9e",
  measurementId: "G-27VXD1VEZN"
};

export const AUTHORIZED_EMAILS = [
  "maildoantunes@gmail.com",
  "sofia.tunes@gmail.com"
];

export const app = initializeApp(FIREBASE_CONFIG);
export const auth = getAuth(app);
export const db = getDatabase(app);