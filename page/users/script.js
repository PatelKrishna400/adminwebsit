// -----------------------------------------------------------------------------
// 2. ALL USERS SUBVIEW LOGIC (OPTIMIZED & PAGINATED FOR 10,000+ PLAYERS)
// -----------------------------------------------------------------------------
const ADMIN_USERS_PAGE_SIZE = 50;
let adminUsersCurrentPage = 1;
let adminUsersStatusFilter = 'all';
let _adminUserSearchDebounce = null;

function setAdminUsersPage(pageNum) {
  adminUsersCurrentPage = Math.max(1, parseInt(pageNum || '1', 10) || 1);
  renderAdminUsersList();
  const listEl = document.getElementById('adminUsersList');
  if (listEl && typeof listEl.scrollIntoView === 'function') {
    try { listEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
  }
}
window.setAdminUsersPage = setAdminUsersPage;

function setAdminUsersFilter(filterKey, btnEl) {
  adminUsersStatusFilter = filterKey || 'all';
  adminUsersCurrentPage = 1;
  document.querySelectorAll('#adminUsersFilterPills .filter-pill').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  renderAdminUsersList();
}
window.setAdminUsersFilter = setAdminUsersFilter;

let _modalDetailsRemovedForId = null;


function getFilteredAdminUsersList() {
  const searchVal = (document.getElementById('adminUserSearch')?.value || '').toLowerCase().trim();
  let activeCount = 0;
  let coinsSum = 0;
  const filtered = [];

  for (let i = 0; i < usersData.length; i++) {
    const u = usersData[i];
    if (!u) continue;
    const isSusp = u.status === 'suspended';
    if (!isSusp && u.status !== 'inactive') activeCount++;
    coinsSum += Number(u.coins || 0) || 0;

    if (adminUsersStatusFilter === 'active' && (isSusp || u.status === 'inactive')) continue;
    if (adminUsersStatusFilter === 'suspended' && !isSusp) continue;

    if (searchVal) {
      const hit = (u.name && u.name.toLowerCase().includes(searchVal)) ||
        (u.id && String(u.id).toLowerCase().includes(searchVal)) ||
        (u.username && u.username.toLowerCase().includes(searchVal)) ||
        (u.email && u.email.toLowerCase().includes(searchVal));
      if (!hit) continue;
    }
    filtered.push(u);
  }

  if (adminUsersStatusFilter === 'top_coins') {
    filtered.sort((a, b) => (Number(b.coins || 0) - Number(a.coins || 0)));
  }

  return {
    filtered,
    activeCount,
    coinsSum,
    searchVal,
    isUnfilteredAll: (adminUsersStatusFilter === 'all' && !searchVal)
  };
}

function renderAdminUsersList() {
  const container = document.getElementById('adminUsersList');
  const pagBar = document.getElementById('adminUsersPaginationBar');
  if (!container) return;

  const { filtered, activeCount, coinsSum, searchVal } = getFilteredAdminUsersList();

  const totUsers = document.getElementById('adminTotalUsers');
  const actUsers = document.getElementById('adminActiveUsers');
  const totCoins = document.getElementById('adminTotalCoins');

  if (totUsers) totUsers.textContent = usersData.length.toLocaleString();
  if (actUsers) actUsers.textContent = activeCount.toLocaleString();
  if (totCoins) totCoins.textContent = `${coinsSum.toLocaleString()} 🪙`;

  const bulkCountEl = document.getElementById('adminUsersBulkCount');
  const btnBulkDel = document.getElementById('btnAdminDeleteAllUsers');
  const btnBulkReset = document.getElementById('btnAdminRemoveAllUsersData');
  if (bulkCountEl) bulkCountEl.textContent = filtered.length.toLocaleString();
  if (btnBulkDel) btnBulkDel.disabled = filtered.length === 0;
  if (btnBulkReset) btnBulkReset.disabled = filtered.length === 0;

  updateAdminCounters();

  const totalMatches = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalMatches / ADMIN_USERS_PAGE_SIZE));
  if (adminUsersCurrentPage > totalPages) adminUsersCurrentPage = totalPages;
  if (adminUsersCurrentPage < 1) adminUsersCurrentPage = 1;

  if (totalMatches === 0) {
    container.innerHTML = `<div style="text-align: center; padding: 2rem; color: #94a3b8; font-size: 0.85rem;">No players found${searchVal ? ` matching "${escapeHtml(searchVal)}"` : ''}.</div>`;
    if (pagBar) pagBar.innerHTML = '';
    return;
  }

  const startIdx = (adminUsersCurrentPage - 1) * ADMIN_USERS_PAGE_SIZE;
  const pageSlice = filtered.slice(startIdx, startIdx + ADMIN_USERS_PAGE_SIZE);

  container.innerHTML = pageSlice.map(user => {
    const isSusp = user.status === 'suspended';
    return `
      <div class="admin-user-card" style="display: flex; flex-direction: column; align-items: stretch; background: #0a1738; border: 1px solid rgba(56, 189, 248, 0.25); border-radius: 12px; padding: 0.65rem 0.85rem; margin-bottom: 0.5rem; gap: 0.55rem; width: 100%; box-sizing: border-box;">
        <div style="display: flex; align-items: center; gap: 0.55rem; min-width: 0; width: 100%;">
          <span style="display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">${getAdminUserAvatarImgHtml(user.avatar, 36)}</span>
          <div style="display: flex; flex-direction: column; min-width: 0; flex: 1;">
            <div style="display: flex; align-items: center; gap: 5px; flex-wrap: wrap;">
              <span style="font-size: 0.9rem; font-weight: 800; color: #ffffff; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%;">${escapeHtml(user.name || 'Player')}</span>
              ${user.id === 'usr_1' ? '<span style="font-size: 0.62rem; background: #0284c7; color: #fff; font-weight: 800; padding: 1px 4px; border-radius: 4px;">YOU</span>' : ''}
              ${isSusp ? '<span style="font-size: 0.62rem; background: #ef4444; color: #fff; font-weight: 800; padding: 1px 4px; border-radius: 4px;">SUSPENDED</span>' : ''}
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 6px; font-size: 0.72rem; margin-top: 2px;">
              <span style="color: #38bdf8; font-weight: 800;">🎯 ${Number(user.eventTasks || 0)} Tasks</span>
              <span style="color: #64748b;">•</span>
              <span style="color: #fbbf24; font-weight: 800;">🪙 ${Number(user.coins || 0).toLocaleString()}</span>
              <span style="color: #64748b;">•</span>
              <span style="color: #facc15; font-weight: 800;">⭐ ${Number(user.stars || 0).toLocaleString()}</span>
              <span style="color: #64748b;">•</span>
              <span style="color: #c084fc; font-weight: 800;">🎟️ ${Number(user.tickets || 0).toLocaleString()}</span>
              ${user.diamonds ? `<span style="color: #64748b;">•</span><span style="color: #38bdf8; font-weight: 800;">💎 ${Number(user.diamonds).toLocaleString()}</span>` : ''}
            </div>
          </div>
        </div>

        <div class="admin-user-actions" style="display: flex; flex-direction: row; gap: 0.42rem; align-items: center; flex-wrap: nowrap; width: 100%;">
          <button type="button" class="btn-card-action" onclick="openEditUserModal('${escapeHtml(user.id)}')" title="Edit player name, tasks, balances" style="flex: 1 1 0; min-width: 0; display: inline-flex; align-items: center; justify-content: center; gap: 4px; padding: 6px 8px; font-size: 0.74rem; font-weight: 800; background: rgba(56, 189, 248, 0.2); border: 1px solid rgba(56, 189, 248, 0.5); color: #38bdf8; border-radius: 8px; cursor: pointer; white-space: nowrap;">
            <span>✏️ Edit</span>
          </button>
          <button type="button" class="btn-card-action" onclick="directResetUser('${escapeHtml(user.id)}')" title="Reset all account data to zero" style="flex: 1 1 0; min-width: 0; display: inline-flex; align-items: center; justify-content: center; gap: 4px; padding: 6px 8px; font-size: 0.74rem; font-weight: 800; background: rgba(245, 158, 11, 0.15); border: 1px solid rgba(245, 158, 11, 0.4); color: #fbbf24; border-radius: 8px; cursor: pointer; white-space: nowrap;">
            <span>🔄 Reset</span>
          </button>
          <button type="button" class="btn-card-action" onclick="directDeleteUser('${escapeHtml(user.id)}')" title="Permanently delete player" style="flex: 1 1 0; min-width: 0; display: inline-flex; align-items: center; justify-content: center; gap: 4px; padding: 6px 8px; font-size: 0.74rem; font-weight: 800; background: rgba(239, 68, 68, 0.15); border: 1px solid rgba(239, 68, 68, 0.4); color: #f87171; border-radius: 8px; cursor: pointer; white-space: nowrap;">
            <span>🗑️ Delete</span>
          </button>
        </div>
      </div>
    `;
  }).join('');

  if (pagBar) {
    const endIdx = Math.min(totalMatches, startIdx + pageSlice.length);
    pagBar.innerHTML = `
      <div class="admin-users-pagination">
        <span>Showing ${startIdx + 1}–${endIdx} of ${totalMatches.toLocaleString()}</span>
        <div style="display:flex;align-items:center;gap:6px;">
          <button type="button" class="admin-page-btn" onclick="setAdminUsersPage(${adminUsersCurrentPage - 1})" ${adminUsersCurrentPage <= 1 ? 'disabled' : ''}>◀ Prev</button>
          <span style="color:#ffffff;">Page ${adminUsersCurrentPage} / ${totalPages}</span>
          <button type="button" class="admin-page-btn" onclick="setAdminUsersPage(${adminUsersCurrentPage + 1})" ${adminUsersCurrentPage >= totalPages ? 'disabled' : ''}>Next ▶</button>
        </div>
      </div>
    `;
  }
}

