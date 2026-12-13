import { observeAuthState, loginWithGoogle, logoutUser } from "./services/auth.service.js";
import {
  ensureDefaultListsExist,
  subscribeToAllLists,
  detachAllListeners,
  createCustomList,
  renameList,
  deleteCustomList,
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
import { renderDashboard, renderQuickSwitcherBar } from "./ui/dashboard.view.js";
import {
  openModal,
  closeModal,
  openEditModal,
  bindModalBackdropClose
} from "./ui/modals.view.js";
import { detectCategory, showToast } from "./utils/helpers.js";

let currentUser = null;
let allLists = [];
let activeListId = null;
let listIdToDelete = null;

function showDashboardView() {
  activeListId = null;
  document.getElementById("view-dashboard").classList.remove("hidden");
  document.getElementById("view-list-detail").classList.add("hidden");
  document.getElementById("bottom-summary-bar").classList.add("hidden");
  renderDashboard(allLists);
}

function showListDetailView(listId) {
  const list = allLists.find(l => l.id === listId);
  if (!list) {
    showDashboardView();
    return;
  }

  activeListId = listId;
  document.getElementById("view-dashboard").classList.add("hidden");
  document.getElementById("view-list-detail").classList.remove("hidden");

  document.getElementById("list-title").textContent = list.name;
  document.getElementById("rename-list-input").value = list.name;

  const deleteBtn = document.getElementById("btn-delete-custom-list");
  if (deleteBtn) {
    deleteBtn.classList.remove("hidden");
  }

  renderQuickSwitcherBar(allLists, activeListId);
  renderItems(list.items);
}

function syncUIWithLatestData() {
  renderDashboard(allLists);
  if (activeListId) {
    const currentList = allLists.find(l => l.id === activeListId);
    if (currentList) {
      document.getElementById("list-title").textContent = currentList.name;
      renderQuickSwitcherBar(allLists, activeListId);
      renderItems(currentList.items);
    } else {
      showDashboardView();
    }
  }
}

function bindEvents() {
  // Autenticação
  document.getElementById("btn-google-login").addEventListener("click", loginWithGoogle);
  document.getElementById("btn-denied-logout").addEventListener("click", logoutUser);
  document.getElementById("btn-logout-dashboard").addEventListener("click", logoutUser);
  document.getElementById("btn-logout-detail").addEventListener("click", logoutUser);

  // Navegação Dashboard <-> Lista e Eliminar no Dashboard
  document.getElementById("btn-back-dashboard").addEventListener("click", showDashboardView);

  document.getElementById("dashboard-lists-grid").addEventListener("click", (e) => {
    const deleteBtn = e.target.closest("[data-delete-list]");
    if (deleteBtn) {
      e.stopPropagation();
      listIdToDelete = deleteBtn.dataset.deleteList;
      document.getElementById("delete-list-target-name").textContent = deleteBtn.dataset.listName || "esta lista";
      openModal("delete-list-modal");
      return;
    }

    const card = e.target.closest("[data-open-list]");
    if (card) showListDetailView(card.dataset.openList);
  });

  document.getElementById("btn-confirm-delete-list").addEventListener("click", async () => {
    if (!listIdToDelete) return;
    try {
      await deleteCustomList(listIdToDelete);
      listIdToDelete = null;
      closeModal("delete-list-modal");
      showToast("Lista eliminada.");
    } catch (error) {
      console.error("Erro ao eliminar lista:", error);
      showToast("Não foi possível eliminar a lista.", "error");
    }
  });

  document.getElementById("quick-list-switcher").addEventListener("click", (e) => {
    const pill = e.target.closest("[data-switch-list]");
    if (pill) showListDetailView(pill.dataset.switchList);
  });

  // Modais
  document.getElementById("btn-open-new-list").addEventListener("click", () => openModal("new-list-modal"));
  document.getElementById("btn-open-room").addEventListener("click", () => openModal("room-modal"));
  document.getElementById("btn-toggle-completed").addEventListener("click", toggleCompletedSection);
  document.getElementById("btn-open-clear").addEventListener("click", () => openModal("clear-confirm-modal"));

  document.querySelectorAll("[data-close-modal]").forEach(btn => {
    btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
  });
  bindModalBackdropClose();

  // Criar nova lista personalizada
  document.getElementById("new-list-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("new-list-name");
    const colorInput = document.getElementById("new-list-color");
    const name = nameInput.value.trim();
    if (!name) return;

    try {
      const newId = await createCustomList(name, colorInput.value);
      nameInput.value = "";
      closeModal("new-list-modal");
      showToast(`Lista "${name}" criada!`);
      showListDetailView(newId);
    } catch (error) {
      console.error("Erro ao criar lista:", error);
      showToast("Erro ao criar nova lista.", "error");
    }
  });

  // Renomear lista atual
  document.getElementById("rename-list-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const newName = document.getElementById("rename-list-input").value.trim();
    if (!newName || !activeListId) return;

    try {
      await renameList(activeListId, newName);
      closeModal("room-modal");
      showToast("Nome atualizado!");
    } catch (error) {
      console.error("Erro ao renomear:", error);
      showToast("Erro ao atualizar nome.", "error");
    }
  });

  // Apagar lista dentro das opções da lista
  document.getElementById("btn-delete-custom-list").addEventListener("click", async () => {
    if (!activeListId) return;
    try {
      await deleteCustomList(activeListId);
      closeModal("room-modal");
      showToast("Lista eliminada.");
      showDashboardView();
    } catch (error) {
      console.error("Erro ao apagar lista:", error);
      showToast("Não foi possível eliminar a lista.", "error");
    }
  });

  // Sugestões rápidas
  document.getElementById("quick-suggestions").addEventListener("click", (e) => {
    const chip = e.target.closest(".suggestion-chip");
    if (!chip) return;
    const input = document.getElementById("item-name");
    input.value = chip.dataset.suggestion;
    input.focus();
  });

  // Ações nos artigos
  const handleItemAction = async (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn || !activeListId) return;

    const currentList = allLists.find(l => l.id === activeListId);
    if (!currentList) return;

    const { action, id, completed } = btn.dataset;
    try {
      if (action === "toggle") {
        await updateItem(activeListId, id, { completed: completed === "true" });
      } else if (action === "edit") {
        const item = currentList.items.find(i => i.id === id);
        openEditModal(item);
      } else if (action === "delete") {
        await deleteItem(activeListId, id);
      }
    } catch (error) {
      console.error("Erro na ação:", error);
      showToast("Erro ao atualizar artigo.", "error");
    }
  };

  document.getElementById("active-items-container").addEventListener("click", handleItemAction);
  document.getElementById("completed-items-list").addEventListener("click", handleItemAction);

  // Adicionar artigo
  document.getElementById("add-item-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("item-name");
    const qtyInput = document.getElementById("item-qty");
    const unitInput = document.getElementById("item-unit");
    const catInput = document.getElementById("item-category");

    const name = nameInput.value.trim();
    if (!name || !activeListId) return;

    const qty = parseFloat(qtyInput.value) || 1;
    const unit = unitInput.value;
    const category = catInput.value === "Auto" ? detectCategory(name) : catInput.value;

    nameInput.value = "";
    qtyInput.value = "1";

    try {
      await addItem(activeListId, {
        name,
        qty,
        unit,
        category,
        addedBy: currentUser?.email || ""
      });
    } catch (error) {
      console.error("Erro ao adicionar:", error);
      showToast("Erro ao guardar artigo.", "error");
    }
  });

  // Editar artigo
  document.getElementById("edit-item-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("edit-item-id").value;
    const name = document.getElementById("edit-item-name").value.trim();
    const qty = parseFloat(document.getElementById("edit-item-qty").value) || 1;
    const unit = document.getElementById("edit-item-unit").value;
    const category = document.getElementById("edit-item-category").value;

    if (!id || !name || !activeListId) return;

    try {
      await updateItem(activeListId, id, { name, qty, unit, category });
      closeModal("edit-modal");
      showToast("Artigo atualizado!");
    } catch (error) {
      console.error("Erro ao editar:", error);
      showToast("Não foi possível guardar as alterações.", "error");
    }
  });

  // Limpar comprados
  document.getElementById("btn-confirm-clear").addEventListener("click", async () => {
    if (!activeListId) return;
    const currentList = allLists.find(l => l.id === activeListId);
    if (!currentList) return;

    const completed = currentList.items.filter(i => i.completed);
    try {
      await clearCompletedItems(activeListId, completed);
      closeModal("clear-confirm-modal");
      showToast("Artigos comprados removidos!");
    } catch (error) {
      console.error("Erro ao limpar:", error);
      showToast("Erro ao limpar artigos.", "error");
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderQuickSuggestions();
  bindEvents();

  observeAuthState(
    async (user) => {
      currentUser = user;
      setSyncStatus("CONNECTING");

      try {
        await ensureDefaultListsExist();
        subscribeToAllLists({
          onListsChange: (lists) => {
            setSyncStatus("LIVE");
            allLists = lists;
            syncUIWithLatestData();
          },
          onError: (error) => {
            console.error("Erro Firebase:", error);
            setSyncStatus("ERROR");
            showToast("Verifica as Regras no Firebase (nó 'lists').", "error");
          }
        });
      } catch (error) {
        console.error("Erro inicial:", error);
        setSyncStatus("ERROR");
      }
    },
    () => {
      currentUser = null;
      detachAllListeners();
    }
  );
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      console.warn("Service Worker não registado:", err);
    });
  });
}