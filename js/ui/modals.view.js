import { showToast } from "../utils/helpers.js";

export function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('hidden');
}

export function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('hidden');
}

export function openShareModal() {
  openModal('share-modal');
  const qrContainer = document.getElementById('qrcode-container');
  qrContainer.innerHTML = '';

  if (window.QRCode) {
    new window.QRCode(qrContainer, {
      text: window.location.href,
      width: 160,
      height: 160,
      colorDark: "#0f172a",
      colorLight: "#ffffff"
    });
  }
}

export function openEditModal(item) {
  if (!item) return;
  document.getElementById('edit-item-id').value = item.id;
  document.getElementById('edit-item-name').value = item.name;
  document.getElementById('edit-item-qty').value = item.qty;
  document.getElementById('edit-item-unit').value = item.unit || 'un';
  document.getElementById('edit-item-category').value = item.category || 'Outros';
  openModal('edit-modal');
}

export async function copyShareLink() {
  try {
    await navigator.clipboard.writeText(window.location.href);
    showToast("Link copiado para a área de transferência!");
  } catch {
    showToast("Não foi possível copiar o link.", "error");
  }
}

export async function nativeShare(roomCode) {
  const shareData = {
    title: 'ListaPartilhada',
    text: `Junta-te à minha lista de compras (Código: ${roomCode}):`,
    url: window.location.href
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
    } catch (err) {
      if (err.name !== 'AbortError') copyShareLink();
    }
  } else {
    copyShareLink();
  }
}

export function bindModalBackdropClose() {
  ['share-modal', 'room-modal', 'edit-modal', 'clear-confirm-modal'].forEach(modalId => {
    const el = document.getElementById(modalId);
    if (el) {
      el.addEventListener('click', (e) => {
        if (e.target.id === modalId) closeModal(modalId);
      });
    }
  });
}