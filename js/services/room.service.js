import {
  ref,
  push,
  set,
  update,
  remove,
  onValue,
  off,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { db } from "../config/firebase.js";

let itemsListenerRef = null;
let metaListenerRef = null;

export function detachRoomListeners() {
  if (itemsListenerRef) {
    off(itemsListenerRef);
    itemsListenerRef = null;
  }
  if (metaListenerRef) {
    off(metaListenerRef);
    metaListenerRef = null;
  }
}

export function subscribeToRoom(roomCode, { onMetaChange, onItemsChange, onError }) {
  detachRoomListeners();

  metaListenerRef = ref(db, `rooms/${roomCode}/meta`);
  onValue(metaListenerRef, (snapshot) => {
    const data = snapshot.val();
    onMetaChange((data && data.name) ? data.name : 'Lista de Compras');
  }, onError);

  itemsListenerRef = ref(db, `rooms/${roomCode}/items`);
  onValue(itemsListenerRef, (snapshot) => {
    const raw = snapshot.val() || {};
    const items = Object.entries(raw)
      .map(([id, val]) => ({ id, ...val }))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    onItemsChange(items);
  }, onError);
}

export async function createRoomMeta(roomCode, name = "Lista de Compras") {
  await set(ref(db, `rooms/${roomCode}/meta`), {
    name,
    createdAt: serverTimestamp()
  });
}

export async function renameRoom(roomCode, newName) {
  await update(ref(db, `rooms/${roomCode}/meta`), {
    name: newName,
    updatedAt: serverTimestamp()
  });
}

export async function addItem(roomCode, itemData) {
  const newRef = push(ref(db, `rooms/${roomCode}/items`));
  await set(newRef, {
    ...itemData,
    completed: false,
    createdAt: Date.now()
  });
}

export async function updateItem(roomCode, itemId, updates) {
  await update(ref(db, `rooms/${roomCode}/items/${itemId}`), {
    ...updates,
    updatedAt: serverTimestamp()
  });
}

export async function deleteItem(roomCode, itemId) {
  await remove(ref(db, `rooms/${roomCode}/items/${itemId}`));
}

export async function clearCompletedItems(roomCode, completedItems) {
  await Promise.all(
    completedItems.map(item => remove(ref(db, `rooms/${roomCode}/items/${item.id}`)))
  );
}