function toggleUserActiveStatus(userId) {
  const user = usersData.find(u => u.id === userId);
  if (!user) return;
  const isCurrentlyActive = user.status === 'active' || (!user.status || (user.status !== 'inactive' && user.status !== 'suspended'));
  user.status = isCurrentlyActive ? 'inactive' : 'active';

  // Save status to Firebase Cloud
  const cloudSaver = (window.Firebase && window.Firebase.saveUserToCloud) || window.saveUserToCloud;
  if (typeof cloudSaver === 'function') {
    cloudSaver({
      id: user.id,
      uid: user.id,
      displayName: user.name,
      status: user.status
    }).catch(() => {});
  }

  // Save and broadcast
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersData));
  if (syncChannel) {
    syncChannel.postMessage({ type: 'USERS_UPDATED', timestamp: Date.now() });
  }
  renderAdminUsersList();
  showToast(`Player ${user.name || 'User'} marked ${user.status === 'active' ? '🟢 Active' : '🔴 Inactive'}`);
}


function handleAdminUserSearch(val) {
  if (_adminUserSearchDebounce) clearTimeout(_adminUserSearchDebounce);
  _adminUserSearchDebounce = setTimeout(() => {
    adminUsersCurrentPage = 1;
    _lastAdminUsersSig = '';
    renderAdminUsersList();
  }, 90);
}


function setEditUserAvatar(avVal) {
  const file = resolveAdminAvatarFile(avVal);
  const input = document.getElementById('userEditAvatarInput');
  const preview = document.getElementById('userEditAvatar');
  if (input) input.value = file;
  if (preview) preview.innerHTML = getAdminUserAvatarImgHtml(file, 46);
  document.querySelectorAll('#userEditAvatarPickerRow .avatar-3d-option').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-avatar') === file);
  });
}

function isCurrentSessionUser(userId, userObj) {
  const currentUid = localStorage.getItem('player_uid');
  const currentName = (localStorage.getItem('player_username') || '').trim();
  const targetName = (userObj && (userObj.name || userObj.displayName) || '').trim();
  return userId === 'usr_1' || (currentUid && userId === currentUid) || (currentName && targetName && currentName.toLowerCase() === targetName.toLowerCase());
}

