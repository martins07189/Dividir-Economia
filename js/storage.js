const SUPABASE_URL = 'https://inldsmszbcgqwlcruavs.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_jpj2wisvHF2p85xwORKo4Q_YWeSdjVZ';

const USERS_KEY = 'economia_app_users_v1';
const PROFILES_KEY = 'economia_app_profiles_v1';
const ECONOMIES_KEY = 'economia_app_economies_v1';

let usersCache = {};
let profilesCache = {};
let economiesCache = {};

function hasSupabaseConfig() {
  return (
    typeof SUPABASE_URL === 'string' &&
    SUPABASE_URL.startsWith('https://') &&
    !SUPABASE_URL.includes('COLA_AQUI') &&
    typeof SUPABASE_ANON_KEY === 'string' &&
    SUPABASE_ANON_KEY.length > 20 &&
    !SUPABASE_ANON_KEY.includes('COLA_AQUI')
  );
}

async function sbRequest(path, options = {}) {
  const url = `${SUPABASE_URL.replace(/\/+$/, '')}/rest/v1/${path}`;
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Supabase error (${res.status}): ${errText}`);
  }
  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

function normalizeTag(rawTag) {
  const digits = String(rawTag || '').replace(/\D/g, '').slice(0, 4);
  if (digits.length === 4) return digits;
  return String(Math.floor(1000 + Math.random() * 9000));
}

function getBaseUsers() {
  return {
    'rikki_': 'rikki',
    'martins': 'martins1'
  };
}

function getBaseProfiles() {
  return {
    'rikki_': { username: 'rikki_', tag: '1001', fullTag: 'rikki_#1001' },
    'martins': { username: 'martins', tag: '1002', fullTag: 'martins#1002' }
  };
}

function loadUsers() {
  const saved = localStorage.getItem(USERS_KEY);
  const localMap = saved ? JSON.parse(saved) : {};
  usersCache = { ...getBaseUsers(), ...localMap, ...usersCache };
  return { ...usersCache };
}

function saveUsers(usersMap) {
  usersCache = { ...getBaseUsers(), ...(usersMap || {}) };
  localStorage.setItem(USERS_KEY, JSON.stringify(usersCache));
}

function loadUserProfiles() {
  const saved = localStorage.getItem(PROFILES_KEY);
  const localMap = saved ? JSON.parse(saved) : {};
  profilesCache = { ...getBaseProfiles(), ...localMap, ...profilesCache };
  return { ...profilesCache };
}

function saveUserProfiles(map) {
  profilesCache = { ...getBaseProfiles(), ...(map || {}) };
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profilesCache));
}

async function syncUsersFromCloud() {
  const local = loadUsers();
  const localProfiles = loadUserProfiles();
  if (!hasSupabaseConfig()) return local;

  try {
    const rows = await sbRequest('app_users?select=username,password,tag,full_tag');
    const cloudMap = {};
    const cloudProfiles = { ...localProfiles };

    (rows || []).forEach(r => {
      if (!r || !r.username) return;
      cloudMap[r.username] = r.password;
      const tag = normalizeTag(r.tag);
      const fullTag = r.full_tag || `${r.username}#${tag}`;
      cloudProfiles[r.username] = {
        username: r.username,
        tag,
        fullTag
      };
    });

    for (const [username, password] of Object.entries(local)) {
      if (!(username in cloudMap)) {
        const prof = cloudProfiles[username] || {
          username,
          tag: normalizeTag(''),
          fullTag: `${username}#${normalizeTag('')}`
        };
        cloudProfiles[username] = prof;
        await sbRequest('app_users?on_conflict=username', {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify([{
            username,
            password,
            tag: prof.tag,
            full_tag: prof.fullTag
          }])
        });
        cloudMap[username] = password;
      }
    }

    usersCache = { ...getBaseUsers(), ...cloudMap };
    localStorage.setItem(USERS_KEY, JSON.stringify(usersCache));
    saveUserProfiles(cloudProfiles);
    return { ...usersCache };
  } catch (err) {
    console.warn('Falha ao sincronizar utilizadores com Supabase:', err);
    return local;
  }
}

async function registerUserInCloud(username, password, rawTag = '') {
  const tag = normalizeTag(rawTag);
  const fullTag = `${username}#${tag}`;

  const map = loadUsers();
  map[username] = password;
  saveUsers(map);

  const profs = loadUserProfiles();
  profs[username] = { username, tag, fullTag };
  saveUserProfiles(profs);

  if (!hasSupabaseConfig()) return { username, tag, fullTag };

  await sbRequest('app_users?on_conflict=username', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify([{ username, password, tag, full_tag: fullTag }])
  });

  return { username, tag, fullTag };
}

async function findUserByFullTag(inputTag) {
  const clean = String(inputTag || '').trim();
  if (!clean.includes('#')) return null;

  const [rawUser, rawCode] = clean.split('#');
  const uname = (rawUser || '').trim().toLowerCase();
  const code = (rawCode || '').trim();
  if (!uname || !/^\d{4}$/.test(code)) return null;

  await syncUsersFromCloud();
  const profiles = loadUserProfiles();
  return Object.values(profiles).find(
    p => p && p.fullTag && p.fullTag.trim().toLowerCase() === `${uname}#${code}`
  ) || null;
}

