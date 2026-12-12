let activeEconomy = null;
let activeChannelId = 'geral';
let modalTarget = null;
let economySyncInterval = null;

let channelModalState = { mode: 'create', categoryId: null, channelId: null, type: 'chat' };
let categoryModalState = { mode: 'create', categoryId: null };

// Itens sem horas (valores unitários por 1 = organização)
const CALC_ITEMS_ORG = {
  'erva': { label: 'Erva', preco: 1140 },
  'anfetamina': { label: 'Anfetamina', preco: 1300 },
  'heroina': { label: 'Heroína', preco: 1200 },
  'kratom': { label: 'Kratom', preco: 1350 },
  'petroleo': { label: 'Petróleo', preco: 11250 }
};

// Itens sem horas (valores unitários por 1 = civil)
const CALC_ITEMS_CIVIL = {
  'erva': { label: 'Erva', preco: 916 },
  'anfetamina': { label: 'Anfetamina', preco: 1033 },
  'heroina': { label: 'Heroína', preco: 916 },
  'kratom': { label: 'Kratom', preco: 1033 },
  'petroleo': { label: 'Petróleo', preco: 8666 }
};

function getCalcItemsByPrefix(prefix = 'org') {
  return prefix === 'civil' ? CALC_ITEMS_CIVIL : CALC_ITEMS_ORG;
}

// Armas e peças necessárias por unidade
const WEAPON_ITEMS = {
  'ak47': {
    label: 'AK47',
    custo: 450000,
    pecas: ['Cano Rifle', 'Estrutura AR', 'Coronha AR', 'Grip AR', 'Magazine Rifle', 'Cabo AK47']
  },
  'g2': {
    label: 'G2',
    custo: 435000,
    pecas: ['Cano Rifle', 'Estrutura AR', 'Coronha AR', 'Grip AR', 'Magazine Rifle', 'Cabo SMG']
  },
  'qbz': {
    label: 'QBZ',
    custo: 420000,
    pecas: ['Cano Rifle', 'Estrutura AR', 'Coronha AR', 'Grip AR', 'Magazine Rifle', 'Cabo Rifle']
  },
  'p90': {
    label: 'P90',
    custo: 360000,
    pecas: ['Cano Rifle', 'Cabo Rifle', 'Magazine Rifle', 'Estrutura Semi-Rifle', 'Coronha Semi-Rifle', 'Grip Semi-Rifle']
  },
  'shotgun_tatica': {
    label: 'Shotgun Tática',
    custo: 330000,
    pecas: ['Cano Rifle', 'Estrutura Semi-Rifle', 'Grip Semi-Rifle', 'Magazine Shotgun', 'Coronha Semi-Rifle']
  },
  'g36': {
    label: 'G36',
    custo: 330000,
    pecas: ['Cano Rifle', 'Estrutura AR', 'Magazine Rifle', 'Cabo Rifle']
  },
  'mini_drako': {
    label: 'Mini Drako',
    custo: 330000,
    pecas: ['Cano Rifle', 'Estrutura AR', 'Grip AR', 'Magazine Rifle']
  },
  'tommy': {
    label: 'Tommy',
    custo: 300000,
    pecas: ['Cano Tommy', 'Estrutura SMG', 'Grip Tommy', 'Magazine SMG', 'Coronha Semi-Rifle', 'Cabo SMG']
  },
  'mpx': {
    label: 'MPX',
    custo: 285000,
    pecas: ['Cano SMG', 'Estrutura Semi-Rifle', 'Magazine Rifle', 'Grip Semi-Rifle', 'Coronha SMG']
  },
  'tec9': {
    label: 'TEC-9',
    custo: 240000,
    pecas: ['Cano SMG', 'Estrutura SMG', 'Magazine SMG', 'Cabo SMG']
  },
  'spaz12': {
    label: 'Spaz 12',
    custo: 240000,
    pecas: []
  },
  'micro_uzi': {
    label: 'Micro-Uzi',
    custo: 210000,
    pecas: ['Cano SMG', 'Estrutura SMG', 'Coronha SMG', 'Magazine SMG']
  },
  'desert_eagle': {
    label: 'Desert Eagle',
    custo: 75000,
    pecas: []
  }
};

// Requisitos de Encomendas e Aços por unidade produzida (sem impacto financeiro)
const CRAFT_MATERIALS_WEAPONS = {
  'deagle': { label: 'Deagle', encomendas: 0, acos: 3 },
  'micro_uzi': { label: 'Micro Uzi', encomendas: 4, acos: 1 },
  'tec9': { label: 'Tec 9', encomendas: 4, acos: 1 },
  'mpx': { label: 'Mpx', encomendas: 5, acos: 1 },
  'tommy_gun': { label: 'Tommy Gun', encomendas: 6, acos: 1 },
  'mini_drako': { label: 'Mini drako', encomendas: 4, acos: 1 },
  'shotgun_tatica': { label: 'Shotgun Tática', encomendas: 5, acos: 2 },
  'p90': { label: 'P90', encomendas: 6, acos: 1 },
  'qbz': { label: 'QBZ', encomendas: 6, acos: 2 },
  'ak47': { label: 'AK-47', encomendas: 6, acos: 2 },
  'ak12': { label: 'Ak-12', encomendas: 0, acos: 6 },
  'g36': { label: 'G36', encomendas: 4, acos: 2 },
  'g2': { label: 'G2', encomendas: 6, acos: 2 },
  'spas12': { label: 'Spas 12', encomendas: 0, acos: 4 }
};

// Acessórios sem %
const ACCESSORY_ITEMS = {
  'drone': { label: 'Drone', custo: 1350000 },
  'mira': { label: 'Mira', custo: 180000 },
  'id_falso': { label: 'Id Falso', custo: 90000 },
  'compensador': { label: 'Compensador', custo: 75000 },
  'mira_holografica': { label: 'Mira Holográfica', custo: 60000 },
  'oxycodona': { label: 'Oxycodona', custo: 60000 },
  'coletes': { label: 'Coletes', custo: 45000 },
  'carregador_estendido': { label: 'Carregador Estendido', custo: 45000 }
};

function touchEconomyTimestamp(econ) {
  if (!econ || typeof econ !== 'object') return;
  econ.updatedAt = Date.now();
}

function mergeEconomyLists(localArr, cloudArr) {
  const a = Array.isArray(localArr) ? localArr : [];
  const b = Array.isArray(cloudArr) ? cloudArr : [];
  if (a.length === 0) return [...b];
  if (b.length === 0) return [...a];
  return a.length >= b.length ? [...a] : [...b];
}

function mergeEconomyMaps(localMap, cloudMap) {
  const out = {};
  const keys = new Set([
    ...Object.keys(cloudMap || {}),
    ...Object.keys(localMap || {})
  ]);
  keys.forEach(k => {
    const lArr = Array.isArray(localMap?.[k]) ? localMap[k] : [];
    const cArr = Array.isArray(cloudMap?.[k]) ? cloudMap[k] : [];
    out[k] = mergeEconomyLists(lArr, cArr);
  });
  return out;
}

function hydrateEconomyState(econ) {
  if (!econ || typeof econ !== 'object') return econ;
  if (!econ.emoji) econ.emoji = '💰';
  if (!Array.isArray(econ.members)) econ.members = econ.owner ? [econ.owner] : [];
  if (typeof currentUser !== 'undefined' && currentUser && econ.owner === currentUser && !econ.members.includes(currentUser)) {
    econ.members.unshift(currentUser);
  }
  if (!Array.isArray(econ.movimentos)) econ.movimentos = [];
  if (!Array.isArray(econ.weaponPurchases)) econ.weaponPurchases = [];
  if (!econ.chatMessages || typeof econ.chatMessages !== 'object') econ.chatMessages = {};
  if (!econ.prints || typeof econ.prints !== 'object') econ.prints = {};
  if (!Array.isArray(econ.deletedCategoryIds)) econ.deletedCategoryIds = [];
  if (!Array.isArray(econ.deletedChannelIds)) econ.deletedChannelIds = [];
  if (typeof econ.acumulado !== 'number' || isNaN(econ.acumulado)) econ.acumulado = Number(econ.acumulado || 0);
  if (!econ.updatedAt) econ.updatedAt = Date.now();
  return econ;
}

function resolveLatestEconomy(localEcon, cloudEcon) {
  if (!localEcon && !cloudEcon) return null;
  if (!localEcon) return hydrateEconomyState({ ...cloudEcon });
  if (!cloudEcon) return hydrateEconomyState({ ...localEcon });

  const lTime = Number(localEcon.updatedAt || 0);
  const cTime = Number(cloudEcon.updatedAt || 0);
  const base = cTime > lTime ? { ...cloudEcon } : { ...localEcon };
  const other = cTime > lTime ? localEcon : cloudEcon;

  base.emoji = base.emoji || other.emoji || '💰';
  base.members = Array.from(new Set([...(base.members || []), ...(other.members || [])]));
  base.deletedCategoryIds = Array.from(new Set([...(base.deletedCategoryIds || []), ...(other.deletedCategoryIds || [])]));
  base.deletedChannelIds = Array.from(new Set([...(base.deletedChannelIds || []), ...(other.deletedChannelIds || [])]));

  if ((other.movimentos || []).length > (base.movimentos || []).length && cTime === lTime) {
    base.movimentos = [...other.movimentos];
  }
  if ((other.weaponPurchases || []).length > (base.weaponPurchases || []).length && cTime === lTime) {
    base.weaponPurchases = [...other.weaponPurchases];
  }

  base.chatMessages = mergeEconomyMaps(base.chatMessages, other.chatMessages);
  base.prints = mergeEconomyMaps(base.prints, other.prints);

  if (!Array.isArray(base.categories) || base.categories.length === 0) {
    base.categories = Array.isArray(other.categories) ? [...other.categories] : [];
  }

  return hydrateEconomyState(base);
}

function persistEconomy(options = {}) {
  if (!activeEconomy) return Promise.resolve();
  if (activeEconomy._deletedForever) {
    return removeEconomyForever(activeEconomy.id);
  }
  touchEconomyTimestamp(activeEconomy);
  hydrateEconomyState(activeEconomy);

  const allEconomies = loadAllEconomies();
  allEconomies[activeEconomy.id] = activeEconomy;
  saveAllEconomies(allEconomies);

  if (typeof pushEconomyToCloud === 'function') {
    const req = Promise.resolve(pushEconomyToCloud(activeEconomy)).catch(() => {});
    if (options.waitCloud) return req;
  }
  return Promise.resolve();
}

