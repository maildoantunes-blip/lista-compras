import { escapeHtml } from "../utils/helpers.js";

const COLOR_STYLES = {
  blue: { badge: "bg-blue-600 text-white", border: "border-blue-200 hover:border-blue-400", pill: "bg-blue-50 text-blue-700" },
  sky: { badge: "bg-sky-600 text-white", border: "border-sky-200 hover:border-sky-400", pill: "bg-sky-50 text-sky-700" },
  rose: { badge: "bg-rose-600 text-white", border: "border-rose-200 hover:border-rose-400", pill: "bg-rose-50 text-rose-700" },
  emerald: { badge: "bg-emerald-600 text-white", border: "border-emerald-200 hover:border-emerald-400", pill: "bg-emerald-50 text-emerald-700" },
  green: { badge: "bg-green-700 text-white", border: "border-green-200 hover:border-green-400", pill: "bg-green-50 text-green-700" },
  indigo: { badge: "bg-indigo-600 text-white", border: "border-indigo-200 hover:border-indigo-400", pill: "bg-indigo-50 text-indigo-700" },
  amber: { badge: "bg-amber-600 text-white", border: "border-amber-200 hover:border-amber-400", pill: "bg-amber-50 text-amber-700" },
  slate: { badge: "bg-slate-700 text-white", border: "border-slate-200 hover:border-slate-400", pill: "bg-slate-100 text-slate-700" }
};

// Mapeamento dos logótipos locais (ajusta a extensão para .svg se usares ficheiros SVG)
const STORE_LOGOS = {
  "lidl": "./assets/logos/lidl.svg",
  "aldi": "./assets/logos/aldi.svg",
  "continente": "./assets/logos/continente.png",
  "pingo-doce": "./assets/logos/pingo_doce.svg",
  "mercadona": "./assets/logos/mercadona.png",
  "action": "./assets/logos/action.png"
};

function renderStoreIcon(list, style) {
  const logoSrc = STORE_LOGOS[list.id];
  const initial = escapeHtml(list.name.charAt(0).toUpperCase());

  if (logoSrc) {
    return `
      <div class="w-11 h-11 rounded-xl bg-white border border-slate-100 flex items-center justify-center overflow-hidden shadow-xs shrink-0 p-1">
        <img 
          src="${logoSrc}" 
          alt="${escapeHtml(list.name)}" 
          class="w-full h-full object-contain"
          onerror="this.parentElement.outerHTML='<div class=\\'w-11 h-11 rounded-xl ${style.badge} font-extrabold text-base flex items-center justify-center shadow-xs shrink-0\\'>${initial}</div>'"
        />
      </div>
    `;
  }

  return `
    <div class="w-11 h-11 rounded-xl ${style.badge} font-extrabold text-base flex items-center justify-center shadow-xs shrink-0">
      ${initial}
    </div>
  `;
}

export function renderDashboard(lists) {
  const grid = document.getElementById("dashboard-lists-grid");
  const totalSummary = document.getElementById("dashboard-total-pending");
  if (!grid) return;

  const totalPending = lists.reduce((acc, l) => acc + l.pendingCount, 0);
  if (totalSummary) {
    totalSummary.textContent = totalPending === 0
      ? "Tudo comprado! Nenhum artigo pendente."
      : `${totalPending} ${totalPending === 1 ? "artigo por comprar" : "artigos por comprar"} no total`;
  }

  grid.innerHTML = lists.map(list => {
    const style = COLOR_STYLES[list.color] || COLOR_STYLES.slate;
    const statusText = list.pendingCount > 0
      ? `${list.pendingCount} por comprar`
      : (list.totalCount > 0 ? "Tudo no carrinho ✓" : "Lista vazia");

    return `
      <div data-open-list="${list.id}" role="button" tabindex="0" class="cursor-pointer text-left bg-white p-4 rounded-2xl border ${style.border} shadow-xs hover:shadow-md active:scale-[0.98] transition flex flex-col justify-between min-h-[116px] relative group">
        <div class="flex items-start justify-between gap-2 w-full">
          ${renderStoreIcon(list, style)}
          <div class="flex items-center gap-1.5">
            ${list.pendingCount > 0
              ? `<span class="px-2.5 py-1 rounded-full text-xs font-bold ${style.pill}">${list.pendingCount}</span>`
              : `<span class="px-2 py-1 rounded-full text-[11px] font-medium bg-slate-100 text-slate-400">0</span>`
            }
            <button type="button" data-delete-list="${list.id}" data-list-name="${escapeHtml(list.name)}" title="Eliminar lista" class="p-1.5 rounded-lg text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition">
              <svg class="w-4 h-4 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
        <div class="mt-3">
          <div class="font-bold text-slate-900 text-base truncate">${escapeHtml(list.name)}</div>
          <div class="text-xs text-slate-500 mt-0.5">${statusText}</div>
        </div>
      </div>
    `;
  }).join("");
}

export function renderQuickSwitcherBar(lists, activeListId) {
  const bar = document.getElementById("quick-list-switcher");
  if (!bar) return;

  bar.innerHTML = lists.map(list => {
    const isActive = list.id === activeListId;
    const baseClass = isActive
      ? "bg-slate-900 text-white border-slate-900 shadow-xs"
      : "bg-white text-slate-600 border-slate-200 hover:border-slate-300";

    return `
      <button type="button" data-switch-list="${list.id}" class="px-3 py-1.5 rounded-full border text-xs font-semibold transition shrink-0 flex items-center gap-1.5 ${baseClass}">
        <span>${escapeHtml(list.name)}</span>
        ${list.pendingCount > 0 ? `<span class="px-1.5 py-0.2 rounded-full text-[10px] ${isActive ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-700'}">${list.pendingCount}</span>` : ''}
      </button>
    `;
  }).join("");
}