async function sendFriendRequestInCloud(fromUsername, targetFullTag) {
  const target = await findUserByFullTag(targetFullTag);
  if (!target) {
    throw new Error('Não existe nenhuma conta com esse utilizador#0000.');
  }
  if (target.username.toLowerCase() === String(fromUsername || '').toLowerCase()) {
    throw new Error('Não podes adicionar a tua própria conta.');
  }

  const existing = await sbRequest(
    `app_friendships?or=(and(requester_username.eq.${encodeURIComponent(fromUsername)},addressee_username.eq.${encodeURIComponent(target.username)}),and(requester_username.eq.${encodeURIComponent(target.username)},addressee_username.eq.${encodeURIComponent(fromUsername)}))`
  );

  if (Array.isArray(existing) && existing.length > 0) {
    const row = existing[0];
    if (row.status === 'accepted') {
      throw new Error(`Já és amigo de ${target.fullTag}.`);
    }
    if (row.requester_username === target.username) {
      await sbRequest(`app_friendships?id=eq.${encodeURIComponent(row.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'accepted' })
      });
      return { autoAccepted: true, target };
    }
    throw new Error(`Já enviaste pedido de amizade a ${target.fullTag}.`);
  }

  await sbRequest('app_friendships', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify([{
      requester_username: fromUsername,
      addressee_username: target.username,
      status: 'pending'
    }])
  });

  return { autoAccepted: false, target };
}

async function fetchFriendshipsForUser(username) {
  if (!username || !hasSupabaseConfig()) {
    return { friends: [], incoming: [], outgoing: [] };
  }

  const rows = await sbRequest(
    `app_friendships?or=(requester_username.eq.${encodeURIComponent(username)},addressee_username.eq.${encodeURIComponent(username)})`
  );

  const friends = [];
  const incoming = [];
  const outgoing = [];

  for (const r of rows || []) {
    const other = r.requester_username === username ? r.addressee_username : r.requester_username;
    if (r.status === 'accepted') {
      friends.push({ id: r.id, username: other });
    } else if (r.status === 'pending') {
      if (r.addressee_username === username) {
        incoming.push({ id: r.id, from: r.requester_username });
      } else {
        outgoing.push({ id: r.id, to: r.addressee_username });
      }
    }
  }

  return { friends, incoming, outgoing };
}

async function respondFriendRequestInCloud(friendshipId, accept) {
  if (accept) {
    await sbRequest(`app_friendships?id=eq.${encodeURIComponent(friendshipId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'accepted' })
    });
  } else {
    await sbRequest(`app_friendships?id=eq.${encodeURIComponent(friendshipId)}`, {
      method: 'DELETE'
    });
  }
}

async function sendEconomyInviteInCloud(economy, fromUsername, toUsername) {
  if (!economy || !fromUsername || !toUsername) return;

  const { friends } = await fetchFriendshipsForUser(fromUsername);
  const isFriend = friends.some(f => f.username.toLowerCase() === toUsername.toLowerCase());
  if (!isFriend) {
    throw new Error('Só podes convidar pessoas que já estejam na tua lista de Amigos e tenham aceite o pedido.');
  }

  if (Array.isArray(economy.members) && economy.members.some(m => m.toLowerCase() === toUsername.toLowerCase())) {
    throw new Error(`${toUsername} já está dentro desta economia.`);
  }

  const existing = await sbRequest(
    `app_invites?economy_id=eq.${encodeURIComponent(economy.id)}&to_username=eq.${encodeURIComponent(toUsername)}&status=eq.pending`
  );
  if (Array.isArray(existing) && existing.length > 0) {
    throw new Error(`Já existe um convite pendente para ${toUsername} nesta economia.`);
  }

  await sbRequest('app_invites', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify([{
      economy_id: economy.id,
      economy_name: economy.name,
      from_username: fromUsername,
      to_username: toUsername,
      status: 'pending'
    }])
  });
}

async function fetchPendingInvitesForUser(username) {
  if (!username || !hasSupabaseConfig()) return [];
  const rows = await sbRequest(
    `app_invites?to_username=eq.${encodeURIComponent(username)}&status=eq.pending&order=created_at.desc`
  );
  return Array.isArray(rows) ? rows : [];
}

async function respondEconomyInviteInCloud(inviteId, accept, currentUsername) {
  const rows = await sbRequest(`app_invites?id=eq.${encodeURIComponent(inviteId)}`);
  const invite = Array.isArray(rows) ? rows[0] : null;
  if (!invite) return;

  if (!accept) {
    await sbRequest(`app_invites?id=eq.${encodeURIComponent(inviteId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'declined' })
    });
    return;
  }

  await syncEconomiesFromCloud();
  const allEconomies = loadAllEconomies();
  const targetEcon = allEconomies[invite.economy_id];
  if (targetEcon) {
    if (!Array.isArray(targetEcon.members)) targetEcon.members = [];
    if (!targetEcon.members.some(m => m.toLowerCase() === currentUsername.toLowerCase())) {
      targetEcon.members.push(currentUsername);
    }
    allEconomies[targetEcon.id] = targetEcon;
    saveAllEconomies(allEconomies);
  }

  await sbRequest(`app_invites?id=eq.${encodeURIComponent(inviteId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'accepted' })
  });
}