async function removeEconomyForever(economyId) {
  if (!economyId) return;
  const allEconomies = loadAllEconomies();
  delete allEconomies[economyId];
  saveAllEconomies(allEconomies);

  if (typeof deleteEconomyFromCloud === 'function') {
    await deleteEconomyFromCloud(economyId).catch(() => {});
  }
}

async function refreshActiveEconomyFromCloud(forceRender = false) {
  if (!activeEconomy || activeEconomy._deletedForever) return;
  if (typeof syncEconomiesFromCloud === 'function') {
    await Promise.resolve(syncEconomiesFromCloud()).catch(() => {});
  }
  const allEconomies = loadAllEconomies();
  const cloudVersion = allEconomies[activeEconomy.id];
  if (!cloudVersion || cloudVersion._deletedForever) return;

  const merged = resolveLatestEconomy(activeEconomy, cloudVersion);
  ensurePresetCategoriesOnEconomy(merged);
  activeEconomy = merged;
  allEconomies[activeEconomy.id] = activeEconomy;
  saveAllEconomies(allEconomies);

  if (forceRender) {
    renderSidebar();
    await renderMembers();
    renderActiveChannel();
  }
}

function captureFormDrafts() {
  const activeEl = document.activeElement;
  const focusedId = activeEl && activeEl.id ? activeEl.id : null;
  const selectionStart = activeEl && typeof activeEl.selectionStart === 'number' ? activeEl.selectionStart : null;
  const selectionEnd = activeEl && typeof activeEl.selectionEnd === 'number' ? activeEl.selectionEnd : null;

  const getVal = (id) => {
    const el = document.getElementById(id);
    return el ? el.value : undefined;
  };

  return {
    focusedId,
    selectionStart,
    selectionEnd,
    values: {
      'acumulado-adjust-input': getVal('acumulado-adjust-input'),
      'org-calc-item': getVal('org-calc-item'),
      'org-calc-qtd': getVal('org-calc-qtd'),
      'org-calc-bairro': getVal('org-calc-bairro'),
      'org-calc-desc': getVal('org-calc-desc'),
      'civil-calc-item': getVal('civil-calc-item'),
      'civil-calc-qtd': getVal('civil-calc-qtd'),
      'civil-calc-desc': getVal('civil-calc-desc'),
      'weapon-select': getVal('weapon-select'),
      'weapon-qtd': getVal('weapon-qtd'),
      'weapon-craft-pct': getVal('weapon-craft-pct'),
      'weapon-parts-pct': getVal('weapon-parts-pct'),
      'weapon-note': getVal('weapon-note'),
      'accessory-select': getVal('accessory-select'),
      'accessory-qtd': getVal('accessory-qtd'),
      'accessory-note': getVal('accessory-note'),
      'craft-mat-weapon': getVal('craft-mat-weapon'),
      'craft-mat-encomendas': getVal('craft-mat-encomendas'),
      'craft-mat-acos': getVal('craft-mat-acos'),
      'craft-mat-target-qtd': getVal('craft-mat-target-qtd'),
      'chat-input': getVal('chat-input'),
      'print-note-input': getVal('print-note-input'),
      'free-calc-expr': getVal('free-calc-expr')
    }
  };
}

function restoreFormDrafts(draft) {
  if (!draft || !draft.values) return;

  Object.entries(draft.values).forEach(([id, val]) => {
    if (val === undefined) return;
    const el = document.getElementById(id);
    if (el && el.value !== val) {
      el.value = val;
    }
  });

  if (document.getElementById('org-calc-item')) updateCalcPreview('org');
  if (document.getElementById('civil-calc-item')) updateCalcPreview('civil');
  if (document.getElementById('weapon-select')) updateWeaponOrderPreview();
  if (document.getElementById('accessory-select')) updateAccessoryOrderPreview();
  if (document.getElementById('craft-mat-weapon')) updateCraftMaterialsPreview();
  if (document.getElementById('free-calc-expr')) previewFreeCalc();

  if (draft.focusedId) {
    const target = document.getElementById(draft.focusedId);
    if (target && document.activeElement !== target) {
      target.focus({ preventScroll: true });
      if (
        draft.selectionStart !== null &&
        draft.selectionEnd !== null &&
        typeof target.setSelectionRange === 'function'
      ) {
        try {
          target.setSelectionRange(draft.selectionStart, draft.selectionEnd);
        } catch (e) {}
      }
    }
  }
}

function startEconomyLiveSync() {
  if (economySyncInterval) clearInterval(economySyncInterval);
  economySyncInterval = setInterval(() => {
    if (!activeEconomy || activeEconomy._deletedForever) return;
    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'SELECT') return;
    refreshActiveEconomyFromCloud(true).catch(() => {});
  }, 4000);
}

function ensurePresetCategoriesOnEconomy(economy) {
  if (!economy || economy._deletedForever) return;
  hydrateEconomyState(economy);

  let geralCat = economy.categories.find(
    c => c.id === 'cat_geral' || (c.channels || []).some(ch => ch.id === 'geral')
  );
  if (!geralCat && !economy.deletedCategoryIds.includes('cat_geral')) {
    geralCat = {
      id: 'cat_geral',
      name: 'GERAL',
      isDefault: true,
      channels: [{ id: 'geral', name: 'geral', type: 'geral', isDefault: true }]
    };
    economy.categories.unshift(geralCat);
  }
  if (geralCat) {
    if (!Array.isArray(geralCat.channels)) geralCat.channels = [];
    if (!geralCat.channels.some(ch => ch.id === 'geral') && !economy.deletedChannelIds.includes('geral')) {
      geralCat.channels.unshift({ id: 'geral', name: 'geral', type: 'geral', isDefault: true });
    }
    if (!geralCat.channels.some(ch => ch.id === 'calculadora') && !economy.deletedChannelIds.includes('calculadora')) {
      const geralIdx = geralCat.channels.findIndex(ch => ch.id === 'geral');
      geralCat.channels.splice(geralIdx + 1, 0, {
        id: 'calculadora',
        name: 'calculadora',
        type: 'calculator',
        isDefault: true
      });
    }
  }

  const presetCats = typeof getDefaultPresetCategories === 'function' ? getDefaultPresetCategories() : [];

  presetCats.forEach(presetCat => {
    if (economy.deletedCategoryIds.includes(presetCat.id)) return;

    let targetCat = economy.categories.find(
      c => c.id === presetCat.id || (c.name && c.name.trim().toUpperCase() === presetCat.name.trim().toUpperCase())
    );

    if (!targetCat) {
      targetCat = {
        id: presetCat.id,
        name: presetCat.name,
        isDefault: false,
        channels: []
      };
      economy.categories.push(targetCat);
    }

    if (!Array.isArray(targetCat.channels)) targetCat.channels = [];

    (presetCat.channels || []).forEach(ch => {
      if (economy.deletedChannelIds.includes(ch.id)) return;

      const isLegacyCombined = ch.id === 'ch_comprar_armas' || ch.type === 'buy_weapons';
      if (isLegacyCombined) return;

      const existing = targetCat.channels.find(
        item => item.id === ch.id || item.name.trim().toLowerCase() === ch.name.trim().toLowerCase()
      );
      if (existing) {
        if (targetCat.id === 'cat_precos') {
          existing.type = ch.type;
          if (ch.type === 'print' && !Array.isArray(economy.prints[existing.id])) {
            economy.prints[existing.id] = [];
          }
        }
      } else {
        const uniqueId = targetCat.channels.some(item => item.id === ch.id)
          ? `${ch.id}_${Math.random().toString(36).slice(2, 6)}`
          : ch.id;
        targetCat.channels.push({
          id: uniqueId,
          name: ch.name,
          type: ch.type,
          isDefault: false
        });
        if (ch.type === 'chat' && !Array.isArray(economy.chatMessages[uniqueId])) {
          economy.chatMessages[uniqueId] = [];
        }
        if (ch.type === 'print' && !Array.isArray(economy.prints[uniqueId])) {
          economy.prints[uniqueId] = [];
        }
      }
    });
  });

  // Remover antigo canal combinado (#comprar-armas-acessorios) de todas as categorias
  let hadLegacyCombined = false;
  economy.categories.forEach(c => {
    if (!Array.isArray(c.channels)) return;
    const before = c.channels.length;
    c.channels = c.channels.filter(
      ch => ch.id !== 'ch_comprar_armas' && ch.type !== 'buy_weapons'
    );
    if (c.channels.length !== before) hadLegacyCombined = true;
  });

  if (geralCat) {
    if (!Array.isArray(geralCat.channels)) geralCat.channels = [];

    const hasWeaponsTab = economy.categories.some(c =>
      (c.channels || []).some(ch => ch.id === 'ch_comprar_armas_only' || ch.type === 'buy_weapons_only')
    );
    if (!hasWeaponsTab && !economy.deletedChannelIds.includes('ch_comprar_armas_only')) {
      geralCat.channels.push({
        id: 'ch_comprar_armas_only',
        name: 'comprar-armas',
        type: 'buy_weapons_only',
        isDefault: false
      });
    }

    const hasAccessoriesTab = economy.categories.some(c =>
      (c.channels || []).some(ch => ch.id === 'ch_comprar_acessorios_only' || ch.type === 'buy_accessories_only')
    );
    if (!hasAccessoriesTab && !economy.deletedChannelIds.includes('ch_comprar_acessorios_only')) {
      geralCat.channels.push({
        id: 'ch_comprar_acessorios_only',
        name: 'comprar-acessorios',
        type: 'buy_accessories_only',
        isDefault: false
      });
    }

    if (hadLegacyCombined && activeChannelId === 'ch_comprar_armas') {
      activeChannelId = 'ch_comprar_armas_only';
    }
  }
}