function openEditUserModal(userId) {
  const user = usersData.find(u => u.id === userId);
  if (!user) return;

  // Merge real-time active balances if editing the active local/cloud session user
  let liveCoins = Number(user.coins || 0);
  let liveStars = Number(user.stars || 0);
  let liveTickets = Number(user.tickets || 0);
  let liveDiamonds = Number(user.diamonds || 0);
  let livePassLevel = Number(user.passLevel || 0);
  let liveEventTasks = Number(user.eventTasks || 0);
  let liveTotalTasks = Number(user.totalTasks || 0);

  if (isCurrentSessionUser(user.id, user)) {
    const readIntLs = (val, fallback) => {
      if (val === null || val === undefined || val === '') return fallback;
      const n = parseInt(val, 10);
      return Number.isFinite(n) ? n : fallback;
    };
    liveCoins = readIntLs(localStorage.getItem('task_game_coins'), liveCoins);
    liveStars = readIntLs(localStorage.getItem('task_game_stars'), liveStars);
    liveTickets = readIntLs(localStorage.getItem('task_user_tickets') ?? localStorage.getItem('user_tickets'), liveTickets);
    liveDiamonds = readIntLs(localStorage.getItem('task_user_diamonds') ?? localStorage.getItem('user_diamonds'), liveDiamonds);
    livePassLevel = readIntLs(localStorage.getItem('task_pass_level'), livePassLevel);
    liveEventTasks = readIntLs(localStorage.getItem('task_game_event_tasks_count'), liveEventTasks);
    liveTotalTasks = readIntLs(localStorage.getItem('completed_tasks_count') ?? localStorage.getItem('task_game_total_tasks_completed'), liveTotalTasks);
  }

  _modalDetailsRemovedForId = null;
  const modal = document.getElementById('adminUserModalOverlay');
  if (document.getElementById('userEditId')) document.getElementById('userEditId').value = user.id;
  setEditUserAvatar(user.avatar || 'avatar-1.png');
  if (document.getElementById('userEditNameDisplay')) document.getElementById('userEditNameDisplay').textContent = user.name || 'Player';
  if (document.getElementById('userEditNameInput')) document.getElementById('userEditNameInput').value = user.name || 'Player';
  if (document.getElementById('userEditHandleInput')) document.getElementById('userEditHandleInput').value = user.username !== undefined ? user.username : ('@' + (user.name || 'player').toLowerCase().replace(/\s+/g, ''));
  if (document.getElementById('userEditEmailInput')) document.getElementById('userEditEmailInput').value = user.email !== undefined ? user.email : (user.id + '@novatasks.io');
  if (document.getElementById('userEditRoleSelect')) document.getElementById('userEditRoleSelect').value = user.role || 'player';
  if (document.getElementById('userEditLevelSelect')) document.getElementById('userEditLevelSelect').value = user.level || 'LVL 1 • NOVICE';
  if (document.getElementById('userEditCoins')) document.getElementById('userEditCoins').value = liveCoins;
  if (document.getElementById('userEditStars')) document.getElementById('userEditStars').value = liveStars;
  if (document.getElementById('userEditTickets')) document.getElementById('userEditTickets').value = liveTickets;
  if (document.getElementById('userEditDiamonds')) document.getElementById('userEditDiamonds').value = liveDiamonds;
  if (document.getElementById('userEditPassLevel')) document.getElementById('userEditPassLevel').value = livePassLevel;
  if (document.getElementById('userEditEventTasks')) document.getElementById('userEditEventTasks').value = liveEventTasks;
  if (document.getElementById('userEditTotalTasks')) document.getElementById('userEditTotalTasks').value = liveTotalTasks;
  if (document.getElementById('userEditStatus')) document.getElementById('userEditStatus').value = user.status || 'active';
  if (document.getElementById('userEditIdDisplay')) document.getElementById('userEditIdDisplay').textContent = 'UID: ' + user.id;

  if (modal) modal.style.display = 'flex';
}

function clearUserDetailsInModal() {
  _modalDetailsRemovedForId = document.getElementById('userEditId')?.value || null;
  setEditUserAvatar('avatar-1.png');
  if (document.getElementById('userEditHandleInput')) document.getElementById('userEditHandleInput').value = '';
  if (document.getElementById('userEditEmailInput')) document.getElementById('userEditEmailInput').value = '';
  if (document.getElementById('userEditRoleSelect')) document.getElementById('userEditRoleSelect').value = 'player';
  if (document.getElementById('userEditLevelSelect')) document.getElementById('userEditLevelSelect').value = 'LVL 1 • NOVICE';
  if (document.getElementById('userEditStatus')) document.getElementById('userEditStatus').value = 'active';
  if (document.getElementById('userEditCoins')) document.getElementById('userEditCoins').value = '0';
  if (document.getElementById('userEditStars')) document.getElementById('userEditStars').value = '0';
  if (document.getElementById('userEditTickets')) document.getElementById('userEditTickets').value = '0';
  if (document.getElementById('userEditDiamonds')) document.getElementById('userEditDiamonds').value = '0';
  if (document.getElementById('userEditPassLevel')) document.getElementById('userEditPassLevel').value = '0';
  if (document.getElementById('userEditEventTasks')) document.getElementById('userEditEventTasks').value = '0';
  if (document.getElementById('userEditTotalTasks')) document.getElementById('userEditTotalTasks').value = '0';
  showToast('🧹 Player details & stats cleared — click Save & Sync to remove data permanently.');
}
window.clearUserDetailsInModal = clearUserDetailsInModal;

function closeAdminUserModal() {
  _modalDetailsRemovedForId = null;
  const modal = document.getElementById('adminUserModalOverlay');
  if (modal) modal.style.display = 'none';
}

function handleUserModalBackdropClick(e) {
  if (e.target && e.target.id === 'adminUserModalOverlay') {
    closeAdminUserModal();
  }
}

function openCreateUserModal() {
  const modal = document.getElementById('adminAddUserModalOverlay');
  if (document.getElementById('userAddNameInput')) document.getElementById('userAddNameInput').value = '';
  if (document.getElementById('userAddAvatarInput')) document.getElementById('userAddAvatarInput').value = '🚀';
  if (document.getElementById('userAddEventTasks')) document.getElementById('userAddEventTasks').value = '10';
  if (document.getElementById('userAddTotalTasks')) document.getElementById('userAddTotalTasks').value = '20';
  if (document.getElementById('userAddCoins')) document.getElementById('userAddCoins').value = '1000';
  if (document.getElementById('userAddStars')) document.getElementById('userAddStars').value = '20';
  if (document.getElementById('userAddTickets')) document.getElementById('userAddTickets').value = '50';
  if (modal) modal.style.display = 'flex';
}

function closeCreateUserModal() {
  const modal = document.getElementById('adminAddUserModalOverlay');
  if (modal) modal.style.display = 'none';
}

