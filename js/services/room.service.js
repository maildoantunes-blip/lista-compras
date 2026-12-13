import {
  ref,
  push,
  set,
  update,
  remove,
  onValue,
  off,
  get,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { db } from "../config/firebase.js";

const DEFAULT_STORES = [
  { id: "lidl", name: "LIDL", color: "blue", order: 1 },
  { id: "aldi", name: "ALDI", color: "sky", order: 2 },
  { id: "continente", name: "Continente", color: "rose", order: 3 },
  { id: "pingo-doce", name: "Pingo Doce", color: "emerald", order: 4 },
  { id: "mercadona", name: "Mercadona", color: "green", order: 5 },
  { id: "action", name: "Action", color: "indigo", order: 6 }
];

let allListsListenerRef = null;

export function detachAllListeners() {
  if (allListsListenerRef) {
    off(allListsListenerRef);
    allListsListenerRef = null;
  }
}

export async function ensureDefaultListsExist() {
  const listsRef = ref(db, "lists");
  const snapshot = await get(listsRef);

  if (!snapshot.exists()) {
    const initialData = {};
    DEFAULT_STORES.forEach(store => {
      initialData[store.id] = {
        meta: {
          name: store.name,
          color: store.color,
          order: store.order,
          isDefault: true,
          createdAt: Date.now()
        }
      };
    });
    await set(listsRef, initialData);
  }
}

export function subscribeToAllLists({ onListsChange, onError }) {
  detachAllListeners();

  allListsListenerRef = ref(db, "lists");
  onValue(allListsListenerRef, (snapshot) => {
    const raw = snapshot.val() || {};
    const lists = Object.entries(raw).map(([id, data]) => {
      const meta = data.meta || { name: id, color: "slate", order: 99 };
      const itemsObj = data.items || {};
      const items = Object.entries(itemsObj)
        .map(([itemId, val]) => ({ id: itemId, ...val }))
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

      return {
        id,
        name: meta.name,
        color: meta.color || "slate",
        order: meta.order ?? 99,
        isDefault: Boolean(meta.isDefault),
        items,
        pendingCount: items.filter(i => !i.completed).length,
        totalCount: items.length
      };
    }).sort((a, b) => (a.order - b.order) || a.name.localeCompare(b.name));

    onListsChange(lists);
  }, onError);
}

export async function createCustomList(name, color = "emerald") {
  const newListRef = push(ref(db, "lists"));
  await set(newListRef, {
    meta: {
      name: name.trim(),
      color,
      order: 50,
      isDefault: false,
      createdAt: serverTimestamp()
    }
  });
  return newListRef.key;
}

export async function renameList(listId, newName) {
  await update(ref(db, `lists/${listId}/meta`), {
    name: newName.trim(),
    updatedAt: serverTimestamp()
  });
}

export async function deleteCustomList(listId) {
  await remove(ref(db, `lists/${listId}`));
}

export async function addItem(listId, itemData) {
  const newRef = push(ref(db, `lists/${listId}/items`));
  await set(newRef, {
    ...itemData,
    completed: false,
    createdAt: Date.now()
  });
}

export async function updateItem(listId, itemId, updates) {
  await update(ref(db, `lists/${listId}/items/${itemId}`), {
    ...updates,
    updatedAt: serverTimestamp()
  });
}

export async function deleteItem(listId, itemId) {
  await remove(ref(db, `lists/${listId}/items/${itemId}`));
}

export async function clearCompletedItems(listId, completedItems) {
  await Promise.all(
    completedItems.map(item => remove(ref(db, `lists/${listId}/items/${item.id}`)))
  );
}