async function loadActiveEconomy(id) {
  if (typeof syncEconomiesFromCloud === 'function') {
    await Promise.resolve(syncEconomiesFromCloud()).catch(() => {});
  }
  const allEconomies = loadAllEconomies();
  activeEconomy = allEconomies[id];
  if (!activeEconomy || activeEconomy._deletedForever) return;

  hydrateEconomyState(activeEconomy);

  if (!Array.isArray(activeEconomy.categories) || activeEconomy.categories.length === 0) {
    activeEconomy = { ...createEconomyTemplate(activeEconomy.name, currentUser), id: activeEconomy.id };
  }

  ensurePresetCategoriesOnEconomy(activeEconomy);

  activeChannelId = 'geral';
  applyTheme(activeEconomy.theme || 'dark');
  document.getElementById('sidebar-economy-name').textContent = `${activeEconomy.emoji || '💰'} ${activeEconomy.name}`;
  if (typeof updateTopbarUserDisplay === 'function') {
    updateTopbarUserDisplay(currentUser);
  }
  await persistEconomy({ waitCloud: true });
  renderSidebar();
  await renderMembers();
  renderActiveChannel();
  startEconomyLiveSync();
}

async function deleteCurrentEconomyForever() {
  if (!activeEconomy) return;
  const idToDelete = activeEconomy.id;
  activeEconomy._deletedForever = true;
  if (economySyncInterval) clearInterval(economySyncInterval);
  await removeEconomyForever(idToDelete);
  activeEconomy = null;
  if (typeof renderEconomiesDashboard === 'function') {
    renderEconomiesDashboard();
  }
}

function applyTheme(theme) {
  if (!activeEconomy) return;
  activeEconomy.theme = theme === 'light' ? 'light' : 'dark';
  document.body.classList.toggle('theme-light', activeEconomy.theme === 'light');
  const btn = document.getElementById('theme-toggle-btn');
  if (btn) btn.textContent = activeEconomy.theme === 'light' ? '🌙' : '☀️';
  persistEconomy();
}

function toggleTheme() {
  if (!activeEconomy) return;
  applyTheme(activeEconomy.theme === 'light' ? 'dark' : 'light');
}

function formatMoney(val) {
  return Number(val || 0).toLocaleString('pt-PT') + ' €';
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}

function findChannelById(channelId) {
  for (const cat of activeEconomy.categories) {
    const found = (cat.channels || []).find(ch => ch.id === channelId);
    if (found) return { category: cat, channel: found };
  }
  return null;
}

/* ================= PESSOAS NA ECONOMIA (APENAS AMIGOS) ================= */
async function addPerson() {
  if (!activeEconomy) return;
  const input = document.getElementById('member-name-input');
  if (!input) return;
  const raw = input.value.trim();
  if (!raw) return;

  const targetUsername = raw.includes('#') ? raw.split('#')[0].trim() : raw;

  try {
    await persistEconomy({ waitCloud: true });
    await sendEconomyInviteInCloud(activeEconomy, currentUser, targetUsername);
    input.value = '';
    alert(`Convite enviado para ${targetUsername}! Quando aceitar, verá todas as mensagens, valores e alterações da economia.`);
    await renderMembers();
  } catch (err) {
    alert(err.message || 'Só podes convidar pessoas que sejam teus amigos.');
  }
}

function removePerson(idx) {
  if (!activeEconomy || !Array.isArray(activeEconomy.members)) return;
  activeEconomy.members.splice(idx, 1);
  persistEconomy();
  renderMembers();
}

async function renderMembers() {
  if (!activeEconomy) return;
  const members = activeEconomy.members || [];
  const countEl = document.getElementById('members-count');
  const listEl = document.getElementById('members-list');
  const inputEl = document.getElementById('member-name-input');

  if (countEl) countEl.textContent = String(members.length);
  if (!listEl) return;

  let friendNames = [];
  try {
    const { friends } = await fetchFriendshipsForUser(currentUser);
    friendNames = (friends || []).map(f => f.username);
  } catch (err) {
    friendNames = [];
  }

  if (inputEl) {
    inputEl.placeholder = friendNames.length > 0
      ? `Amigo (${friendNames[0]})`
      : 'Apenas amigos';
  }

  const quickFriendsHtml = friendNames.length > 0
    ? `
      <div style="display:flex; flex-wrap:wrap; gap:4px; margin-bottom:6px;">
        ${friendNames.map(fn => `
          <button type="button" class="btn-mini-ghost" style="padding:3px 7px; font-size:11px;" title="Convidar ${escapeHtml(fn)}" onclick="inviteFriendQuick('${escapeHtml(fn)}')">
            + ${escapeHtml(fn)}
          </button>
        `).join('')}
      </div>
    `
    : `<div style="font-size:11px; color:var(--text-muted); padding:0 2px 4px;">Adiciona amigos no Painel para convidar.</div>`;

  const membersHtml = members.length === 0
    ? '<div style="font-size:11.5px; color:var(--text-muted); padding:2px 4px;">Nenhuma pessoa adicionada.</div>'
    : members.map((person, idx) => `
      <div class="member-item">
        <span class="member-name">👤 ${escapeHtml(person)}</span>
        <button type="button" class="member-remove-btn" title="Remover pessoa" onclick="removePerson(${idx})">✕</button>
      </div>
    `).join('');

  listEl.innerHTML = quickFriendsHtml + membersHtml;
}

async function inviteFriendQuick(friendUsername) {
  if (!activeEconomy || !friendUsername) return;
  try {
    await persistEconomy({ waitCloud: true });
    await sendEconomyInviteInCloud(activeEconomy, currentUser, friendUsername);
    alert(`Convite enviado para ${friendUsername}!`);
  } catch (err) {
    alert(err.message || 'Erro ao enviar convite.');
  }
}

/* ================= ABAS / MODAIS DE CATEGORIA E CANAL ================= */
function openCategoryModal(mode, categoryId = null) {
  categoryModalState = { mode, categoryId };
  const modal = document.getElementById('category-modal');
  const titleEl = document.getElementById('category-modal-title');
  const submitEl = document.getElementById('category-modal-submit');
  const inputEl = document.getElementById('category-modal-name');

  if (mode === 'rename') {
    const cat = activeEconomy.categories.find(c => c.id === categoryId);
    if (!cat) return;
    titleEl.textContent = 'Renomear Categoria';
    submitEl.textContent = 'Guardar Nome';
    inputEl.value = cat.name;
  } else {
    titleEl.textContent = 'Nova Categoria';
    submitEl.textContent = 'Criar Categoria';
    inputEl.value = '';
  }

  modal.classList.remove('hidden');
  setTimeout(() => inputEl.focus(), 30);
}

function closeCategoryModal(event) {
  if (event && event.target !== event.currentTarget) return;
  document.getElementById('category-modal').classList.add('hidden');
}

document.getElementById('category-modal-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const inputEl = document.getElementById('category-modal-name');
  const limpo = inputEl.value.trim();
  if (!limpo) return;

  if (categoryModalState.mode === 'rename') {
    const cat = activeEconomy.categories.find(c => c.id === categoryModalState.categoryId);
    if (cat) cat.name = limpo;
  } else {
    activeEconomy.categories.push({
      id: 'cat_' + Date.now(),
      name: limpo,
      isDefault: false,
      channels: []
    });
  }

  persistEconomy();
  renderSidebar();
  closeCategoryModal();
});

function selectChannelTypeChoice(type) {
  channelModalState.type = type === 'print' ? 'print' : 'chat';
  document.getElementById('choice-type-chat').classList.toggle('active', channelModalState.type === 'chat');
  document.getElementById('choice-type-print').classList.toggle('active', channelModalState.type === 'print');
}

function openCreateChannelModal(categoryId) {
  channelModalState = { mode: 'create', categoryId, channelId: null, type: 'chat' };
  document.getElementById('channel-modal-title').textContent = 'Criar Novo Canal';
  document.getElementById('channel-modal-submit').textContent = 'Criar Canal';
  document.getElementById('channel-modal-name').value = '';
  document.getElementById('channel-type-picker-group').classList.remove('hidden');
  selectChannelTypeChoice('chat');

  const modal = document.getElementById('channel-modal');
  modal.classList.remove('hidden');
  setTimeout(() => document.getElementById('channel-modal-name').focus(), 30);
}

function openRenameChannelModal(event, channelId) {
  event.stopPropagation();
  const info = findChannelById(channelId);
  if (!info) return;

  channelModalState = {
    mode: 'rename',
    categoryId: info.category.id,
    channelId: info.channel.id,
    type: info.channel.type
  };
  document.getElementById('channel-modal-title').textContent = 'Renomear Canal';
  document.getElementById('channel-modal-submit').textContent = 'Guardar Nome';
  document.getElementById('channel-modal-name').value = info.channel.name;
  document.getElementById('channel-type-picker-group').classList.add('hidden');

  const modal = document.getElementById('channel-modal');
  modal.classList.remove('hidden');
  setTimeout(() => document.getElementById('channel-modal-name').focus(), 30);
}

function closeChannelModal(event) {
  if (event && event.target !== event.currentTarget) return;
  document.getElementById('channel-modal').classList.add('hidden');
}

document.getElementById('channel-modal-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const inputEl = document.getElementById('channel-modal-name');
  const limpo = inputEl.value.trim();
  if (!limpo) return;

  if (channelModalState.mode === 'rename') {
    const info = findChannelById(channelModalState.channelId);
    if (info) info.channel.name = limpo;
    persistEconomy();
    renderSidebar();
    renderActiveChannel();
    closeChannelModal();
    return;
  }

  const cat = activeEconomy.categories.find(c => c.id === channelModalState.categoryId);
  if (!cat) return;

  const type = channelModalState.type === 'print' ? 'print' : 'chat';
  const chId = 'ch_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5);
  cat.channels.push({
    id: chId,
    name: limpo,
    type,
    isDefault: false
  });

  if (type === 'chat') activeEconomy.chatMessages[chId] = [];
  if (type === 'print') activeEconomy.prints[chId] = [];

  activeChannelId = chId;
  persistEconomy();
  renderSidebar();
  renderActiveChannel();
  closeChannelModal();
});