function handleSaveCreateUser(e) {
  if (e && e.preventDefault) e.preventDefault();
  const name = document.getElementById('userAddNameInput')?.value?.trim() || 'New Player';
  const avatar = document.getElementById('userAddAvatarInput')?.value?.trim() || '🚀';
  const eventTasks = parseInt(document.getElementById('userAddEventTasks')?.value || '0', 10);
  const totalTasks = parseInt(document.getElementById('userAddTotalTasks')?.value || '0', 10);
  const coins = parseInt(document.getElementById('userAddCoins')?.value || '0', 10);
  const stars = parseInt(document.getElementById('userAddStars')?.value || '0', 10);
  const tickets = parseInt(document.getElementById('userAddTickets')?.value || '0', 10);
  const level = document.getElementById('userAddLevelSelect')?.value || 'LVL 1 • NOVICE';
  const role = document.getElementById('userAddRoleSelect')?.value || 'player';

  const newId = 'usr_' + Date.now();
  const newUser = {
    id: newId,
    name,
    avatar,
    username: '@' + name.toLowerCase().replace(/\s+/g, ''),
    email: newId + '@novatasks.io',
    level,
    role,
    coins,
    stars,
    tickets,
    eventTasks,
    totalTasks,
    status: 'active',
    joined: 'Today'
  };

  usersData.push(newUser);
  const cloudSaver = (window.Firebase && window.Firebase.saveUserToCloud) || window.saveUserToCloud;
  if (typeof cloudSaver === 'function') {
    Promise.resolve(cloudSaver({ ...newUser, displayName: newUser.name })).catch(() => {});
  }
  saveUsersAndSync();
  closeCreateUserModal();
  showToast(`🚀 New contender "${name}" added to Leaderboard & Admin!`);
}

async function handleSaveAdminUserForm(e) {
  if (e && e.preventDefault) e.preventDefault();
  const userId = document.getElementById('userEditId')?.value;
  const name = (document.getElementById('userEditNameInput')?.value || '').trim() || 'Player';
  const handle = (document.getElementById('userEditHandleInput')?.value || '').trim();
  const email = (document.getElementById('userEditEmailInput')?.value || '').trim();
  const rawRole = (document.getElementById('userEditRoleSelect')?.value || 'player').toLowerCase();
  const role = rawRole === 'vip' ? 'vip' : 'player';
  const level = document.getElementById('userEditLevelSelect')?.value || 'LVL 1 • NOVICE';
  const coins = Math.max(0, parseInt(document.getElementById('userEditCoins')?.value || '0', 10) || 0);
  const stars = Math.max(0, parseInt(document.getElementById('userEditStars')?.value || '0', 10) || 0);
  const tickets = Math.max(0, parseInt(document.getElementById('userEditTickets')?.value || '0', 10) || 0);
  const diamonds = Math.max(0, parseInt(document.getElementById('userEditDiamonds')?.value || '0', 10) || 0);
  const passLevel = Math.max(0, Math.min(500, parseInt(document.getElementById('userEditPassLevel')?.value || '0', 10) || 0));
  const eventTasks = Math.max(0, parseInt(document.getElementById('userEditEventTasks')?.value || '0', 10) || 0);
  const totalTasks = Math.max(0, parseInt(document.getElementById('userEditTotalTasks')?.value || '0', 10) || 0);
  const avatar = resolveAdminAvatarFile(document.getElementById('userEditAvatarInput')?.value || 'avatar-1.png');
  const status = document.getElementById('userEditStatus')?.value || 'active';

  const user = usersData.find(u => u.id === userId);
  const nameClean = name.toLowerCase();
  const isDefaultName = nameClean === 'player' || nameClean === 'task earner';
  const prevNameClean = user ? String(user.name || '').trim().toLowerCase() : '';

  if (!isDefaultName && nameClean !== prevNameClean) {
    // Unique username check across local user pool and cloud pool
    const duplicateLocal = usersData.some(u => u && String(u.id) !== String(userId) && String(u.name || '').trim().toLowerCase() === nameClean);
    if (duplicateLocal) {
      showToast(`⚠️ Username "${name}" is already taken by another player!`);
      return;
    }
    if (window.Firebase && typeof window.Firebase.isPlayerNameTaken === 'function') {
      try {
        const taken = await window.Firebase.isPlayerNameTaken(name, userId);
        if (taken) {
          showToast(`⚠️ Username "${name}" is already registered in Firebase!`);
          return;
        }
      } catch (err) {}
    }
  }

  if (user) {
    if (_modalDetailsRemovedForId && String(_modalDetailsRemovedForId) === String(userId)) {
      _modalDetailsRemovedForId = null;
      await resetUserLocalAndCloudState(userId, user, { skipCloudWrite: false });
    }
    const wasCurrent = isCurrentSessionUser(user.id, user);
    user.name = name;
    user.displayName = name;
    user.username = handle;
    user.email = email;
    user.role = role;
    user.level = level;
    user.coins = coins;
    user.stars = stars;
    user.tickets = tickets;
    user.diamonds = diamonds;
    user.passLevel = passLevel;
    user.eventTasks = eventTasks;
    user.totalTasks = totalTasks;
    user.avatar = avatar;
    user.status = status;

    // Save directly to Firebase Cloud Firestore
    const cloudSaver = (window.Firebase && window.Firebase.saveUserToCloud) || window.saveUserToCloud;
    if (typeof cloudSaver === 'function') {
      cloudSaver({
        id: user.id,
        uid: user.id,
        displayName: user.name,
        name: user.name,
        avatar: user.avatar,
        username: user.username,
        email: user.email,
        role: user.role,
        level: user.level,
        coins: user.coins,
        stars: user.stars,
        tickets: user.tickets,
        diamonds: user.diamonds,
        passLevel: user.passLevel,
        eventTasks: user.eventTasks,
        totalTasks: user.totalTasks,
        status: user.status
      }).catch(err => {
        console.warn('Firebase sync warning:', err);
      });
    }

    if (wasCurrent) {
      localStorage.setItem('player_username', name);
      localStorage.setItem('player_username_confirmed', 'true');
      localStorage.setItem('player_avatar', avatar);
      localStorage.setItem('task_game_coins', String(coins));
      localStorage.setItem('user_coins', String(coins));
      localStorage.setItem('task_game_stars', String(stars));
      localStorage.setItem('user_stars', String(stars));
      localStorage.setItem('task_game_tickets', String(tickets));
      localStorage.setItem('user_tickets', String(tickets));
      localStorage.setItem('task_user_tickets', String(tickets));
      localStorage.setItem('task_user_diamonds', String(diamonds));
      localStorage.setItem('user_diamonds', String(diamonds));
      localStorage.setItem('task_pass_level', String(passLevel));
      localStorage.setItem('task_pass_total_completed', String(passLevel));
      localStorage.setItem('task_game_event_tasks', String(eventTasks));
      localStorage.setItem('task_game_event_tasks_count', String(eventTasks));
      localStorage.setItem('task_game_total_tasks', String(totalTasks));
      localStorage.setItem('task_game_total_tasks_completed', String(totalTasks));
      localStorage.setItem('completed_tasks_count', String(totalTasks));
      if (typeof window.updateAllDomBalances === 'function') {
        window.updateAllDomBalances(coins, stars, tickets, diamonds);
      }
      updateAdminLiveDisplays();
      if (typeof updateProfileDisplays === 'function') updateProfileDisplays();
      try {
        if (syncChannel) {
          syncChannel.postMessage({ type: 'PROFILE_UPDATED', name, avatar, timestamp: Date.now() });
          syncChannel.postMessage({ type: 'BALANCES_UPDATED', coins, stars, tickets, diamonds, timestamp: Date.now() });
        }
      } catch (e) {}
    }

    saveUsersAndSync();
    closeAdminUserModal();
    showToast(`Player "${user.name}" updated & synced with Firebase! ✓`, 3500);
  }
}

