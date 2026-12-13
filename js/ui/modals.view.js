export function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove("hidden");
}

export function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add("hidden");
}

export function openEditModal(item) {
  if (!item) return;
  document.getElementById("edit-item-id").value = item.id;
  document.getElementById("edit-item-name").value = item.name;
  document.getElementById("edit-item-qty").value = item.qty;
  document.getElementById("edit-item-unit").value = item.unit || "un";
  document.getElementById("edit-item-category").value = item.category || "Outros";
  openModal("edit-modal");
}

export function bindModalBackdropClose() {
  ["new-list-modal", "room-modal", "edit-modal", "clear-confirm-modal", "delete-list-modal"].forEach(modalId => {
    const el = document.getElementById(modalId);
    if (el) {
      el.addEventListener("click", (e) => {
        if (e.target.id === modalId) closeModal(modalId);
      });
    }
  });
}