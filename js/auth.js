let usersMap = loadUsers();
let currentUser = sessionStorage.getItem('logged_user') || null;
let currentEconomyId = sessionStorage.getItem('active_economy_id') || null;
let authMode = 'login';
let activePanelTab = 'economies';

const authScreen = document.getElementById('auth-screen');
const economyScreen = document.getElementById('economy-screen');
const appScreen = document.getElementById('app-screen');
const authForm = document.getElementById('auth-form');
const authError = document.getElementById('auth-error');

function getCurrentUserFullTag() {
  if (!currentUser) return '';
  const profiles = loadUserProfiles();
  if (profiles[currentUser]?.fullTag) return profiles[currentUser].fullTag;
  return `${currentUser}#0000`;
}

function setAuthMode(mode) {
  authMode = mode;
  const isRegister = mode === 'register';
  document.getElementById('switch-login-btn').classList.toggle('active', !isRegister);
  document.getElementById('switch-register-btn').classList.toggle('active', isRegister);
  document.getElementById('auth-title').textContent = isRegister ? 'Criar Conta' : 'Iniciar Sessão';
  document.getElementById('auth-subtitle').textContent = isRegister
    ? 'Cria a tua conta com tag para adicionares amigos'
    : 'Entra na tua conta ou cria uma nova';
  document.getElementById('auth-submit-btn').textContent = isRegister ? 'Criar Conta' : 'Entrar';

  const tagGroup = document.getElementById('register-tag-group');
  if (tagGroup) tagGroup.classList.toggle('hidden', !isRegister);
  authError.classList.add('hidden');
}

function switchEconomyPanelTab(tab) {
  activePanelTab = tab === 'friends' ? 'friends' : 'economies';
  document.getElementById('panel-tab-economies')?.classList.toggle('active', activePanelTab === 'economies');
  document.getElementById('panel-tab-friends')?.classList.toggle('active', activePanelTab === 'friends');
  document.getElementById('panel-economies-section')?.classList.toggle('hidden', activePanelTab !== 'economies');
  document.getElementById('panel-friends-section')?.classList.toggle('hidden', activePanelTab !== 'friends');

  if (activePanelTab === 'friends') {
    renderFriendsAndInvitesPanel();
  } else {
    renderSavedEconomiesList();
  }
}

async function routeScreens(syncCloud = false) {
  if (syncCloud) {
    usersMap = await syncUsersFromCloud();
    await syncEconomiesFromCloud();
  } else {
    usersMap = loadUsers();
  }

  if (!currentUser || !usersMap[currentUser]) {
    authScreen.classList.remove('hidden');
    economyScreen.classList.add('hidden');
    appScreen.classList.add('hidden');
    return;
  }

  const fullTag = getCurrentUserFullTag();
  document.getElementById('current-username').textContent = fullTag;
  document.getElementById('panel-username-label').textContent = fullTag;
  document.getElementById('user-avatar').textContent = currentUser[0].toUpperCase();

  const allEconomies = loadAllEconomies();
  if (!currentEconomyId || !allEconomies[currentEconomyId]) {
    await openEconomySetup(syncCloud);
    return;
  }

  authScreen.classList.add('hidden');
  economyScreen.classList.add('hidden');
  appScreen.classList.remove('hidden');
  await loadActiveEconomy(currentEconomyId);
}

async function openEconomySetup(syncCloud = false) {
  currentEconomyId = null;
  sessionStorage.removeItem('active_economy_id');
  authScreen.classList.add('hidden');
  appScreen.classList.add('hidden');
  economyScreen.classList.remove('hidden');
  document.getElementById('economy-name-input').value = '';

  if (syncCloud) {
    await syncEconomiesFromCloud();
  }

  renderSavedEconomiesList();
  if (activePanelTab === 'friends') {
    await renderFriendsAndInvitesPanel();
  }
}