function deleteCategory(categoryId) {
  if (!activeEconomy) return;
  const cat = activeEconomy.categories.find(c => c.id === categoryId);
  if (!cat) return;
  const temGeral = (cat.channels || []).some(ch => ch.id === 'geral' || ch.id === 'calculadora');
  if (temGeral) return alert('A categoria GERAL não pode ser apagada.');

  if (!Array.isArray(activeEconomy.deletedCategoryIds)) activeEconomy.deletedCategoryIds = [];
  if (!Array.isArray(activeEconomy.deletedChannelIds)) activeEconomy.deletedChannelIds = [];

  if (!activeEconomy.deletedCategoryIds.includes(categoryId)) {
    activeEconomy.deletedCategoryIds.push(categoryId);
  }
  (cat.channels || []).forEach(ch => {
    if (!activeEconomy.deletedChannelIds.includes(ch.id)) {
      activeEconomy.deletedChannelIds.push(ch.id);
    }
    delete activeEconomy.chatMessages[ch.id];
    delete activeEconomy.prints[ch.id];
  });

  activeEconomy.categories = activeEconomy.categories.filter(c => c.id !== categoryId);
  if (!findChannelById(activeChannelId)) {
    activeChannelId = 'geral';
  }
  persistEconomy();
  renderSidebar();
  renderActiveChannel();
}

function deleteChannel(event, channelId) {
  event.stopPropagation();
  if (!activeEconomy) return;
  if (channelId === 'geral' || channelId === 'calculadora') {
    return alert('Este canal base da GERAL não pode ser apagado.');
  }

  const info = findChannelById(channelId);
  if (!info) return;

  if (!Array.isArray(activeEconomy.deletedChannelIds)) activeEconomy.deletedChannelIds = [];
  if (!activeEconomy.deletedChannelIds.includes(channelId)) {
    activeEconomy.deletedChannelIds.push(channelId);
  }
  delete activeEconomy.chatMessages[channelId];
  delete activeEconomy.prints[channelId];

  info.category.channels = info.category.channels.filter(ch => ch.id !== channelId);

  if (activeChannelId === channelId) {
    activeChannelId = 'geral';
  }

  persistEconomy();
  renderSidebar();
  renderActiveChannel();
}

function getChannelIconTag(type) {
  if (type === 'print') return '📸';
  if (type === 'geral') return '💰';
  if (type === 'calculator') return '🧮';
  if (type === 'buy_weapons_only' || type === 'buy_weapons') return '🔫';
  if (type === 'buy_accessories_only') return '🎒';
  return '💬';
}

function formatCleanChannelName(name) {
  return String(name || '')
    .replace(/^[\p{Extended_Pictographic}\p{Emoji_Presentation}\s|·\-–—]+/u, '')
    .trim();
}

function renderSidebar() {
  const listEl = document.getElementById('channels-list');
  if (!listEl || !activeEconomy || activeEconomy._deletedForever) return;

  listEl.innerHTML = activeEconomy.categories.map(cat => `
    <div class="category-block">
      <div class="category-header">
        <span class="category-title">${escapeHtml(cat.name)}</span>
        <div class="category-actions">
          <button type="button" class="mini-icon-btn" title="Adicionar canal" onclick="openCreateChannelModal('${cat.id}')">+</button>
          <button type="button" class="mini-icon-btn" title="Renomear categoria" onclick="openCategoryModal('rename', '${cat.id}')">✏️</button>
          ${(cat.channels || []).some(ch => ch.id === 'geral' || ch.id === 'calculadora') ? '' : `
            <button type="button" class="mini-icon-btn danger" title="Apagar categoria" onclick="deleteCategory('${cat.id}')">🗑️</button>
          `}
        </div>
      </div>
      ${(cat.channels || []).map(ch => {
        const isActive = ch.id === activeChannelId;
        const iconTag = getChannelIconTag(ch.type);
        const isLocked = ch.id === 'geral' || ch.id === 'calculadora';
        return `
          <button type="button" class="channel-btn${isActive ? ' active' : ''}" onclick="selectChannel('${ch.id}')">
            <span class="hash">#</span>
            <span class="channel-label">${escapeHtml(formatCleanChannelName(ch.name))}</span>
            <span class="channel-kind-tag">${iconTag}</span>
            <span class="channel-actions">
              <span class="channel-action-icon" title="Renomear canal" onclick="openRenameChannelModal(event, '${ch.id}')">✏️</span>
              ${isLocked ? '' : `
                <span class="channel-action-icon" title="Apagar canal" onclick="deleteChannel(event, '${ch.id}')">🗑️</span>
              `}
            </span>
          </button>
        `;
      }).join('')}
    </div>
  `).join('');
}

async function selectChannel(channelId) {
  activeChannelId = channelId;
  await refreshActiveEconomyFromCloud(false);
  renderSidebar();
  await renderMembers();
  renderActiveChannel();
}

function getChannelBadgeText(type) {
  if (type === 'print') return 'prints';
  if (type === 'geral') return 'economia';
  if (type === 'calculator') return 'calculadora';
  if (type === 'buy_weapons_only' || type === 'buy_weapons') return 'armas & encomendas';
  if (type === 'buy_accessories_only') return 'acessórios';
  return 'chat';
}

function renderActiveChannel() {
  if (!activeEconomy || activeEconomy._deletedForever) return;
  let info = findChannelById(activeChannelId);
  if (!info) {
    activeChannelId = 'geral';
    info = findChannelById('geral');
  }

  const draft = captureFormDrafts();

  const ch = info.channel;
  document.getElementById('channel-title').textContent = ch.name;
  const badge = document.getElementById('channel-type-badge');
  badge.textContent = getChannelBadgeText(ch.type);

  const area = document.getElementById('content-area');
  window.onpaste = null;

  if (ch.type === 'geral') {
    area.innerHTML = renderGeralChannel();
    updateCalcPreview('org');
    updateCalcPreview('civil');
  } else if (ch.type === 'calculator') {
    area.innerHTML = renderCalculatorChannel();
  } else if (ch.type === 'buy_weapons_only' || ch.type === 'buy_weapons') {
    area.innerHTML = renderBuyWeaponsOnlyChannel();
    updateWeaponOrderPreview();
    updateCraftMaterialsPreview();
  } else if (ch.type === 'buy_accessories_only') {
    area.innerHTML = renderBuyAccessoriesOnlyChannel();
    updateAccessoryOrderPreview();
  } else if (ch.type === 'print') {
    area.innerHTML = renderPrintChannel(ch.id);
    setupPasteListener(ch.id);
  } else {
    area.innerHTML = renderChatChannel(ch.id);
  }

  restoreFormDrafts(draft);
}

/* ================= CANAL CALCULADORA ================= */
function renderCalculatorChannel() {
  return `
    <div class="compact-add-box" style="max-width: 440px;">
      <div class="compact-add-title">Calculadora</div>
      <div class="input-group" style="margin-bottom: 10px;">
        <label for="free-calc-expr">EXPRESSÃO (EX: 1200 * 5 + 300)</label>
        <input type="text" id="free-calc-expr" autocomplete="off" placeholder="0" oninput="previewFreeCalc()" onkeydown="if(event.key==='Enter'){event.preventDefault();evaluateFreeCalc();}">
      </div>
      <div id="free-calc-result" style="font-size: 20px; font-weight: 700; color: var(--green); margin-bottom: 12px; min-height: 28px;">0</div>

      <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:8px;">
        <button type="button" class="btn-mini-ghost" style="padding:10px;" onclick="clearFreeCalc()">C</button>
        <button type="button" class="btn-mini-ghost" style="padding:10px;" onclick="appendFreeCalc('(')">(</button>
        <button type="button" class="btn-mini-ghost" style="padding:10px;" onclick="appendFreeCalc(')')">)</button>
        <button type="button" class="btn-primary" style="padding:10px;" onclick="appendFreeCalc(' / ')">÷</button>

        <button type="button" class="btn-mini-ghost" style="padding:10px;" onclick="appendFreeCalc('7')">7</button>
        <button type="button" class="btn-mini-ghost" style="padding:10px;" onclick="appendFreeCalc('8')">8</button>
        <button type="button" class="btn-mini-ghost" style="padding:10px;" onclick="appendFreeCalc('9')">9</button>
        <button type="button" class="btn-primary" style="padding:10px;" onclick="appendFreeCalc(' * ')">×</button>

        <button type="button" class="btn-mini-ghost" style="padding:10px;" onclick="appendFreeCalc('4')">4</button>
        <button type="button" class="btn-mini-ghost" style="padding:10px;" onclick="appendFreeCalc('5')">5</button>
        <button type="button" class="btn-mini-ghost" style="padding:10px;" onclick="appendFreeCalc('6')">6</button>
        <button type="button" class="btn-primary" style="padding:10px;" onclick="appendFreeCalc(' - ')">-</button>

        <button type="button" class="btn-mini-ghost" style="padding:10px;" onclick="appendFreeCalc('1')">1</button>
        <button type="button" class="btn-mini-ghost" style="padding:10px;" onclick="appendFreeCalc('2')">2</button>
        <button type="button" class="btn-mini-ghost" style="padding:10px;" onclick="appendFreeCalc('3')">3</button>
        <button type="button" class="btn-primary" style="padding:10px;" onclick="appendFreeCalc(' + ')">+</button>

        <button type="button" class="btn-mini-ghost" style="padding:10px;" onclick="appendFreeCalc('0')">0</button>
        <button type="button" class="btn-mini-ghost" style="padding:10px;" onclick="appendFreeCalc('.')">.</button>
        <button type="button" class="btn-mini-ghost" style="padding:10px;" onclick="backspaceFreeCalc()">⌫</button>
        <button type="button" class="btn-green" style="padding:10px;" onclick="evaluateFreeCalc()">=</button>
      </div>
    </div>
  `;
}

