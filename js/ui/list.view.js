import { CATEGORY_META, escapeHtml } from "../utils/helpers.js";

let completedCollapsed = false;

export function setSyncStatus(status) {
  const badge = document.getElementById('sync-badge');
  if (!badge) return;

  if (status === 'LIVE') {
    badge.className = 'inline-flex items-center gap-1 text-emerald-600 font-medium';
    badge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span><span>Em direto</span>';
  } else if (status === 'CONNECTING') {
    badge.className = 'inline-flex items-center gap-1 text-amber-600 font-medium';
    badge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span><span>A ligar...</span>';
  } else {
    badge.className = 'inline-flex items-center gap-1 text-rose-600 font-medium';
    badge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span><span>Offline / Erro</span>';
  }
}

export function renderQuickSuggestions() {
  const container = document.getElementById('quick-suggestions');
  if (!container) return;

  const defaults = ['Leite', 'Pão', 'Ovos', 'Bananas', 'Água', 'Café', 'Arroz', 'Azeite'];
  container.innerHTML = defaults.map(item =>
    `<button type="button" data-suggestion="${item}" class="suggestion-chip px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-600 hover:border-emerald-400 hover:text-emerald-700 transition shrink-0">+ ${item}</button>`
  ).join('');
}

export function toggleCompletedSection() {
  completedCollapsed = !completedCollapsed;
  document.getElementById('completed-chevron').textContent = completedCollapsed ? '▶' : '▼';
  document.getElementById('completed-items-list').classList.toggle('hidden', completedCollapsed);
}

export function renderItems(allItems) {
  const activeContainer = document.getElementById('active-items-container');
  const emptyState = document.getElementById('empty-state');
  const completedSection = document.getElementById('completed-section');
  const completedList = document.getElementById('completed-items-list');
  const completedCountEl = document.getElementById('completed-count');
  const summaryBar = document.getElementById('bottom-summary-bar');

  const activeItems = allItems.filter(i => !i.completed);
  const completedItems = allItems.filter(i => i.completed);

  if (allItems.length > 0) {
    summaryBar.classList.remove('hidden');
    const pct = Math.round((completedItems.length / allItems.length) * 100);
    document.getElementById('progress-text').textContent = `${completedItems.length} / ${allItems.length} artigos`;
    document.getElementById('progress-bar-fill').style.width = `${pct}%`;
  } else {
    summaryBar.classList.add('hidden');
  }

  if (allItems.length === 0) {
    activeContainer.innerHTML = '';
    completedSection.classList.add('hidden');
    emptyState.classList.remove('hidden');
    return;
  }
  emptyState.classList.add('hidden');

  const grouped = {};
  activeItems.forEach(item => {
    const cat = item.category || 'Outros';
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(item);
  });

  const sortedCategories = Object.keys(grouped).sort((a, b) => {
    const oa = CATEGORY_META[a]?.order || 99;
    const ob = CATEGORY_META[b]?.order || 99;
    return oa - ob;
  });

  activeContainer.innerHTML = sortedCategories.map(cat => {
    const icon = CATEGORY_META[cat]?.icon || '📦';
    const rows = grouped[cat].map(item => `
      <div class="flex items-center justify-between gap-3 p-3 bg-white rounded-xl border border-slate-200/80 shadow-xs hover:border-emerald-300 transition">
        <button type="button" data-action="toggle" data-id="${item.id}" data-completed="true" class="flex items-center gap-3 flex-1 text-left min-w-0">
          <span class="w-5 h-5 rounded-md border-2 border-slate-300 hover:border-emerald-500 flex items-center justify-center shrink-0 transition"></span>
          <div class="min-w-0 flex-1">
            <div class="text-sm font-semibold text-slate-800 truncate">${escapeHtml(item.name)}</div>
            <div class="text-xs text-slate-500">${item.qty} ${escapeHtml(item.unit || 'un')}</div>
          </div>
        </button>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" data-action="edit" data-id="${item.id}" title="Editar" class="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100">
            <svg class="w-4 h-4 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
          <button type="button" data-action="delete" data-id="${item.id}" title="Remover" class="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50">
            <svg class="w-4 h-4 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    `).join('');

    return `
      <div>
        <div class="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 px-1">
          <span>${icon}</span>
          <span>${escapeHtml(cat)}</span>
          <span class="text-slate-400 font-normal">(${grouped[cat].length})</span>
        </div>
        <div class="space-y-2">${rows}</div>
      </div>
    `;
  }).join('');

  if (completedItems.length > 0) {
    completedSection.classList.remove('hidden');
    completedCountEl.textContent = completedItems.length;
    completedList.classList.toggle('hidden', completedCollapsed);
    completedList.innerHTML = completedItems.map(item => `
      <div class="flex items-center justify-between gap-3 p-2.5 bg-slate-100/80 rounded-xl border border-slate-200/60">
        <button type="button" data-action="toggle" data-id="${item.id}" data-completed="false" class="flex items-center gap-3 flex-1 text-left min-w-0">
          <span class="w-5 h-5 rounded-md bg-emerald-600 text-white flex items-center justify-center shrink-0 text-xs font-bold">✓</span>
          <div class="min-w-0 flex-1">
            <div class="text-sm font-medium text-slate-400 line-through truncate">${escapeHtml(item.name)}</div>
            <div class="text-[11px] text-slate-400">${item.qty} ${escapeHtml(item.unit || 'un')}</div>
          </div>
        </button>
        <button type="button" data-action="delete" data-id="${item.id}" title="Remover" class="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg">
          <svg class="w-4 h-4 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    `).join('');
  } else {
    completedSection.classList.add('hidden');
  }
}