function renderSavedEconomiesList() {
  const allEconomies = loadAllEconomies();
  const list = Object.values(allEconomies).filter(ec => {
    if (!currentUser) return false;
    const isOwner = ec.owner === currentUser;
    const isMember = Array.isArray(ec.members) && ec.members.includes(currentUser);
    return isOwner || isMember;
  });

  const container = document.getElementById('saved-economies-list');
  const badge = document.getElementById('economies-total-badge');
  if (badge) badge.textContent = String(list.length);

  if (list.length === 0) {
    container.innerHTML = '<p style="color:var(--text-muted); font-size:13px;">Ainda não tens nenhuma economia.</p>';
    return;
  }

  container.innerHTML = list.map(ec => {
    const pessoasCount = Array.isArray(ec.members) ? ec.members.length : 0;
    const totalFormatado = Number(ec.acumulado || 0).toLocaleString('pt-PT') + ' €';
    return `
      <div class="economy-server-card">
        <div>
          <div class="economy-server-top">
            <div class="economy-server-name">💰 ${escapeHtml(ec.name)}</div>
            <span class="economy-status-pill">● Ativa</span>
          </div>
          <div class="economy-server-meta">Acumulado: <strong>${totalFormatado}</strong> • ${pessoasCount} pessoa(s)</div>
        </div>
        <div class="economy-server-actions">
          <button type="button" class="btn-primary" style="padding:7px 14px; font-size:12px;" onclick="selectEconomy('${ec.id}')">Abrir Painel</button>
          <button type="button" class="btn-danger" onclick="deleteEconomy('${ec.id}')">Apagar</button>
        </div>
      </div>
    `;
  }).join('');
}