function safeEvalMath(expr) {
  const normalized = String(expr || '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/,/g, '.')
    .replace(/(\d+(?:\.\d+)?)\s*%/g, '($1/100)');

  if (!normalized.trim()) return null;
  if (!/^[0-9+\-*/().\s]+$/.test(normalized)) return null;

  const fn = new Function(`"use strict"; return (${normalized});`);
  const val = fn();
  if (typeof val !== 'number' || !isFinite(val)) return null;
  return Math.round(val * 100) / 100;
}

function appendFreeCalc(token) {
  const input = document.getElementById('free-calc-expr');
  if (!input) return;
  input.value += token;
  previewFreeCalc();
  input.focus();
}

function backspaceFreeCalc() {
  const input = document.getElementById('free-calc-expr');
  if (!input) return;
  input.value = input.value.slice(0, -1);
  previewFreeCalc();
  input.focus();
}

function clearFreeCalc() {
  const input = document.getElementById('free-calc-expr');
  const res = document.getElementById('free-calc-result');
  if (input) input.value = '';
  if (res) res.textContent = '0';
  if (input) input.focus();
}

function previewFreeCalc() {
  const input = document.getElementById('free-calc-expr');
  const res = document.getElementById('free-calc-result');
  if (!input || !res) return;
  const val = safeEvalMath(input.value);
  res.textContent = val === null ? '0' : val.toLocaleString('pt-PT');
}

function evaluateFreeCalc() {
  const input = document.getElementById('free-calc-expr');
  const res = document.getElementById('free-calc-result');
  if (!input || !res) return;
  const val = safeEvalMath(input.value);
  if (val === null) {
    res.textContent = 'Expressão inválida';
    return;
  }
  input.value = String(val);
  res.textContent = val.toLocaleString('pt-PT');
}

/* ================= CANAL GERAL ================= */
function clampPct(val) {
  const n = parseFloat(val);
  if (isNaN(n) || n < 0) return 0;
  if (n > 100) return 100;
  return n;
}

function calcNetUnitValue(prefix, key, qtd, bairroPct = 0) {
  const items = getCalcItemsByPrefix(prefix);
  if (!key || !items[key] || isNaN(qtd) || qtd <= 0) return 0;
  const bruto = qtd * Number(items[key].preco || 0);
  if (prefix !== 'org') return Math.round(bruto);
  const pct = clampPct(bairroPct);
  return Math.round(bruto * (1 - pct / 100));
}

function renderUnitCalcBox(prefix, titleText) {
  const items = getCalcItemsByPrefix(prefix);
  const isOrg = prefix === 'org';
  const optionsHtml = Object.entries(items).map(([key, item]) =>
    `<option value="${key}">${escapeHtml(item.label)} (${formatMoney(item.preco)})</option>`
  ).join('');

  return `
    <div class="compact-add-box">
      <div class="compact-add-title">${escapeHtml(titleText)}</div>
      <div class="compact-form-row">
        <div class="compact-field small">
          <label>ITEM</label>
          <select id="${prefix}-calc-item" onchange="updateCalcPreview('${prefix}')">
            ${optionsHtml}
          </select>
        </div>
        <div class="compact-field small" style="flex: 0 0 110px;">
          <label>QUANTIDADE</label>
          <input type="number" id="${prefix}-calc-qtd" placeholder="10" min="0" oninput="updateCalcPreview('${prefix}')">
        </div>
        ${isOrg ? `
          <div class="compact-field small" style="flex: 0 0 130px;">
            <label>% BAIRRO / ILHA</label>
            <input type="number" id="org-calc-bairro" value="0" min="0" max="100" step="any" oninput="updateCalcPreview('org')">
          </div>
        ` : ''}
        <div class="compact-field">
          <label>NOTA (SHIFT+ENTER QUEBRA LINHA)</label>
          <textarea id="${prefix}-calc-desc" rows="1" placeholder="Opcional..."></textarea>
        </div>
        <button type="button" class="btn-green" onclick="addCalcMovimento('${prefix}')">Guardar</button>
      </div>
      <div id="${prefix}-calc-preview" style="margin-top:8px; font-size:12px; color:var(--text-muted);"></div>
    </div>
  `;
}

function renderGeralChannel() {
  const total = Number(activeEconomy.acumulado || 0);
  const movimentos = activeEconomy.movimentos || [];

  return `
    <div class="stat-card green" style="margin-bottom:16px; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
      <div>
        <div class="stat-label">Total Acumulado</div>
        <div class="stat-value">${formatMoney(total)}</div>
      </div>
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        <input type="number" id="acumulado-adjust-input" placeholder="Valor (€)" min="0" step="any" style="width:130px; padding:8px 10px;" onkeydown="if(event.key==='Enter'){event.preventDefault();adjustAcumulado(1);}">
        <button type="button" class="btn-green" style="padding:8px 14px; font-weight:700;" onclick="adjustAcumulado(1)">+</button>
        <button type="button" class="btn-danger" style="padding:8px 14px; font-weight:700;" onclick="adjustAcumulado(-1)">-</button>
        <button type="button" class="btn-danger" onclick="clearAcumulado()">Apagar Acumulado</button>
      </div>
    </div>

    ${renderUnitCalcBox('org', 'Calcular por Unidade (Organização)')}
    ${renderUnitCalcBox('civil', 'Calcular por Unidade (Civil)')}

    <div class="panel-box">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; gap:8px; flex-wrap:wrap;">
        <h3>Histórico</h3>
        <button type="button" class="btn-primary" onclick="clearHistorico()">Limpar Histórico</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Item / Nota</th>
            <th>Tipo</th>
            <th>Qtd</th>
            <th>Total</th>
            <th>Por</th>
            <th>Ação</th>
          </tr>
        </thead>
        <tbody>
          ${movimentos.map((m, idx) => `
            <tr>
              <td class="item-multiline"><strong>${escapeHtml(m.itemLabel)}</strong>${m.desc ? `<br><span style="color:var(--text-muted);">${escapeHtml(m.desc)}</span>` : ''}</td>
              <td>${escapeHtml(m.modeLabel || 'Organização')}</td>
              <td>${m.qtd}</td>
              <td style="color:${Number(m.valor) < 0 ? 'var(--red)' : 'var(--green)'}; font-weight:600;">${Number(m.valor) > 0 ? '+' : ''}${formatMoney(m.valor)}</td>
              <td>${escapeHtml(m.user)}</td>
              <td><button type="button" class="btn-danger" onclick="deleteMovimento(${idx})">X</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function adjustAcumulado(sign = 1) {
  if (!activeEconomy) return;
  const input = document.getElementById('acumulado-adjust-input');
  const rawVal = parseFloat(input?.value);
  if (isNaN(rawVal) || rawVal <= 0) {
    return alert('Insere um valor válido maior que 0.');
  }

  const delta = sign >= 0 ? rawVal : -rawVal;
  activeEconomy.acumulado = Number(activeEconomy.acumulado || 0) + delta;

  if (!Array.isArray(activeEconomy.movimentos)) activeEconomy.movimentos = [];
  activeEconomy.movimentos.unshift({
    id: 'mov_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    itemLabel: sign >= 0 ? 'Ajuste Manual (+)' : 'Ajuste Manual (-)',
    modeLabel: 'Acumulado',
    qtd: 1,
    desc: '',
    valor: delta,
    user: currentUser
  });

  persistEconomy();
  renderActiveChannel();
}

function updateCalcPreview(prefix = 'org') {
  const items = getCalcItemsByPrefix(prefix);
  const key = document.getElementById(`${prefix}-calc-item`)?.value;
  const qtd = parseFloat(document.getElementById(`${prefix}-calc-qtd`)?.value) || 0;
  const bairroPct = prefix === 'org' ? clampPct(document.getElementById('org-calc-bairro')?.value) : 0;
  const preview = document.getElementById(`${prefix}-calc-preview`);
  if (!preview || !key || !items[key]) return;

  const bruto = qtd * Number(items[key].preco || 0);
  const liquido = calcNetUnitValue(prefix, key, qtd, bairroPct);

  if (prefix === 'org' && bairroPct > 0 && qtd > 0) {
    preview.innerHTML = `Valor: <strong>${formatMoney(liquido)}</strong> <span style="color:var(--text-muted);">(${formatMoney(bruto)} - ${bairroPct}% bairro / ilha)</span>`;
  } else {
    preview.innerHTML = `Valor: <strong>${formatMoney(liquido)}</strong>`;
  }
}

function addCalcMovimento(prefix = 'org') {
  const items = getCalcItemsByPrefix(prefix);
  const key = document.getElementById(`${prefix}-calc-item`).value;
  const qtd = parseFloat(document.getElementById(`${prefix}-calc-qtd`).value);
  const bairroPct = prefix === 'org' ? clampPct(document.getElementById('org-calc-bairro')?.value) : 0;
  const rawDesc = document.getElementById(`${prefix}-calc-desc`).value.trim();

  if (isNaN(qtd) || qtd <= 0 || !items[key]) return alert('Insere uma quantidade válida.');

  const item = items[key];
  const total = calcNetUnitValue(prefix, key, qtd, bairroPct);
  const modeLabel = prefix === 'civil' ? 'Civil' : 'Organização';
  const bairroTag = prefix === 'org' && bairroPct > 0 ? `-${bairroPct}% bairro / ilha` : '';
  const desc = [bairroTag, rawDesc].filter(Boolean).join(' · ');

  activeEconomy.acumulado = Number(activeEconomy.acumulado || 0) + total;
  activeEconomy.movimentos.unshift({
    id: 'mov_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    itemLabel: item.label,
    modeLabel,
    qtd,
    desc,
    valor: total,
    user: currentUser
  });

  persistEconomy();
  renderActiveChannel();
}

function clearAcumulado() {
  activeEconomy.acumulado = 0;
  persistEconomy();
  renderActiveChannel();
}

function deleteMovimento(idx) {
  activeEconomy.movimentos.splice(idx, 1);
  persistEconomy();
  renderActiveChannel();
}

function clearHistorico() {
  if (!activeEconomy.movimentos || activeEconomy.movimentos.length === 0) return;
  activeEconomy.movimentos = [];
  persistEconomy();
  renderActiveChannel();
}

/* ================= ABA 1: COMPRAR ARMAS & ENCOMENDAS ================= */
function isAccessoryPurchaseEntry(p) {
  if (!p) return false;
  if (p.categoryType === 'accessory') return true;
  if (p.categoryType === 'weapon') return false;
  const accessoryLabels = new Set(Object.values(ACCESSORY_ITEMS).map(a => a.label.toLowerCase()));
  return accessoryLabels.has(String(p.weaponLabel || '').trim().toLowerCase());
}

function renderBuyWeaponsOnlyChannel() {
  const allPurchases = activeEconomy.weaponPurchases || [];
  const weaponPurchases = allPurchases
    .map((p, idx) => ({ p, idx }))
    .filter(({ p }) => !isAccessoryPurchaseEntry(p));

  const weaponOptionsHtml = Object.entries(WEAPON_ITEMS).map(([key, item]) =>
    `<option value="${key}">${escapeHtml(item.label)} (${formatMoney(item.custo)})</option>`
  ).join('');

  const craftMatOptionsHtml = Object.entries(CRAFT_MATERIALS_WEAPONS).map(([key, item]) => {
    const reqParts = [];
    if (item.encomendas > 0) reqParts.push(`${item.encomendas} enc.`);
    if (item.acos > 0) reqParts.push(`${item.acos} aço`);
    return `<option value="${key}">${escapeHtml(item.label)} (${reqParts.join(' + ')})</option>`;
  }).join('');

  return `
    <div class="compact-add-box">
      <div class="compact-add-title">Comprar Armas & Peças</div>
      <div class="compact-form-row">
        <div class="compact-field small" style="flex: 1 1 180px;">
          <label>ARMA</label>
          <select id="weapon-select" onchange="updateWeaponOrderPreview()">
            ${weaponOptionsHtml}
          </select>
        </div>
        <div class="compact-field small" style="flex: 0 0 95px;">
          <label>QUANTIDADE</label>
          <input type="number" id="weapon-qtd" value="1" min="1" oninput="updateWeaponOrderPreview()">
        </div>
        <div class="compact-field small" style="flex: 0 0 92px;">
          <label>% CRAFT</label>
          <input type="number" id="weapon-craft-pct" value="0" min="0" max="100" step="any" oninput="updateWeaponOrderPreview()">
        </div>
        <div class="compact-field small" style="flex: 0 0 92px;">
          <label>% PEÇAS</label>
          <input type="number" id="weapon-parts-pct" value="0" min="0" max="100" step="any" oninput="updateWeaponOrderPreview()">
        </div>
        <div class="compact-field small" style="flex: 0 0 56px; min-width: 56px;">
          <label>&nbsp;</label>
          <button type="button" id="weapon-max-btn" class="btn-mini-ghost full-width" style="padding:8px 8px; font-size:12px;" onclick="setMaxWeaponQuantity()">Max</button>
        </div>
        <div class="compact-field">
          <label>NOTA (SHIFT+ENTER QUEBRA LINHA)</label>
          <textarea id="weapon-note" rows="1" placeholder="Opcional..."></textarea>
        </div>
        <button type="button" id="weapon-save-btn" class="btn-green" onclick="addWeaponPurchase()">Guardar</button>
      </div>
      <div id="weapon-order-preview" style="margin-top:10px; font-size:12.5px; color:var(--text-muted); line-height:1.5;"></div>
    </div>

    <div class="compact-add-box" style="margin-bottom:16px;">
      <div class="compact-add-title">Encomendas & Aços</div>
      <div class="compact-form-row">
        <div class="compact-field small" style="flex: 1 1 200px;">
          <label>ARMA</label>
          <select id="craft-mat-weapon" onchange="updateCraftMaterialsPreview()">
            ${craftMatOptionsHtml}
          </select>
        </div>
        <div class="compact-field small" style="flex: 0 0 115px;">
          <label>ENCOMENDAS</label>
          <input type="number" id="craft-mat-encomendas" value="0" min="0" step="1" oninput="updateCraftMaterialsPreview()">
        </div>
        <div class="compact-field small" style="flex: 0 0 95px;">
          <label>AÇOS</label>
          <input type="number" id="craft-mat-acos" value="0" min="0" step="1" oninput="updateCraftMaterialsPreview()">
        </div>
        <div class="compact-field small" style="flex: 0 0 64px; min-width: 64px;">
          <label>&nbsp;</label>
          <button type="button" class="btn-primary full-width" style="padding:8px 8px; font-size:12px;" onclick="setMaxCraftableWeapons()">Max</button>
        </div>
        <div class="compact-field small" style="flex: 0 0 115px;">
          <label>QTD ARMAS</label>
          <input type="number" id="craft-mat-target-qtd" value="1" min="0" step="1" oninput="updateCraftMaterialsPreview()">
        </div>
      </div>
      <div id="craft-materials-preview" style="margin-top:10px; font-size:12.5px; color:var(--text-muted); line-height:1.5;"></div>
    </div>

    <div class="panel-box">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; gap:8px; flex-wrap:wrap;">
        <h3>Pedidos de Armas</h3>
        <button type="button" class="btn-primary" onclick="clearFilteredPurchases('weapon')">Limpar Pedidos de Armas</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Arma & Nota</th>
            <th>Qtd</th>
            <th>Peças Necessárias</th>
            <th>Custo Total</th>
            <th>Por</th>
            <th>Ação</th>
          </tr>
        </thead>
        <tbody>
          ${weaponPurchases.length === 0 ? `
            <tr>
              <td colspan="6" style="color:var(--text-muted); text-align:center;">Ainda não há compras de armas registadas.</td>
            </tr>
          ` : weaponPurchases.map(({ p, idx }) => {
            const pecasList = Array.isArray(p.pecasDetalhadas) && p.pecasDetalhadas.length > 0
              ? p.pecasDetalhadas.map(pc => `${pc.qtd}x ${pc.nome}`).join('\n')
              : (Array.isArray(p.pecas) && p.pecas.length > 0 ? p.pecas.map(pc => `${p.qtd}x ${pc}`).join('\n') : '—');
            const extraInfo = (p.craftPct || p.partsPct)
              ? `<br><span style="font-size:11px; color:var(--text-muted);">Craft: ${p.craftPct || 0}% · Peças: ${p.partsPct || 0}%</span>`
              : '';
            return `
              <tr>
                <td class="item-multiline"><strong>${escapeHtml(p.weaponLabel)}</strong>${extraInfo}${p.note ? `<br><span style="color:var(--text-muted);">${escapeHtml(p.note)}</span>` : ''}</td>
                <td>${p.qtd}</td>
                <td class="item-multiline">${escapeHtml(pecasList)}</td>
                <td style="color:var(--red); font-weight:600;">-${formatMoney(p.custoTotal)}</td>
                <td>${escapeHtml(p.user)}</td>
                <td><button type="button" class="btn-danger" onclick="deleteWeaponPurchase(${idx})">X</button></td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

/* ================= ABA 2: COMPRAR ACESSÓRIOS ================= */
function renderBuyAccessoriesOnlyChannel() {
  const allPurchases = activeEconomy.weaponPurchases || [];
  const accessoryPurchases = allPurchases
    .map((p, idx) => ({ p, idx }))
    .filter(({ p }) => isAccessoryPurchaseEntry(p));

  const accessoryOptionsHtml = Object.entries(ACCESSORY_ITEMS).map(([key, item]) =>
    `<option value="${key}">${escapeHtml(item.label)} (${formatMoney(item.custo)})</option>`
  ).join('');

  return `
    <div class="compact-add-box">
      <div class="compact-add-title">Comprar Acessórios</div>
      <div class="compact-form-row">
        <div class="compact-field small" style="flex: 1 1 200px;">
          <label>ACESSÓRIO</label>
          <select id="accessory-select" onchange="updateAccessoryOrderPreview()">
            ${accessoryOptionsHtml}
          </select>
        </div>
        <div class="compact-field small" style="flex: 0 0 95px;">
          <label>QUANTIDADE</label>
          <input type="number" id="accessory-qtd" value="1" min="1" oninput="updateAccessoryOrderPreview()">
        </div>
        <div class="compact-field small" style="flex: 0 0 56px; min-width: 56px;">
          <label>&nbsp;</label>
          <button type="button" id="accessory-max-btn" class="btn-mini-ghost full-width" style="padding:8px 8px; font-size:12px;" onclick="setMaxAccessoryQuantity()">Max</button>
        </div>
        <div class="compact-field">
          <label>NOTA (SHIFT+ENTER QUEBRA LINHA)</label>
          <textarea id="accessory-note" rows="1" placeholder="Opcional..."></textarea>
        </div>
        <button type="button" id="accessory-save-btn" class="btn-green" onclick="addAccessoryPurchase()">Guardar</button>
      </div>
      <div id="accessory-order-preview" style="margin-top:10px; font-size:12.5px; color:var(--text-muted); line-height:1.5;"></div>
    </div>

    <div class="panel-box">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; gap:8px; flex-wrap:wrap;">
        <h3>Pedidos de Acessórios</h3>
        <button type="button" class="btn-primary" onclick="clearFilteredPurchases('accessory')">Limpar Pedidos de Acessórios</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Acessório & Nota</th>
            <th>Qtd</th>
            <th>Custo Total</th>
            <th>Por</th>
            <th>Ação</th>
          </tr>
        </thead>
        <tbody>
          ${accessoryPurchases.length === 0 ? `
            <tr>
              <td colspan="5" style="color:var(--text-muted); text-align:center;">Ainda não há compras de acessórios registadas.</td>
            </tr>
          ` : accessoryPurchases.map(({ p, idx }) => `
            <tr>
              <td class="item-multiline"><strong>${escapeHtml(p.weaponLabel)}</strong>${p.note ? `<br><span style="color:var(--text-muted);">${escapeHtml(p.note)}</span>` : ''}</td>
              <td>${p.qtd}</td>
              <td style="color:var(--red); font-weight:600;">-${formatMoney(p.custoTotal)}</td>
              <td>${escapeHtml(p.user)}</td>
              <td><button type="button" class="btn-danger" onclick="deleteWeaponPurchase(${idx})">X</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function getMaxCraftableWeapons(key, encomendasDisp, acosDisp) {
  const spec = CRAFT_MATERIALS_WEAPONS[key];
  if (!spec) return 0;

  const enc = Math.max(0, parseInt(encomendasDisp, 10) || 0);
  const acos = Math.max(0, parseInt(acosDisp, 10) || 0);

  const limits = [];
  if (spec.encomendas > 0) limits.push(Math.floor(enc / spec.encomendas));
  if (spec.acos > 0) limits.push(Math.floor(acos / spec.acos));

  if (limits.length === 0) return 0;
  return Math.max(0, Math.min(...limits));
}

function setMaxCraftableWeapons() {
  const key = document.getElementById('craft-mat-weapon')?.value;
  const enc = document.getElementById('craft-mat-encomendas')?.value;
  const acos = document.getElementById('craft-mat-acos')?.value;
  const targetInput = document.getElementById('craft-mat-target-qtd');
  if (!key || !CRAFT_MATERIALS_WEAPONS[key] || !targetInput) return;

  const maxArmas = getMaxCraftableWeapons(key, enc, acos);
  targetInput.value = String(maxArmas);
  updateCraftMaterialsPreview();
}

function updateCraftMaterialsPreview() {
  const key = document.getElementById('craft-mat-weapon')?.value;
  const encDisp = Math.max(0, parseInt(document.getElementById('craft-mat-encomendas')?.value, 10) || 0);
  const acosDisp = Math.max(0, parseInt(document.getElementById('craft-mat-acos')?.value, 10) || 0);
  const qtdArmas = Math.max(0, parseInt(document.getElementById('craft-mat-target-qtd')?.value, 10) || 0);
  const preview = document.getElementById('craft-materials-preview');
  if (!preview || !key || !CRAFT_MATERIALS_WEAPONS[key]) return;

  const spec = CRAFT_MATERIALS_WEAPONS[key];
  const maxArmas = getMaxCraftableWeapons(key, encDisp, acosDisp);
  const encNecessarias = qtdArmas * spec.encomendas;
  const acosNecessarios = qtdArmas * spec.acos;

  const reqText = [
    spec.encomendas > 0 ? `${spec.encomendas} encomenda(s)` : '',
    spec.acos > 0 ? `${spec.acos} aço(s)` : ''
  ].filter(Boolean).join(' + ');

  preview.innerHTML = `
    <div><strong>Por unidade (${escapeHtml(spec.label)}):</strong> ${escapeHtml(reqText)} · <strong>Máximo possível:</strong> <span style="color:var(--green); font-weight:700;">${maxArmas} arma(s)</span></div>
    <div><strong>Para ${qtdArmas} arma(s):</strong> ${encNecessarias} encomenda(s) e ${acosNecessarios} aço(s)</div>
  `;
}

function getEffectiveWeaponUnitCost(baseCost, craftPct, partsPct = 0) {
  const craftIncrease = 1 + clampPct(craftPct) / 100;
  const partsIncrease = 1 + clampPct(partsPct) / 100;
  return Math.round(Number(baseCost || 0) * craftIncrease * partsIncrease);
}

function getEffectivePartQty(qtd, partsPct) {
  if (qtd <= 0) return 0;
  const pct = clampPct(partsPct);
  if (pct >= 100) return 0;
  return Math.max(1, Math.ceil(qtd * (1 - pct / 100)));
}

function getMaxAffordableWeapons(armaCusto, craftPct = 0, partsPct = 0) {
  const saldoAtual = Number(activeEconomy?.acumulado || 0);
  const unitCost = getEffectiveWeaponUnitCost(armaCusto, craftPct, partsPct);
  if (saldoAtual <= 0 || unitCost <= 0) return 0;
  return Math.floor(saldoAtual / unitCost);
}

function getTotalWeaponPurchasesSpent() {
  const purchases = Array.isArray(activeEconomy?.weaponPurchases) ? activeEconomy.weaponPurchases : [];
  return purchases.reduce((sum, p) => sum + Number(p.custoTotal || 0), 0);
}

function setMaxWeaponQuantity() {
  const key = document.getElementById('weapon-select')?.value;
  const qtdInput = document.getElementById('weapon-qtd');
  const craftPct = clampPct(document.getElementById('weapon-craft-pct')?.value);
  const partsPct = clampPct(document.getElementById('weapon-parts-pct')?.value);
  if (!key || !WEAPON_ITEMS[key] || !qtdInput) return;

  const maxUnidades = getMaxAffordableWeapons(WEAPON_ITEMS[key].custo, craftPct, partsPct);
  if (maxUnidades <= 0) {
    qtdInput.value = 1;
    updateWeaponOrderPreview();
    return alert('Não tens dinheiro acumulado suficiente para comprar nenhuma unidade desta arma.');
  }

  qtdInput.value = maxUnidades;
  updateWeaponOrderPreview();
}

function updateWeaponOrderPreview() {
  const key = document.getElementById('weapon-select')?.value;
  const qtd = parseInt(document.getElementById('weapon-qtd')?.value, 10) || 0;
  const craftPct = clampPct(document.getElementById('weapon-craft-pct')?.value);
  const partsPct = clampPct(document.getElementById('weapon-parts-pct')?.value);

  const preview = document.getElementById('weapon-order-preview');
  const saveBtn = document.getElementById('weapon-save-btn');
  const maxBtn = document.getElementById('weapon-max-btn');
  if (!preview || !key || !WEAPON_ITEMS[key]) return;

  const arma = WEAPON_ITEMS[key];
  const qtdValida = qtd > 0 ? qtd : 0;
  const unitCost = getEffectiveWeaponUnitCost(arma.custo, craftPct, partsPct);
  const custoTotal = qtdValida * unitCost;
  const partQtd = getEffectivePartQty(qtdValida, partsPct);

  const pecasTexto = qtdValida > 0
    ? arma.pecas.map(p => `${partQtd}x ${p}`).join(', ')
    : arma.pecas.join(', ');

  const saldoAtual = Number(activeEconomy?.acumulado || 0);
  const totalGastoPedidos = getTotalWeaponPurchasesSpent();
  const maxUnidades = getMaxAffordableWeapons(arma.custo, craftPct, partsPct);
  const podeComprar = qtdValida > 0 && saldoAtual >= custoTotal;

  if (saveBtn) {
    saveBtn.disabled = !podeComprar;
    saveBtn.style.opacity = podeComprar ? '1' : '0.45';
    saveBtn.style.cursor = podeComprar ? 'pointer' : 'not-allowed';
  }

  if (maxBtn) {
    maxBtn.disabled = maxUnidades <= 0;
    maxBtn.style.opacity = maxUnidades > 0 ? '1' : '0.5';
  }

  const pctTags = [
    craftPct > 0 ? `+${craftPct}% craft` : '',
    partsPct > 0 ? `+${partsPct}% peças` : ''
  ].filter(Boolean).join(' · ');

  preview.innerHTML = `
    <div><strong>Custo Total:</strong> ${formatMoney(custoTotal)} ${pctTags ? `<span style="color:var(--text-muted);">(${pctTags})</span>` : ''}</div>
    <div><strong>Peças necessárias:</strong> ${escapeHtml(pecasTexto)} ${partsPct > 0 ? `<span style="color:var(--text-muted);">(${partsPct}% peças)</span>` : ''}</div>
    <div style="margin-top:4px; color:var(--text-main);">
      <strong>Total:</strong> <span style="color:var(--green); font-weight:700;">${formatMoney(saldoAtual)}</span>
      <span style="color:var(--text-muted);"> · Gasto em pedidos: ${formatMoney(totalGastoPedidos)}</span>
    </div>
    ${!podeComprar ? `<div style="margin-top:4px; color:var(--red); font-weight:600;">Sem saldo suficiente para este pedido.</div>` : ''}
  `;
}

function getMaxAffordableAccessories(acessorioCusto) {
  const saldoAtual = Number(activeEconomy?.acumulado || 0);
  const unitCost = Number(acessorioCusto || 0);
  if (saldoAtual <= 0 || unitCost <= 0) return 0;
  return Math.floor(saldoAtual / unitCost);
}

function setMaxAccessoryQuantity() {
  const key = document.getElementById('accessory-select')?.value;
  const qtdInput = document.getElementById('accessory-qtd');
  if (!key || !ACCESSORY_ITEMS[key] || !qtdInput) return;

  const maxUnidades = getMaxAffordableAccessories(ACCESSORY_ITEMS[key].custo);
  if (maxUnidades <= 0) {
    qtdInput.value = 1;
    updateAccessoryOrderPreview();
    return alert('Não tens dinheiro acumulado suficiente para comprar nenhuma unidade deste acessório.');
  }

  qtdInput.value = maxUnidades;
  updateAccessoryOrderPreview();
}

function updateAccessoryOrderPreview() {
  const key = document.getElementById('accessory-select')?.value;
  const qtd = parseInt(document.getElementById('accessory-qtd')?.value, 10) || 0;

  const preview = document.getElementById('accessory-order-preview');
  const saveBtn = document.getElementById('accessory-save-btn');
  const maxBtn = document.getElementById('accessory-max-btn');
  if (!preview || !key || !ACCESSORY_ITEMS[key]) return;

  const acessorio = ACCESSORY_ITEMS[key];
  const qtdValida = qtd > 0 ? qtd : 0;
  const custoTotal = qtdValida * Number(acessorio.custo || 0);

  const saldoAtual = Number(activeEconomy?.acumulado || 0);
  const totalGastoPedidos = getTotalWeaponPurchasesSpent();
  const maxUnidades = getMaxAffordableAccessories(acessorio.custo);
  const podeComprar = qtdValida > 0 && saldoAtual >= custoTotal;

  if (saveBtn) {
    saveBtn.disabled = !podeComprar;
    saveBtn.style.opacity = podeComprar ? '1' : '0.45';
    saveBtn.style.cursor = podeComprar ? 'pointer' : 'not-allowed';
  }

  if (maxBtn) {
    maxBtn.disabled = maxUnidades <= 0;
    maxBtn.style.opacity = maxUnidades > 0 ? '1' : '0.5';
  }

  preview.innerHTML = `
    <div><strong>Custo Total:</strong> ${formatMoney(custoTotal)}</div>
    <div style="margin-top:4px; color:var(--text-main);">
      <strong>Total:</strong> <span style="color:var(--green); font-weight:700;">${formatMoney(saldoAtual)}</span>
      <span style="color:var(--text-muted);"> · Gasto em pedidos: ${formatMoney(totalGastoPedidos)}</span>
    </div>
    ${!podeComprar ? `<div style="margin-top:4px; color:var(--red); font-weight:600;">Sem saldo suficiente para este pedido.</div>` : ''}
  `;
}

function addAccessoryPurchase() {
  const key = document.getElementById('accessory-select')?.value;
  const qtd = parseInt(document.getElementById('accessory-qtd')?.value, 10);
  const note = document.getElementById('accessory-note')?.value.trim() || '';

  if (!key || !ACCESSORY_ITEMS[key] || isNaN(qtd) || qtd <= 0) {
    return alert('Seleciona um acessório e uma quantidade válida.');
  }

  const acessorio = ACCESSORY_ITEMS[key];
  const custoTotal = qtd * Number(acessorio.custo || 0);
  const saldoAtual = Number(activeEconomy?.acumulado || 0);

  if (saldoAtual <= 0 || custoTotal > saldoAtual) {
    return alert('Não tens dinheiro suficiente no acumulado para fazer este pedido.');
  }

  activeEconomy.acumulado = saldoAtual - custoTotal;
  if (!Array.isArray(activeEconomy.weaponPurchases)) activeEconomy.weaponPurchases = [];

  activeEconomy.weaponPurchases.unshift({
    id: 'pur_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    categoryType: 'accessory',
    weaponLabel: acessorio.label,
    qtd,
    craftPct: 0,
    partsPct: 0,
    pecas: [],
    pecasDetalhadas: [],
    custoTotal,
    note,
    user: currentUser
  });

  persistEconomy();
  renderActiveChannel();
}

function addWeaponPurchase() {
  const key = document.getElementById('weapon-select')?.value;
  const qtd = parseInt(document.getElementById('weapon-qtd')?.value, 10);
  const craftPct = clampPct(document.getElementById('weapon-craft-pct')?.value);
  const partsPct = clampPct(document.getElementById('weapon-parts-pct')?.value);
  const note = document.getElementById('weapon-note')?.value.trim() || '';

  if (!key || !WEAPON_ITEMS[key] || isNaN(qtd) || qtd <= 0) {
    return alert('Seleciona uma arma e uma quantidade válida.');
  }

  const arma = WEAPON_ITEMS[key];
  const unitCost = getEffectiveWeaponUnitCost(arma.custo, craftPct, partsPct);
  const custoTotal = qtd * unitCost;
  const saldoAtual = Number(activeEconomy?.acumulado || 0);

  if (saldoAtual <= 0 || custoTotal > saldoAtual) {
    return alert('Não tens dinheiro suficiente no acumulado para fazer este pedido.');
  }

  const partQtd = getEffectivePartQty(qtd, partsPct);
  const pecasDetalhadas = arma.pecas.map(nome => ({ nome, qtd: partQtd }));

  activeEconomy.acumulado = saldoAtual - custoTotal;
  if (!Array.isArray(activeEconomy.weaponPurchases)) activeEconomy.weaponPurchases = [];

  activeEconomy.weaponPurchases.unshift({
    id: 'pur_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    categoryType: 'weapon',
    weaponLabel: arma.label,
    qtd,
    craftPct,
    partsPct,
    pecas: [...arma.pecas],
    pecasDetalhadas,
    custoTotal,
    note,
    user: currentUser
  });

  persistEconomy();
  renderActiveChannel();
}

function deleteWeaponPurchase(idx) {
  if (!Array.isArray(activeEconomy.weaponPurchases)) return;
  activeEconomy.weaponPurchases.splice(idx, 1);
  persistEconomy();
  renderActiveChannel();
}

function clearFilteredPurchases(kind) {
  if (!Array.isArray(activeEconomy.weaponPurchases) || activeEconomy.weaponPurchases.length === 0) return;
  if (kind === 'accessory') {
    activeEconomy.weaponPurchases = activeEconomy.weaponPurchases.filter(p => !isAccessoryPurchaseEntry(p));
  } else {
    activeEconomy.weaponPurchases = activeEconomy.weaponPurchases.filter(p => isAccessoryPurchaseEntry(p));
  }
  persistEconomy();
  renderActiveChannel();
}

function clearWeaponPurchases() {
  if (!activeEconomy.weaponPurchases || activeEconomy.weaponPurchases.length === 0) return;
  activeEconomy.weaponPurchases = [];
  persistEconomy();
  renderActiveChannel();
}

/* ================= CANAL DE CHAT ================= */
function renderChatChannel(channelId) {
  const msgs = activeEconomy.chatMessages[channelId] || [];

  return `
    <div class="compact-add-box">
      <div class="compact-add-title">Nova Mensagem</div>
      <div class="compact-form-row">
        <div class="compact-field">
          <label>MENSAGEM (SHIFT+ENTER QUEBRA LINHA)</label>
          <textarea id="chat-input" rows="2" placeholder="Escreve aqui..."></textarea>
        </div>
        <button type="button" class="btn-primary" onclick="sendChatMessage('${channelId}')">Enviar</button>
      </div>
    </div>

    <div class="chat-messages">
      ${msgs.length === 0 ? '<p style="color:var(--text-muted); font-size:13px;">Ainda não há mensagens neste canal.</p>' : ''}
      ${msgs.map((m, idx) => `
        <div class="chat-msg-card">
          <div class="chat-msg-header">
            <span><strong>${escapeHtml(m.user)}</strong></span>
            <button type="button" class="btn-danger" style="padding:3px 8px; font-size:11px;" onclick="deleteChatMessage('${channelId}', ${idx})">Apagar</button>
          </div>
          <div class="chat-msg-body">${escapeHtml(m.text)}</div>
        </div>
      `).join('')}
    </div>
  `;
}

function sendChatMessage(channelId) {
  const input = document.getElementById('chat-input');
  const text = input ? input.value.trim() : '';
  if (!text) return;

  if (!activeEconomy.chatMessages[channelId]) activeEconomy.chatMessages[channelId] = [];
  activeEconomy.chatMessages[channelId].unshift({
    id: 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    text,
    user: currentUser
  });

  persistEconomy();
  renderActiveChannel();
}

function deleteChatMessage(channelId, idx) {
  if (!activeEconomy.chatMessages[channelId]) return;
  activeEconomy.chatMessages[channelId].splice(idx, 1);
  persistEconomy();
  renderActiveChannel();
}

/* ================= CANAL DE PRINTS ================= */
function renderPrintChannel(channelId) {
  const lista = activeEconomy.prints[channelId] || [];

  return `
    <div class="print-header-bar">
      <div class="print-mini-uploader">
        <span class="paste-hint">📋 Ctrl+V ou</span>
        <input type="text" id="print-note-input" placeholder="Nota (opcional)...">
        <input type="file" id="print-file-input" accept="image/*" class="hidden" onchange="handleFileUpload(event, '${channelId}')">
        <button type="button" class="btn-mini-upload" onclick="document.getElementById('print-file-input').click()">+ Adicionar</button>
      </div>
    </div>

    <div class="prints-grid">
      ${lista.length === 0 ? '<p style="color:var(--text-muted); font-size:13px;">Ainda não há prints neste canal.</p>' : ''}
      ${lista.map((p, index) => `
        <div class="print-card">
          <img src="${p.img}" alt="Print" onclick="openImageModal('${channelId}', ${index})" title="Clica para ampliar">
          ${p.note ? `<div class="print-note">${escapeHtml(p.note)}</div>` : ''}
          <div class="print-meta">
            <span>Por <strong>${escapeHtml(p.user)}</strong></span>
            <button type="button" class="btn-danger" onclick="deletePrint('${channelId}', ${index})">Apagar imagem</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function handleFileUpload(event, channelId) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    saveNewPrint(channelId, e.target.result);
  };
  reader.readAsDataURL(file);
}

function setupPasteListener(channelId) {
  window.onpaste = function(event) {
    if (activeChannelId !== channelId) return;
    const items = (event.clipboardData || event.originalEvent.clipboardData).items;
    for (const item of items) {
      if (item.type.indexOf('image') === 0) {
        const blob = item.getAsFile();
        const reader = new FileReader();
        reader.onload = function(e) {
          saveNewPrint(channelId, e.target.result);
        };
        reader.readAsDataURL(blob);
      }
    }
  };
}

function saveNewPrint(channelId, base64Img) {
  const noteEl = document.getElementById('print-note-input');
  const note = noteEl ? noteEl.value.trim() : '';

  if (!activeEconomy.prints[channelId]) activeEconomy.prints[channelId] = [];
  activeEconomy.prints[channelId].unshift({
    id: 'prt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    img: base64Img,
    note,
    user: currentUser
  });

  persistEconomy();
  renderActiveChannel();
}

function deletePrint(channelId, index) {
  if (!activeEconomy.prints[channelId]) return;
  activeEconomy.prints[channelId].splice(index, 1);
  persistEconomy();
  renderActiveChannel();
}

function openImageModal(channelId, index) {
  const item = activeEconomy.prints[channelId] && activeEconomy.prints[channelId][index];
  if (!item) return;
  modalTarget = { channelId, index };
  const modal = document.getElementById('image-modal');
  document.getElementById('modal-img').src = item.img;
  modal.classList.remove('hidden');
}

function closeImageModal() {
  modalTarget = null;
  document.getElementById('image-modal').classList.add('hidden');
}

async function handleManualEconomyRefresh() {
  const btn = document.getElementById('refresh-economy-btn');
  if (btn) {
    btn.classList.remove('is-refreshing');
    void btn.offsetWidth;
    btn.classList.add('is-refreshing');
  }

  await refreshActiveEconomyFromCloud(true).catch(() => {});

  if (btn) {
    setTimeout(() => btn.classList.remove('is-refreshing'), 600);
  }
}

// Enter envia; Shift+Enter cria nova linha nos textareas
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeChannelModal();
    closeCategoryModal();
    closeImageModal();
    return;
  }
  if (e.target && e.target.id === 'member-name-input' && e.key === 'Enter') {
    e.preventDefault();
    addPerson();
    return;
  }
  if (!e.target || e.target.tagName !== 'TEXTAREA' || e.key !== 'Enter' || e.shiftKey) return;
  e.preventDefault();
  if (e.target.id === 'org-calc-desc') addCalcMovimento('org');
  else if (e.target.id === 'civil-calc-desc') addCalcMovimento('civil');
  else if (e.target.id === 'weapon-note') addWeaponPurchase();
  else if (e.target.id === 'accessory-note') addAccessoryPurchase();
  else if (e.target.id === 'chat-input') sendChatMessage(activeChannelId);
}); 