function clearCurrentPlayerSessionKeys({ deleteIdentity = false } = {}) {
  const cloudResetLocal = (window.Firebase && window.Firebase.resetLocalPlayerSessionKeys) || window.resetLocalPlayerSessionKeys;
  if (typeof cloudResetLocal === 'function') {
    try { cloudResetLocal(); } catch (e) {}
  }

  const zeroKeys = [
    'task_game_coins', 'user_coins', 'task_game_coins_alt',
    'task_game_stars', 'user_stars',
    'task_game_tickets', 'user_tickets', 'task_user_tickets',
    'task_user_diamonds', 'user_diamonds',
    'wallet_ultra_task_credits', 'wallet_ultra_total_completed',
    'task_pass_level', 'task_pass_total_completed', 'task_pass_current_tasks',
    'task_game_event_tasks', 'task_game_event_tasks_count',
    'task_game_total_tasks', 'task_game_total_tasks_completed', 'completed_tasks_count',
    'ads_watched_count', 'task_game_ads_watched_count',
    'task_win_streak', 'user_streak_days', 'task_daily_streak_count',
    'task_pass_claim_all_season_id', 'task_pass_claim_all_at'
  ];
  zeroKeys.forEach(k => localStorage.setItem(k, '0'));
  localStorage.setItem('task_vip_pass_active', 'false');
  localStorage.setItem('task_pass_claim_all_used', 'false');
  localStorage.setItem('task_event_gift_credits', '0');
  localStorage.setItem('season_event_gifts_claimed', '{}');
  localStorage.setItem('season_mega_gift_claimed', '{}');
  localStorage.setItem('wallet_one_time_offer_claimed', 'false');
  localStorage.setItem('task_daily_streak_last_date', '');
  localStorage.setItem('task_daily_streak_penalty_date', '');
  localStorage.setItem('wallet_claimed_offers', '{}');
  localStorage.setItem('task_completed_tasks', '{}');
  localStorage.setItem('task_game_completed_tasks', '{}');
  localStorage.setItem('task_unlocked_tasks', '{}');
  localStorage.setItem('tap_empire_opened_tasks', '{}');
  localStorage.setItem('tap_empire_common_completed_ids', '{}');
  localStorage.setItem('tap_empire_story_completed_ids', '[]');
  localStorage.setItem('tap_empire_video_completed_ids', '[]');
  localStorage.setItem('tap_empire_silver_bundles_awarded', '0');
  localStorage.setItem('task_user_bronze_coins', '0');
  localStorage.setItem('user_bronze_coins', '0');
  localStorage.setItem('task_user_silver_coins', '0');
  localStorage.setItem('user_silver_coins', '0');
  localStorage.setItem('sky_vibe_pass_state', '{}');
  localStorage.setItem('tap_empire_star_unlocked_costs', '{}');
  localStorage.setItem('tap_empire_pro_group_state', '{}');
  localStorage.setItem('season_battle_pass_claimed', '{}');
  localStorage.setItem('tap_empire_pass_history', '{}');
  localStorage.setItem('task_pass_claim_all_summary', '{}');
  localStorage.setItem('task_game_claims', '{}');
  localStorage.setItem('task_game_withdrawals', '[]');
  [
    'tap_empire_vip_plan', 'wallet_ultra_claimed_milestones',
    'wallet_time_offer_end', 'wallet_time_offer_hrs',
    'shop_last_free_coins_at', 'shop_last_free_tickets_at',
    'premium_vip_activated_at', 'season_pass_start_date'
  ].forEach(k => localStorage.removeItem(k));

  for (let i = localStorage.length - 1; i >= 0; i--) {
    const k = localStorage.key(i);
    if (k && k.startsWith('season_') && k.endsWith('_pass_activated')) {
      localStorage.removeItem(k);
    }
  }

  if (deleteIdentity) {
    [
      'player_uid', 'player_email', 'player_username', 'player_username_confirmed',
      'player_avatar', 'player_contact_info', 'player_whatsapp', 'tap_empire_daily_progression'
    ].forEach(k => localStorage.removeItem(k));
    localStorage.setItem('player_logged_in', 'false');
  }

  if (typeof window.updateAllDomBalances === 'function') {
    window.updateAllDomBalances(0, 0, 0, 0);
  }
  updateAdminLiveDisplays();
  if (typeof updateProfileDisplays === 'function') updateProfileDisplays();
}


async function resetUserLocalAndCloudState(userId, user, options = {}) {
  const wasCurrent = isCurrentSessionUser(userId, user);
  applyZeroStatsToUserRecord(user);

  if (wasCurrent) {
    clearCurrentPlayerSessionKeys({ deleteIdentity: false });
  }

  if (!options.skipCloudWrite) {
    const resetFn = (window.Firebase && window.Firebase.resetUserAccountInCloud) || window.resetUserAccountInCloud;
    if (typeof resetFn === 'function') {
      try {
        await resetFn(userId, user);
      } catch (err) {
        console.warn('[Admin] Cloud reset error:', err);
      }
    }
  }
}

async function purgeDeletedUserLocalState(userId, deletedCopy) {
  const wasCurrent = isCurrentSessionUser(userId, deletedCopy);
  const cloudDeleter = (window.Firebase && window.Firebase.deleteUserFromCloud) || window.deleteUserFromCloud;
  if (typeof cloudDeleter === 'function') {
    try {
      await cloudDeleter(userId, deletedCopy);
    } catch (err) {
      console.warn('[Admin] Cloud delete error:', err);
    }
  }

  if (wasCurrent) {
    clearCurrentPlayerSessionKeys({ deleteIdentity: true });
  }
}