async function renderFriendsAndInvitesPanel() {
  const container = document.getElementById('friends-panel-container');
  if (!container || !currentUser) return;

  await syncUsersFromCloud();
  const profiles = loadUserProfiles();

  let data = { friends: [], incoming: [], outgoing: [] };
  let invites = [];
  try {
    data = await fetchFriendshipsForUser(currentUser);
    invites = await fetchPendingInvitesForUser(currentUser);
  } catch (err) {
    console.warn('Erro ao carregar amigos/convites:', err);
  }

  const myEconomies = Object.values(loadAllEconomies()).filter(
    ec => ec.owner === currentUser || (Array.isArray(ec.members) && ec.members.includes(currentUser))
  );

  const economyOptions = myEconomies.length > 0
    ? myEconomies.map(ec => `<option value="${escapeHtml(ec.id)}">${escapeHtml(ec.name)}</option>`).join('')
    : '<option value="">Sem economias</option>';

  const fmtTag = (u) => profiles[u]?.fullTag || u;

  container.innerHTML = `
    <div class="panel-box">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
        <div>
          <h3 style="margin:0;">Amigos & Convites</h3>
          <div style="font-size:12px; color:var(--text-muted);"><strong>${escapeHtml(getCurrentUserFullTag())}</strong></div>
        </div>
        <button type="button" class="btn-mini-ghost" onclick="renderFriendsAndInvitesPanel()">↻ Atualizar</button>
      </div>

      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:16px;">
        <input type="text" id="friend-tag-input" placeholder="utilizador#0000" style="flex:1; min-width:180px;" autocomplete="off">
        <button type="button" class="btn-primary" onclick="handleSendFriendRequest()">Enviar Pedido</button>
      </div>

      ${invites.length > 0 ? `
        <div style="margin-bottom:16px;">
          <div style="font-size:12px; font-weight:700; color:var(--green); margin-bottom:8px;">Convites (${invites.length})</div>
          ${invites.map(inv => `
            <div class="economy-server-card" style="margin-bottom:8px; flex-direction:row; align-items:center;">
              <div>
                <div><strong>${escapeHtml(inv.economy_name)}</strong></div>
                <div style="font-size:12px; color:var(--text-muted);"><strong>${escapeHtml(fmtTag(inv.from_username))}</strong></div>
              </div>
              <div class="economy-server-actions">
                <button type="button" class="btn-green" style="padding:6px 12px; font-size:12px;" onclick="handleRespondInvite('${inv.id}', true)">Aceitar</button>
                <button type="button" class="btn-danger" style="padding:6px 12px; font-size:12px;" onclick="handleRespondInvite('${inv.id}', false)">Recusar</button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${data.incoming.length > 0 ? `
        <div style="margin-bottom:16px;">
          <div style="font-size:12px; font-weight:700; color:#f59e0b; margin-bottom:8px;">Pedidos Recebidos (${data.incoming.length})</div>
          ${data.incoming.map(req => `
            <div class="economy-server-card" style="margin-bottom:8px; flex-direction:row; align-items:center;">
              <div><strong>${escapeHtml(fmtTag(req.from))}</strong></div>
              <div class="economy-server-actions">
                <button type="button" class="btn-green" style="padding:6px 12px; font-size:12px;" onclick="handleRespondFriend('${req.id}', true)">Aceitar</button>
                <button type="button" class="btn-danger" style="padding:6px 12px; font-size:12px;" onclick="handleRespondFriend('${req.id}', false)">Recusar</button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <div style="margin-bottom:12px;">
        <div style="font-size:12px; font-weight:700; margin-bottom:8px;">Amigos (${data.friends.length})</div>
        ${data.friends.length === 0
          ? '<p style="font-size:12.5px; color:var(--text-muted);">Sem amigos.</p>'
          : data.friends.map(fr => `
            <div class="economy-server-card" style="margin-bottom:8px; flex-direction:row; align-items:center; gap:10px; flex-wrap:wrap;">
              <div><strong>${escapeHtml(fmtTag(fr.username))}</strong></div>
              <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                <select id="invite-econ-select-${escapeHtml(fr.username)}" style="width:auto; padding:6px 10px; font-size:12px;" ${myEconomies.length === 0 ? 'disabled' : ''}>
                  ${economyOptions}
                </select>
                <button type="button" class="btn-primary" style="padding:6px 12px; font-size:12px;" ${myEconomies.length === 0 ? 'disabled' : ''} onclick="handleInviteFriendToEconomy('${escapeHtml(fr.username)}')">
                  Convidar
                </button>
              </div>
            </div>
          `).join('')
        }
      </div>

      ${data.outgoing.length > 0 ? `
        <div style="font-size:12px; color:var(--text-muted);">
          Pendentes: ${data.outgoing.map(o => escapeHtml(fmtTag(o.to))).join(', ')}
        </div>
      ` : ''}
    </div>
  `;
}

async function handleSendFriendRequest() {
  const input = document.getElementById('friend-tag-input');
  const tagVal = input ? input.value.trim() : '';
  if (!tagVal) return alert('Insere a tag do utilizador.');

  try {
    const res = await sendFriendRequestInCloud(currentUser, tagVal);
    if (input) input.value = '';
    if (res.autoAccepted) {
      alert(`Amizade confirmada com ${res.target.fullTag}.`);
    } else {
      alert(`Pedido enviado para ${res.target.fullTag}.`);
    }
    await renderFriendsAndInvitesPanel();
  } catch (err) {
    alert(err.message || 'Erro ao enviar pedido.');
  }
}

async function handleRespondFriend(friendshipId, accept) {
  try {
    await respondFriendRequestInCloud(friendshipId, accept);
    await renderFriendsAndInvitesPanel();
  } catch (err) {
    alert(err.message || 'Erro ao responder.');
  }
}

async function handleInviteFriendToEconomy(friendUsername) {
  const sel = document.getElementById(`invite-econ-select-${friendUsername}`);
  const econId = sel ? sel.value : '';
  if (!econId) return alert('Seleciona uma economia.');

  await syncEconomiesFromCloud();
  const econ = loadAllEconomies()[econId];
  if (!econ) return alert('Economia não encontrada.');

  try {
    await sendEconomyInviteInCloud(econ, currentUser, friendUsername);
    alert(`Convite enviado para ${friendUsername}.`);
  } catch (err) {
    alert(err.message || 'Erro ao enviar convite.');
  }
}

async function handleRespondInvite(inviteId, accept) {
  try {
    await respondEconomyInviteInCloud(inviteId, accept, currentUser);
    await syncEconomiesFromCloud();
    renderSavedEconomiesList();
    await renderFriendsAndInvitesPanel();
  } catch (err) {
    alert(err.message || 'Erro ao responder.');
  }
}

async function deleteEconomy(id) {
  const allEconomies = loadAllEconomies();
  if (!allEconomies[id]) return;
  delete allEconomies[id];
  saveAllEconomies(allEconomies);
  if (typeof deleteEconomyFromCloud === 'function') {
    await deleteEconomyFromCloud(id);
  }
  renderSavedEconomiesList();
}

async function selectEconomy(id) {
  await syncEconomiesFromCloud();
  const allEconomies = loadAllEconomies();
  if (!allEconomies[id]) return;
  currentEconomyId = id;
  sessionStorage.setItem('active_economy_id', id);
  await routeScreens(false);
}

document.getElementById('create-economy-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = document.getElementById('economy-name-input');
  const nome = input.value.trim();
  if (!nome) return;

  await syncEconomiesFromCloud();
  const allEconomies = loadAllEconomies();
  const nova = createEconomyTemplate(nome, currentUser);
  allEconomies[nova.id] = nova;
  saveAllEconomies(allEconomies);

  currentEconomyId = nova.id;
  sessionStorage.setItem('active_economy_id', nova.id);
  await routeScreens(false);
});

authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const user = document.getElementById('auth-username').value.trim();
  const pass = document.getElementById('auth-password').value;
  const tagInput = document.getElementById('auth-tag');
  const rawTag = tagInput ? tagInput.value.trim() : '';

  if (!user || !pass) return;

  try {
    usersMap = await syncUsersFromCloud();
  } catch (err) {
    console.warn('Erro ao sincronizar utilizadores:', err);
    usersMap = loadUsers();
  }

  if (authMode === 'register') {
    if (usersMap[user]) {
      authError.textContent = 'Esse utilizador já existe.';
      authError.classList.remove('hidden');
      return;
    }

    const cleanTagDigits = rawTag.replace(/^#/, '');
    if (rawTag && !/^\d{4}$/.test(cleanTagDigits)) {
      authError.textContent = 'A tag tem de ter 4 dígitos.';
      authError.classList.remove('hidden');
      return;
    }

    const chosenTag = normalizeTag(cleanTagDigits);
    const profiles = loadUserProfiles();
    const fullTag = `${user}#${chosenTag}`;
    const tagTaken = Object.values(profiles).some(
      p => p.fullTag && p.fullTag.toLowerCase() === fullTag.toLowerCase()
    );
    if (tagTaken) {
      authError.textContent = 'Essa tag já está em uso.';
      authError.classList.remove('hidden');
      return;
    }

    usersMap[user] = pass;
    saveUsers(usersMap);
    if (typeof registerUserInCloud === 'function') {
      try {
        await registerUserInCloud(user, pass, chosenTag);
      } catch (err) {
        console.warn('Erro ao guardar utilizador no Supabase:', err);
      }
    }

    currentUser = user;
    sessionStorage.setItem('logged_user', user);
    currentEconomyId = null;
    sessionStorage.removeItem('active_economy_id');
    authError.classList.add('hidden');
    await routeScreens(true);
    return;
  }

  if (usersMap[user] && usersMap[user] === pass) {
    currentUser = user;
    sessionStorage.setItem('logged_user', user);
    authError.classList.add('hidden');
    await routeScreens(true);
  } else {
    authError.textContent = 'Utilizador ou palavra-passe incorretos.';
    authError.classList.remove('hidden');
  }
});

function logoutUser() {
  sessionStorage.removeItem('logged_user');
  sessionStorage.removeItem('active_economy_id');
  currentUser = null;
  currentEconomyId = null;
  setAuthMode('login');
  routeScreens(false);
}

routeScreens(true);