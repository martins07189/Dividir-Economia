/* ================= EXTRAS DO PAINEL, AVATAR PERSONALIZADO E PERFIL ================= */
function getUserAvatarStorageKey(fullUser) {
  const clean = String(fullUser || '').trim().toLowerCase();
  return clean ? `panel_custom_avatar_${clean}` : 'panel_custom_avatar_default';
}

function getSavedUserAvatar(fullUser) {
  try {
    return localStorage.getItem(getUserAvatarStorageKey(fullUser)) || '';
  } catch (e) {
    return '';
  }
}

function saveUserAvatar(fullUser, dataUrl) {
  try {
    const key = getUserAvatarStorageKey(fullUser);
    if (dataUrl) {
      localStorage.setItem(key, dataUrl);
    } else {
      localStorage.removeItem(key);
    }
  } catch (e) {
    alert('Não foi possível guardar esta imagem (pode ser demasiado grande para o navegador).');
  }
}

function applyAvatarVisual(el, firstLetter, imgDataUrl) {
  if (!el) return;
  if (imgDataUrl) {
    el.innerHTML = `<img src="${imgDataUrl}" alt="Foto de perfil" style="width:100%; height:100%; object-fit:cover; border-radius:inherit; display:block; pointer-events:none;">`;
    el.classList.add('has-custom-avatar');
  } else {
    el.textContent = firstLetter;
    el.classList.remove('has-custom-avatar');
  }
}

function updateTopbarUserDisplay(fullUser) {
  const raw = String(fullUser || '').trim();
  const baseName = raw.includes('#') ? raw.split('#')[0].trim() : raw;
  const firstLetter = (baseName || raw || 'U').charAt(0).toUpperCase();
  const savedImg = getSavedUserAvatar(raw);

  const avatarEl = document.getElementById('panel-user-avatar');
  const labelEl = document.getElementById('panel-username-label');
  const appAvatarEl = document.getElementById('user-avatar');
  const appUsernameEl = document.getElementById('current-username');

  applyAvatarVisual(avatarEl, firstLetter, savedImg);
  if (labelEl) labelEl.textContent = raw;
  applyAvatarVisual(appAvatarEl, firstLetter, savedImg);
  if (appUsernameEl) appUsernameEl.textContent = raw;
}

function triggerAvatarUpload() {
  let input = document.getElementById('avatar-file-input');
  if (!input) {
    input = document.createElement('input');
    input.type = 'file';
    input.id = 'avatar-file-input';
    input.accept = 'image/*';
    input.style.display = 'none';
    input.addEventListener('change', handleAvatarFileChange);
    document.body.appendChild(input);
  }
  input.value = '';
  input.click();
}

function handleAvatarFileChange(event) {
  const file = event?.target?.files?.[0];
  if (!file || !file.type.startsWith('image/')) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      const size = 256;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');

      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;

      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

      const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.86);
      const activeUser = (
        (typeof currentUser !== 'undefined' && currentUser) ||
        document.getElementById('panel-username-label')?.textContent ||
        document.getElementById('current-username')?.textContent ||
        ''
      ).trim();

      saveUserAvatar(activeUser, compressedDataUrl);
      updateTopbarUserDisplay(activeUser);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function toggleEconomyEmojiPicker() {
  const pop = document.getElementById('economy-emoji-popover');
  if (pop) pop.classList.toggle('hidden');
}

function selectEconomyEmoji(emoji, closePopover = true) {
  const clean = String(emoji || '💰').trim() || '💰';
  const btn = document.getElementById('economy-emoji-btn');
  const hiddenInput = document.getElementById('economy-emoji-input');
  if (btn) btn.textContent = clean;
  if (hiddenInput) hiddenInput.value = clean;
  if (closePopover) {
    const pop = document.getElementById('economy-emoji-popover');
    if (pop) pop.classList.add('hidden');
  }
}

function getSelectedEconomyEmoji() {
  const hiddenInput = document.getElementById('economy-emoji-input');
  const btn = document.getElementById('economy-emoji-btn');
  return (hiddenInput?.value || btn?.textContent || '💰').trim() || '💰';
}

function renderEconomyCardHtml(econ) {
  const emoji = econ.emoji || '💰';
  const total = Number(econ.acumulado || 0).toLocaleString('pt-PT') + ' €';
  const membersCount = Array.isArray(econ.members) ? econ.members.length : 1;

  return `
    <div class="economy-server-card">
      <div class="economy-server-top">
        <div class="economy-card-identity">
          <div class="economy-card-emoji">${emoji}</div>
          <div>
            <div class="economy-server-name">${econ.name}</div>
            <div class="economy-server-meta">
              <span>Acumulado: <span class="economy-meta-money">${total}</span></span>
              <span>•</span>
              <span>${membersCount} pessoa(s)</span>
            </div>
          </div>
        </div>
        <span class="economy-status-pill">● Ativa</span>
      </div>
      <div class="economy-server-actions">
        <button type="button" class="btn-primary" onclick="openEconomy('${econ.id}')">Abrir Painel</button>
        <button type="button" class="btn-danger" onclick="deleteEconomyCard('${econ.id}')">Apagar</button>
      </div>
    </div>
  `;
}

document.addEventListener('click', (e) => {
  const avatarTarget = e.target.closest('#panel-user-avatar, #user-avatar');
  if (avatarTarget) {
    e.preventDefault();
    e.stopPropagation();
    triggerAvatarUpload();
    return;
  }

  const wrap = document.querySelector('.emoji-picker-wrap');
  const pop = document.getElementById('economy-emoji-popover');
  if (wrap && pop && !wrap.contains(e.target)) {
    pop.classList.add('hidden');
  }
});

(function observeUserLabel() {
  const savedTheme = localStorage.getItem('panel_theme');
  if (savedTheme === 'light') {
    document.body.classList.add('theme-light');
  }

  const labelEl = document.getElementById('panel-username-label');
  const appUsernameEl = document.getElementById('current-username');

  const syncFromDom = () => {
    const text = (labelEl?.textContent || appUsernameEl?.textContent || '').trim();
    if (!text) return;
    const baseName = text.includes('#') ? text.split('#')[0].trim() : text;
    const firstLetter = (baseName || text).charAt(0).toUpperCase();
    const savedImg = getSavedUserAvatar(text);

    const avatarEl = document.getElementById('panel-user-avatar');
    const appAvatarEl = document.getElementById('user-avatar');

    if (savedImg) {
      if (avatarEl && !avatarEl.querySelector('img')) {
        applyAvatarVisual(avatarEl, firstLetter, savedImg);
      }
      if (appAvatarEl && !appAvatarEl.querySelector('img')) {
        applyAvatarVisual(appAvatarEl, firstLetter, savedImg);
      }
    } else {
      if (avatarEl && avatarEl.textContent !== firstLetter) {
        applyAvatarVisual(avatarEl, firstLetter, '');
      }
      if (appAvatarEl && appAvatarEl.textContent !== firstLetter) {
        applyAvatarVisual(appAvatarEl, firstLetter, '');
      }
    }
  };

  if (labelEl) {
    new MutationObserver(syncFromDom).observe(labelEl, { childList: true, characterData: true, subtree: true });
  }
  if (appUsernameEl) {
    new MutationObserver(syncFromDom).observe(appUsernameEl, { childList: true, characterData: true, subtree: true });
  }
  syncFromDom();
})();