async function handleResetUserFromModal() {
  const userId = document.getElementById('userEditId')?.value;
  if (!userId) return;
  const user = usersData.find(u => u.id === userId);
  const userName = user ? (user.name || user.username || userId) : userId;

  const msg = `⚠️ RESET ALL USER DATA FOR: "${userName}" (${userId})?\n\nThis will permanently reset:\n• Coins, Stars, Tickets, Diamonds: 0\n• Pass Level, VIP Pass, Streaks & Claims: 0\n• Tasks & Event missions: 0\n\nThis cannot be undone. Proceed?`;
  if (!confirm(msg)) return;

  await resetUserLocalAndCloudState(userId, user);
  saveUsersAndSync();
  closeAdminUserModal();
  renderAdminUsersList();
  showToast(`🔄 All data for player "${userName}" has been reset to zero! ✓`, 3500);
}

async function handleDeleteUserFromModal() {
  const userId = document.getElementById('userEditId')?.value;
  if (!userId) return;
  const user = usersData.find(u => u.id === userId);
  const userName = user ? (user.name || user.username || userId) : userId;

  const msg = `🗑️ PERMANENTLY DELETE PLAYER: "${userName}" (${userId})?\n\nThis removes the player record and all data across Firebase collections.\nNext open starts fresh.`;
  if (!confirm(msg)) return;

  const deletedCopy = user ? { ...user } : { id: userId, name: userName };
  usersData = usersData.filter(u => u.id !== userId);
  await purgeDeletedUserLocalState(userId, deletedCopy);

  saveUsersAndSync();
  closeAdminUserModal();
  renderAdminUsersList();
  showToast(`🗑️ Player "${userName}" and all Firebase data deleted.`, 3500);
}

function quickAddUserCoins(userId, delta) {
  const user = usersData.find(u => u.id === userId);
  if (!user) return;
  user.coins = Math.max(0, (user.coins || 0) + delta);

  const currentName = localStorage.getItem('player_username') || 'NovaEarner';
  if (user.id === 'usr_1' || user.name === currentName) {
    localStorage.setItem('task_game_coins', user.coins.toString());
    localStorage.setItem('user_coins', user.coins.toString());
    localStorage.setItem('task_game_coins_alt', user.coins.toString());
    updateAdminLiveDisplays();
    try {
      const bc = new BroadcastChannel('balance_sync_channel');
      bc.postMessage({ type: 'BALANCE_UPDATED', coins: user.coins });
      bc.close();
    } catch(e) {}
    if (syncChannel) {
      try {
        syncChannel.postMessage({ type: 'BALANCES_UPDATED', timestamp: Date.now() });
      } catch(e) {}
    }
    window.dispatchEvent(new Event('balance:changed'));
  }

  saveUsersAndSync();
  showToast(`${delta > 0 ? '+' : ''}${delta} coins given to ${user.name}`);
}

function quickAwardAllPlayers(amount) {
  usersData.forEach(u => {
    u.coins = (u.coins || 0) + amount;
  });
  let myCoins = parseInt(localStorage.getItem('task_game_coins') || '0', 10);
  myCoins += amount;
  localStorage.setItem('task_game_coins', myCoins.toString());
  localStorage.setItem('user_coins', myCoins.toString());
  localStorage.setItem('task_game_coins_alt', myCoins.toString());
  try {
    const bc = new BroadcastChannel('balance_sync_channel');
    bc.postMessage({ type: 'BALANCE_UPDATED', coins: myCoins });
    bc.close();
  } catch(e) {}
  if (syncChannel) {
    try {
      syncChannel.postMessage({ type: 'BALANCES_UPDATED', timestamp: Date.now() });
    } catch(e) {}
  }
  window.dispatchEvent(new Event('balance:changed'));
  updateAdminLiveDisplays();

  saveUsersAndSync();
  showToast(`🎁 Granted +${amount.toLocaleString()} Coins to all players!`);
}


function getProfileRankStars(rank) {
  if (rank === 1) return 10000;
  if (rank === 2) return 5000;
  if (rank >= 3 && rank <= 5) return 1000;
  if (rank >= 6 && rank <= 10) return 500;
  if (rank >= 11 && rank <= 20) return 100;
  return 0;
}