function getDefaultPresetCategories() {
  return [
    {
      id: 'cat_baus',
      name: '📦 BAÚS 📦',
      isDefault: false,
      channels: [
        { id: 'ch_bau_meta_semanal', name: '┃ baú · meta · semanal', type: 'chat', isDefault: false },
        { id: 'ch_print_bau_meta_semanal', name: '┃ print · baú · meta · semanal', type: 'print', isDefault: false },
        { id: 'ch_bau_armas', name: '┃ baú · armas', type: 'chat', isDefault: false },
        { id: 'ch_print_bau_armas', name: '┃ print · baú · armas', type: 'print', isDefault: false },
        { id: 'ch_bau_materiais', name: '┃ baú · materiais', type: 'chat', isDefault: false },
        { id: 'ch_print_bau_materiais', name: '┃ print · baú · materiais', type: 'print', isDefault: false },
        { id: 'ch_bau_acessorios', name: '┃ baú · acessórios', type: 'chat', isDefault: false },
        { id: 'ch_print_bau_acessorios', name: '┃ print · baú · acessórios', type: 'print', isDefault: false },
        { id: 'ch_futuras_compras', name: '┃ futuras · compras', type: 'chat', isDefault: false },
        { id: 'ch_droga_que_temos', name: '┃ droga·que·temos', type: 'chat', isDefault: false },
        { id: 'ch_comprar_armas', name: 'comprar-armas', type: 'buy_weapons', isDefault: false }
      ]
    },
    {
      id: 'cat_precos',
      name: '💰 PREÇOS 💰',
      isDefault: false,
      channels: [
        { id: 'ch_precos_armas', name: '┃ armas', type: 'print', isDefault: false },
        { id: 'ch_precos_droga', name: '┃ droga', type: 'print', isDefault: false },
        { id: 'ch_precos_acessorios', name: '┃ acessorios', type: 'print', isDefault: false }
      ]
    }
  ];
}

function createEconomyTemplate(name, ownerUser) {
  const presetCats = getDefaultPresetCategories();
  const chatMessages = {};
  const prints = {};

  presetCats.forEach(cat => {
    (cat.channels || []).forEach(ch => {
      if (ch.type === 'chat') chatMessages[ch.id] = [];
      if (ch.type === 'print') prints[ch.id] = [];
    });
  });

  return {
    id: 'econ_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    name: name,
    owner: ownerUser,
    members: ownerUser ? [ownerUser] : [],
    theme: 'dark',
    acumulado: 0,
    movimentos: [],
    weaponPurchases: [],
    categories: [
      {
        id: 'cat_geral',
        name: 'GERAL',
        isDefault: true,
        channels: [
          { id: 'geral', name: 'geral', type: 'geral', isDefault: true },
          { id: 'calculadora', name: 'calculadora', type: 'calculator', isDefault: true }
        ]
      },
      ...presetCats
    ],
    chatMessages,
    prints
  };
}

function loadAllEconomies() {
  const saved = localStorage.getItem(ECONOMIES_KEY);
  const localMap = saved ? JSON.parse(saved) : {};
  economiesCache = { ...localMap, ...economiesCache };
  return { ...economiesCache };
}

function saveAllEconomies(allMap) {
  economiesCache = { ...(allMap || {}) };
  localStorage.setItem(ECONOMIES_KEY, JSON.stringify(economiesCache));

  if (!hasSupabaseConfig()) return;

  const payload = Object.values(economiesCache).map(econ => ({
    id: econ.id,
    name: econ.name || 'Economia',
    owner: econ.owner || 'admin',
    data: econ,
    updated_at: new Date().toISOString()
  }));

  if (payload.length > 0) {
    sbRequest('app_economies?on_conflict=id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(payload)
    }).catch(err => console.warn('Falha ao guardar economias no Supabase:', err));
  }
}

async function syncEconomiesFromCloud() {
  const local = loadAllEconomies();
  if (!hasSupabaseConfig()) return local;

  try {
    const rows = await sbRequest('app_economies?select=id,data,updated_at');
    const merged = { ...local };

    (rows || []).forEach(row => {
      if (row && row.id && row.data) {
        merged[row.id] = row.data;
      }
    });

    economiesCache = merged;
    localStorage.setItem(ECONOMIES_KEY, JSON.stringify(economiesCache));
    return { ...economiesCache };
  } catch (err) {
    console.warn('Falha ao carregar economias do Supabase:', err);
    return local;
  }
}

async function deleteEconomyFromCloud(economyId) {
  if (!hasSupabaseConfig() || !economyId) return;
  try {
    await sbRequest(`app_economies?id=eq.${encodeURIComponent(economyId)}`, {
      method: 'DELETE',
      headers: { Prefer: 'return=minimal' }
    });
  } catch (err) {
    console.warn('Falha ao apagar economia no Supabase:', err);
  }
}