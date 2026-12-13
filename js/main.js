import { observeAuthState, loginWithGoogle, logoutUser } from "./services/auth.service.js";
import {
  subscribeToRoom,
  detachRoomListeners,
  createRoomMeta,
  renameRoom,
  addItem,
  updateItem,
  deleteItem,
  clearCompletedItems
} from "./services/room.service.js";
import {
  setSyncStatus,
  renderQuickSuggestions,
  renderItems,
  toggleCompletedSection
} from "./ui/list.view.js";
import {
  openModal,
  closeModal,
  openShareModal,
  openEditModal,
  copyShareLink,
  nativeShare,
  bindModalBackdropClose
} from "./ui/modals.view.js";
import { detectCategory, generateRoomCode, showToast } from "./utils/helpers.js";

let currentUser = null;
let currentRoomCode = null;
let allItems = [];

function connectToRoom(roomCode) {
  const cleanCode = roomCode.trim().toUpperCase();
  if (!cleanCode) return;

  currentRoomCode = cleanCode;
  localStorage.setItem('lista_partilhada_last_room', cleanCode);

  const url = new URL(window.location.href);
  url.searchParams.set('sala', cleanCode);
  window.history.replaceState({}, '', url);

  document.getElementById('header-room-code').textContent = cleanCode;
  document.getElementById('share-room-code').textContent = cleanCode;
  setSyncStatus('CONNECTING');

  subscribeToRoom(cleanCode, {
    onMetaChange: (title) => {
      document.getElementById('list-title').textContent = title;
      document.getElementById('rename-list-input').value = title;
    },
    onItemsChange: (items) => {
      setSyncStatus('LIVE');
      allItems = items;
      renderItems(allItems);
    },
    onError: (error) => {
      console.error("Erro Firebase:", error);
      setSyncStatus('ERROR');
      showToast("Sem permissão na base de dados.", "error");
    }
  });
}

function bindEvents() {
  // Autenticação
  document.getElementById('btn-google-login').addEventListener('click', loginWithGoogle);
  document.getElementById('btn-denied-logout').addEventListener('click', logoutUser);
  document.getElementById('btn-logout').addEventListener('click', logoutUser);

  // Cabeçalho e Modais
  document.getElementById('btn-open-room').addEventListener('click', () => openModal('room-modal'));
  document.getElementById('btn-open-share').addEventListener('click', openShareModal);
  document.getElementById('btn-copy-link').addEventListener('click', copyShareLink);
  document.getElementById('btn-native-share').addEventListener('click', () => nativeShare(currentRoomCode));
  document.getElementById('btn-toggle-completed').addEventListener('click', toggleCompletedSection);
  document.getElementById('btn-open-clear').addEventListener('click', () => openModal('clear-confirm-modal'));

  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });

  bindModalBackdropClose();

  // Sugestões rápidas
  document.getElementById('quick-suggestions').addEventListener('click', (e) => {
    const chip = e.target.closest('.suggestion-chip');
    if (!chip) return;
    const input = document.getElementById('item-name');
    input.value = chip.dataset.suggestion;
    input.focus();
  });

  // Ações nos artigos (delegação de eventos)
  const handleItemAction = async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn || !currentRoomCode) return;

    const { action, id, completed } = btn.dataset;
    try {
      if (action === 'toggle') {
        await updateItem(currentRoomCode, id, { completed: completed === 'true' });
      } else if (action === 'edit') {
        const item = allItems.find(i => i.id === id);
        openEditModal(item);
      } else if (action === 'delete') {
        await deleteItem(currentRoomCode, id);
      }
    } catch (error) {
      console.error("Erro na ação do artigo:", error);
      showToast("Erro ao atualizar artigo.", "error");
    }
  };

  document.getElementById('active-items-container').addEventListener('click', handleItemAction);
  document.getElementById('completed-items-list').addEventListener('click', handleItemAction);

  // Adicionar artigo
  document.getElementById('add-item-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('item-name');
    const qtyInput = document.getElementById('item-qty');
    const unitInput = document.getElementById('item-unit');
    const catInput = document.getElementById('item-category');

    const name = nameInput.value.trim();
    if (!name || !currentRoomCode) return;

    const qty = parseFloat(qtyInput.value) || 1;
    const unit = unitInput.value;
    const category = catInput.value === 'Auto' ? detectCategory(name) : catInput.value;

    nameInput.value = '';
    qtyInput.value = '1';

    try {
      await addItem(currentRoomCode, {
        name,
        qty,
        unit,
        category,
        addedBy: currentUser?.email || ''
      });
    } catch (error) {
      console.error("Erro ao adicionar:", error);
      showToast("Erro ao guardar artigo.", "error");
    }
  });

  // Editar artigo
  document.getElementById('edit-item-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-item-id').value;
    const name = document.getElementById('edit-item-name').value.trim();
    const qty = parseFloat(document.getElementById('edit-item-qty').value) || 1;
    const unit = document.getElementById('edit-item-unit').value;
    const category = document.getElementById('edit-item-category').value;

    if (!id || !name || !currentRoomCode) return;

    try {
      await updateItem(currentRoomCode, id, { name, qty, unit, category });
      closeModal('edit-modal');
      showToast("Artigo atualizado!");
    } catch (error) {
      console.error("Erro ao editar:", error);
      showToast("Não foi possível guardar as alterações.", "error");
    }
  });

  // Renomear lista
  document.getElementById('rename-list-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const newName = document.getElementById('rename-list-input').value.trim();
    if (!newName || !currentRoomCode) return;

    try {
      await renameRoom(currentRoomCode, newName);
      closeModal('room-modal');
      showToast("Nome da lista atualizado!");
    } catch (error) {
      console.error("Erro ao renomear:", error);
      showToast("Erro ao atualizar o nome da lista.", "error");
    }
  });

  // Entrar noutra sala
  document.getElementById('join-room-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const codeInput = document.getElementById('join-code-input');
    const code = codeInput.value.trim().toUpperCase();
    if (code.length < 4) {
      showToast("Introduz um código válido.", "error");
      return;
    }
    codeInput.value = '';
    closeModal('room-modal');
    connectToRoom(code);
  });

  // Criar nova lista
  document.getElementById('btn-create-room').addEventListener('click', async () => {
    const newCode = generateRoomCode();
    closeModal('room-modal');
    connectToRoom(newCode);
    await createRoomMeta(newCode, "Lista de Compras");
    showToast(`Nova lista criada (${newCode})`);
  });

  // Confirmar limpar comprados
  document.getElementById('btn-confirm-clear').addEventListener('click', async () => {
    if (!currentRoomCode) return;
    const completed = allItems.filter(i => i.completed);
    try {
      await clearCompletedItems(currentRoomCode, completed);
      closeModal('clear-confirm-modal');
      showToast("Artigos comprados removidos!");
    } catch (error) {
      console.error("Erro ao limpar:", error);
      showToast("Erro ao limpar artigos.", "error");
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderQuickSuggestions();
  bindEvents();

  observeAuthState(
    (user) => {
      currentUser = user;
      const urlParams = new URLSearchParams(window.location.search);
      const roomFromUrl = urlParams.get('sala');
      const savedRoom = localStorage.getItem('lista_partilhada_last_room');
      const targetRoom = (roomFromUrl || savedRoom || generateRoomCode()).toUpperCase();
      connectToRoom(targetRoom);
    },
    () => {
      currentUser = null;
      detachRoomListeners();
    }
  );
});