function getStoredProfileSessions() {
  try {
    const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch(e) {
    return [];
  }
}

function renderProfileSessionHistory(filterId = 'all') {
  const container = document.getElementById('profileSessionHistoryContainer');
  if (!container) return;

  const sessions = getStoredProfileSessions();

  // Populate filter dropdown
  const filterSelect = document.getElementById('profileSessionFilterSelect');
  if (filterSelect) {
    const cur = filterSelect.value || 'all';
    filterSelect.innerHTML = '<option value="all">All Sessions (' + sessions.length + ')</option>' +
      sessions.map(s => `<option value="${escapeHtml(s.id)}" ${cur === s.id ? 'selected' : ''}>${escapeHtml(s.name || ('Session ' + s.sessionNumber))}</option>`).join('');
  }

  let list = [...sessions];
  if (filterId !== 'all') {
    list = list.filter(s => s.id === filterId);
  }

  if (list.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 1.25rem 0.5rem; background: rgba(6, 14, 36, 0.6); border: 1px dashed rgba(56, 189, 248, 0.25); border-radius: 10px; color: #94a3b8; font-size: 0.75rem;">
        No historical sessions archived yet. Click "Archive Current Session" above to store session rankings.
      </div>`;
    return;
  }

  container.innerHTML = list.map(session => {
    const standings = session.standings || [];
    const topWinner = session.topWinner || standings[0];
    const sDate = session.startTime ? new Date(session.startTime).toLocaleDateString() : 'N/A';
    const eDate = session.endTime ? new Date(session.endTime).toLocaleDateString() : 'N/A';

    return `
      <div style="background: rgba(6, 14, 36, 0.85); border: 1px solid rgba(56, 189, 248, 0.25); border-radius: 10px; margin-bottom: 0.75rem; padding: 0.75rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
          <div style="font-size: 0.82rem; font-weight: 800; color: #ffffff;">${escapeHtml(session.name || ('Session ' + session.sessionNumber))}</div>
          <span style="font-size: 0.65rem; padding: 2px 6px; border-radius: 8px; background: rgba(52, 211, 153, 0.15); color: #34d399; font-weight: 800;">Archived</span>
        </div>
        <div style="font-size: 0.7rem; color: #94a3b8; margin-bottom: 0.5rem;">
          ${sDate} - ${eDate} • ${session.totalContenders || standings.length} Contenders • ${Number(session.totalTasksCompleted || 0).toLocaleString()} Tasks
        </div>
        ${topWinner ? `
        <div style="background: rgba(250, 204, 21, 0.1); border-radius: 6px; padding: 4px 8px; font-size: 0.72rem; color: #fef08a; font-weight: 800; margin-bottom: 0.5rem; display: flex; justify-content: space-between;">
          <span>🥇 Winner: ${escapeHtml(topWinner.name)} (${topWinner.eventTasks || 0} Tasks)</span>
          <span style="color: #facc15;">+${Number(topWinner.starReward || 10000).toLocaleString()} ⭐</span>
        </div>` : ''}
        <div style="max-height: 140px; overflow-y: auto;">
          ${standings.map(st => `
            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.72rem; padding: 3px 0; border-bottom: 1px solid rgba(255,255,255,0.05);">
              <span style="color: #ffffff;"><b style="color: #38bdf8;">#${st.rank}</b> ${escapeHtml(st.name)}</span>
              <span style="color: #facc15; font-weight: 700;">${st.eventTasks || 0} Tasks (+ ${Number(st.starReward || 0).toLocaleString()} ⭐)</span>
            </div>
          `).join('')}
        </div>
      </div>`;
  }).join('');
}

function filterProfileSessionHistory(sessionId) {
  renderProfileSessionHistory(sessionId);
}

function adminArchiveProfileSession() {
  const evt = getLeaderboardEventState();
  const qualified = usersData
    .filter(u => Number(u.totalTasks || 0) >= 100)
    .sort((a, b) => (Number(b.eventTasks || 0)) - (Number(a.eventTasks || 0)));

  const sessionNum = evt.seasonNumber || 1;
  const sessionName = evt.name || `Season ${sessionNum}: 3-Month Championship`;

  if (!confirm(`Conclude & Archive "${sessionName}"?\n\n• Captures all ${qualified.length} qualified contenders and saves full rankings to the session-wise store.\n• Event tasks counter will reset to 0 for Season ${sessionNum + 1}.\n• Ready to proceed?`)) {
    return;
  }

  const now = Date.now();
  const standings = qualified.map((u, idx) => {
    const rank = idx + 1;
    const starReward = getProfileRankStars(rank);
    return {
      rank,
      id: u.id || `usr_${idx}`,
      name: u.name || 'Anonymous',
      avatar: u.avatar || '⚡',
      eventTasks: Number(u.eventTasks || 0),
      totalTasks: Number(u.totalTasks || 0),
      starReward
    };
  });

  const totalTasks = standings.reduce((sum, s) => sum + s.eventTasks, 0);
  const totalStars = standings.reduce((sum, s) => sum + s.starReward, 0);

  const archivedSession = {
    id: `session_${sessionNum}_${now}`,
    sessionNumber: sessionNum,
    name: sessionName,
    startTime: evt.startTime || (now - (90 * 24 * 60 * 60 * 1000)),
    endTime: now,
    archivedAt: now,
    status: 'concluded',
    totalContenders: standings.length,
    totalTasksCompleted: totalTasks,
    totalStarsAwarded: totalStars,
    topWinner: standings[0] || null,
    standings
  };

  const sessions = getStoredProfileSessions();
  sessions.unshift(archivedSession);

  try {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
    if (window.Firebase && typeof window.Firebase.saveLeaderboardSessionsToCloud === 'function') {
      window.Firebase.saveLeaderboardSessionsToCloud(sessions);
    }
    const bc = new BroadcastChannel('nova_task_sync');
    bc.postMessage({ type: 'SESSIONS_UPDATED', timestamp: now });
    bc.close();
  } catch(e) {}

  // Reset users' eventTasks
  usersData.forEach(u => { u.eventTasks = 0; });
  saveUsersAndSync();

  // Advance season
  const THREE_MONTHS_HOURS = 2160;
  const THREE_MONTHS_DAYS = 90;
  const THREE_MONTHS_MS = THREE_MONTHS_HOURS * 60 * 60 * 1000;
  const nextSeasonNum = sessionNum + 1;
  const nextEvt = {
    id: `global_season_${nextSeasonNum}`,
    seasonNumber: nextSeasonNum,
    name: `Season ${nextSeasonNum}: 3-Month Championship`,
    startTime: now,
    endTime: now + THREE_MONTHS_MS,
    durationHours: THREE_MONTHS_HOURS,
    durationDays: THREE_MONTHS_DAYS,
    status: 'active',
    isGlobal: true,
    isManualOverride: true
  };
  localStorage.setItem(UNIFIED_EVENT_KEY, JSON.stringify(nextEvt));
  localStorage.removeItem('task_leaderboard_event_v1');
  localStorage.setItem(SYNC_FLAG_KEY, now.toString());

  try {
    if (window.Firebase && typeof window.Firebase.saveGlobalLeaderboardEventToCloud === 'function') {
      window.Firebase.saveGlobalLeaderboardEventToCloud(nextEvt);
    }
    const bc = new BroadcastChannel('nova_task_sync');
    bc.postMessage({ type: 'EVENT_RESTART', event: nextEvt, timestamp: now });
    bc.close();
  } catch(e) {}

  renderAdminEventSection();
  showToast(`🏆 ${sessionName} archived! Season ${nextSeasonNum} is now live.`);
}

window.adminArchiveProfileSession = adminArchiveProfileSession;
window.filterProfileSessionHistory = filterProfileSessionHistory;
window.renderProfileSessionHistory = renderProfileSessionHistory;


async function directResetUser(userId) {
  const user = usersData.find(u => u.id === userId);
  if (!user) return;

  const userName = user.name || user.username || userId;
  const msg = `⚠️ RESET ALL USER DATA FOR: "${userName}" (${userId})?\n\nThis will permanently reset:\n• Coins, Stars, Tickets, Diamonds: 0\n• Pass Level, VIP Pass, Streaks & Claims: 0\n• Tasks & Event missions: 0\n\nThis cannot be undone. Proceed?`;
  if (!confirm(msg)) return;

  await resetUserLocalAndCloudState(userId, user);
  saveUsersAndSync();
  renderAdminUsersList();
  showToast(`🔄 All data for player "${userName}" has been reset to zero! ✓`, 3500);
}

async function directDeleteUser(userId) {
  const user = usersData.find(u => u.id === userId);
  if (!user) return;

  const userName = user.name || user.username || userId;
  if (!confirm(`Are you sure you want to permanently delete player "${userName}"?\n\nThis will remove the player record and all data from Firebase.`)) {
    return;
  }

  const deletedCopy = { ...user };
  usersData = usersData.filter(u => u.id !== userId);
  await purgeDeletedUserLocalState(userId, deletedCopy);

  saveUsersAndSync();
  renderAdminUsersList();
  showToast(`🗑️ Player "${userName}" deleted successfully.`);
}

async function resetAllAdminUsersData() {
  const { filtered, isUnfilteredAll } = getFilteredAdminUsersList();
  if (!filtered.length) {
    showToast('No players available for data removal.');
    return false;
  }

  const scopeDesc = isUnfilteredAll ? 'ALL PLAYERS' : `${filtered.length.toLocaleString()} FILTERED PLAYERS`;
  const msg = `🧹 REMOVE ALL GAME DATA FOR ${scopeDesc} (${filtered.length.toLocaleString()})?\n\nThis will permanently reset to zero:\n• Coins, Stars, Tickets, Diamonds\n• Pass Level, VIP Pass, Claim All, Streaks & Tasks\n• Withdrawals & player progress in Firebase\n\nAccounts remain in list. Proceed?`;
  if (!confirm(msg)) return false;

  const targets = filtered.slice();
  const includesSelf = targets.some(u => isCurrentSessionUser(u.id, u));
  targets.forEach(u => applyZeroStatsToUserRecord(u));

  if (includesSelf) {
    clearCurrentPlayerSessionKeys({ deleteIdentity: false });
  }

  const bulkResetFn = (window.Firebase && window.Firebase.resetAllUsersInCloud) || window.resetAllUsersInCloud;
  if (typeof bulkResetFn === 'function') {
    try {
      await bulkResetFn(targets);
    } catch (err) {
      console.warn('[Admin] Bulk cloud reset error:', err);
    }
  } else {
    const singleResetFn = (window.Firebase && window.Firebase.resetUserAccountInCloud) || window.resetUserAccountInCloud;
    if (typeof singleResetFn === 'function') {
      for (let i = 0; i < targets.length; i += 10) {
        await Promise.all(targets.slice(i, i + 10).map(u => Promise.resolve(singleResetFn(u.id, u)).catch(() => {})));
      }
    }
  }

  saveUsersAndSync();
  renderAdminUsersList();
  if (typeof logAdminAction === 'function') {
    logAdminAction(`Removed all game data (reset to 0) for ${targets.length} player(s).`);
  }
  showToast(`🧹 Removed all data for ${targets.length.toLocaleString()} player(s)! ✓`, 3500);
  return true;
}

async function deleteAllAdminUsers(options = {}) {
  const { filtered, isUnfilteredAll } = getFilteredAdminUsersList();
  const forceCloudWipe = !!(options && options.forceCloudWipe);
  if (!filtered.length && !forceCloudWipe) {
    showToast('No players available to delete.');
    return false;
  }

  const count = filtered.length;
  const scopeDesc = isUnfilteredAll ? `ALL ${count.toLocaleString()} PLAYERS` : `${count.toLocaleString()} FILTERED PLAYERS`;
  const msg = `🗑️ PERMANENTLY DELETE ${scopeDesc}?\n\nThis removes their player accounts, balances, tasks, withdrawals, and referral records from Firebase & Admin.\n\nThis cannot be undone. Proceed?`;
  if (!confirm(msg)) return false;

  const targets = filtered.map(u => ({ ...u }));
  const targetIds = new Set(targets.map(u => String(u.id)));
  const includesSelf = isUnfilteredAll || targets.some(u => isCurrentSessionUser(u.id, u));

  _adminUsersDeleteAllBlockUntil = Date.now() + 8000;
  usersData = isUnfilteredAll ? [] : usersData.filter(u => u && !targetIds.has(String(u.id)));
  adminUsersCurrentPage = 1;

  if (includesSelf) {
    clearCurrentPlayerSessionKeys({ deleteIdentity: true });
  }

  const bulkDelFn = (window.Firebase && window.Firebase.deleteAllUsersFromCloud) || window.deleteAllUsersFromCloud;
  if (typeof bulkDelFn === 'function') {
    try {
      await bulkDelFn(targets, { fullWipe: isUnfilteredAll });
    } catch (err) {
      console.warn('[Admin] Bulk cloud delete error:', err);
    }
  } else {
    const singleDelFn = (window.Firebase && window.Firebase.deleteUserFromCloud) || window.deleteUserFromCloud;
    if (typeof singleDelFn === 'function') {
      for (let i = 0; i < targets.length; i += 10) {
        await Promise.all(targets.slice(i, i + 10).map(u => Promise.resolve(singleDelFn(u.id, u)).catch(() => {})));
      }
    }
  }

  saveUsersAndSync();
  renderAdminUsersList();
  if (typeof logAdminAction === 'function') {
    logAdminAction(`Deleted ${count} player account(s) from Admin & Firebase (${isUnfilteredAll ? 'ALL' : 'FILTERED'}).`);
  }
  showToast(`🗑️ Deleted ${count.toLocaleString()} player account(s) & all Firebase data.`, 3500);
  return true;
}

window.directResetUser = directResetUser;
window.directDeleteUser = directDeleteUser;
window.resetAllAdminUsersData = resetAllAdminUsersData;
window.deleteAllAdminUsers = deleteAllAdminUsers;
if (typeof startAdminEventTimer === 'function') {
  startAdminEventTimer();
}

window.setEditUserAvatar = setEditUserAvatar;
window.openCreateUserModal = openCreateUserModal;
window.closeCreateUserModal = closeCreateUserModal;
window.handleSaveCreateUser = handleSaveCreateUser;
window.openEditUserModal = openEditUserModal;
window.closeAdminUserModal = closeAdminUserModal;
window.handleUserModalBackdropClick = handleUserModalBackdropClick;
window.handleSaveAdminUserForm = handleSaveAdminUserForm;
window.handleResetUserFromModal = handleResetUserFromModal;
window.handleDeleteUserFromModal = handleDeleteUserFromModal;
window.toggleUserActiveStatus = toggleUserActiveStatus;
window.quickAddUserCoins = quickAddUserCoins;
window.quickAwardAllPlayers = quickAwardAllPlayers;
window.handleAdminUserSearch = handleAdminUserSearch;


document.addEventListener('DOMContentLoaded', () => {
  if (typeof renderAdminUsersList === 'function') renderAdminUsersList();
});
