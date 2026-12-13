export const CATEGORY_META = {
  "Frutas & Legumes": { icon: "🥬", order: 1 },
  "Laticínios & Frios": { icon: "🧀", order: 2 },
  "Padaria": { icon: "🥖", order: 3 },
  "Carne & Peixe": { icon: "🥩", order: 4 },
  "Mercearia": { icon: "🍝", order: 5 },
  "Higiene & Limpeza": { icon: "🧼", order: 6 },
  "Outros": { icon: "📦", order: 7 }
};

export function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const bg = type === 'error' ? 'bg-rose-600' : 'bg-slate-900';
  toast.className = `${bg} text-white text-sm font-medium px-4 py-3 rounded-2xl shadow-lg text-center transition-opacity duration-300`;
  toast.textContent = message;

  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('opacity-0');
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

export function detectCategory(name) {
  const n = name.toLowerCase();
  if (/(maçã|banana|laranja|limão|tomate|alface|cebola|alho|batata|cenoura|fruta|legume|pera|uva|morango|courgette|brócolos|espinafre)/.test(n)) return "Frutas & Legumes";
  if (/(leite|queijo|iogurte|manteiga|natas|ovo|fiambre|presunto|requeijão)/.test(n)) return "Laticínios & Frios";
  if (/(pão|broa|croissant|bolo|tosta|bolacha|carcaça|papo-seco)/.test(n)) return "Padaria";
  if (/(frango|carne|peixe|salmão|bacalhau|atum|bife|peru|porco|salsicha|hambúrguer|camarão)/.test(n)) return "Carne & Peixe";
  if (/(arroz|massa|esparguete|azeite|óleo|farinha|açúcar|sal|café|chá|cereal|feijão|grão|molho|água|sumo|vinho|cerveja)/.test(n)) return "Mercearia";
  if (/(papel|detergente|champô|sabonete|pasta|dentes|lixívia|amaciador|esponja|saco|lixo|desodorizante)/.test(n)) return "Higiene & Limpeza";
  return "Outros";
}

export function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

export function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}