// Users Page Script (Compact Name + Edit Toggle -> INR, Verification, Coin, Star, Status, Save, Delete)
let editingUserId = null;

function toggleEditUser(uid) {
  editingUserId = (String(editingUserId || '') === String(uid)) ? null : String(uid);
  renderUsers();
}

function renderUsers() {
  const users = window.AdminApp.users || [];
  const totalEl = document.getElementById('usersTotalLabel');
  if (totalEl) totalEl.textContent = String(users.length);
  const box = document.getElementById('usersList');
  if (!box) return;
  const activeEl = document.activeElement;
  if (activeEl && activeEl.closest && activeEl.closest('#usersList') && activeEl.tagName !== 'BUTTON') return;

  const q = (document.getElementById('userSearch')?.value || '').trim().toLowerCase();
  const filtered = q
    ? users.filter(u => String(u.displayName || u.name || '').toLowerCase().includes(q) || String(u.id || '').toLowerCase().includes(q))
    : users;

  if (filtered.length === 0) {
    box.innerHTML = '<div class="task-row" style="text-align:center;color:#94a3b8;font-size:0.84rem;">No users found.</div>';
    return;
  }

  box.innerHTML = filtered.map(u => {
    const st = getUserStats(u);
    const name = u.displayName || u.name || 'Player';
    const status = u.status === 'suspended' ? 'suspended' : 'active';
    const isEditing = String(editingUserId || '') === String(u.id);
    return `
      <div class="task-row" data-uid="${esc(u.id)}">
        <div class="task-head" style="margin-bottom:${isEditing ? '0.65rem' : '0'};">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <img src="${getAvatarPath(u.avatar)}" alt="" class="user-avatar-sm" />
            <strong>${esc(name)}</strong>
            <span class="pill ${status === 'active' ? 'on' : ''}">${status}</span>
          </div>
          <button type="button" class="btn-sm" onclick="toggleEditUser('${esc(u.id)}')">${isEditing ? '✖️ Close' : '✏️ Edit'}</button>
        </div>
        ${isEditing ? `
          <div class="grid" style="margin-bottom:0;">
            <div><label>Name</label><input data-u="name" value="${esc(name)}"></div>
            <div><label style="color:#34d399;">INR Count (₹)</label><input type="number" min="0" data-u="rs" value="${st.rs}" style="color:#34d399;"></div>
            <div><label style="color:#7dd3fc;">Links Opened</label><input type="number" min="0" data-u="opened" value="${st.opened}" style="color:#7dd3fc;"></div>
            <div><label style="color:#fde047;">Links Verification</label><input type="number" min="0" data-u="verified" value="${st.verified}" style="color:#fde047;"></div>
            <div><label style="color:#fbbf24;">Coin</label><input type="number" min="0" data-u="coins" value="${st.coins}" style="color:#fbbf24;"></div>
            <div><label style="color:#c084fc;">Star</label><input type="number" min="0" data-u="stars" value="${st.stars}" style="color:#c084fc;"></div>
            <div><label>Status</label>
              <select data-u="status">
                <option value="active" ${status === 'active' ? 'selected' : ''}>Active</option>
                <option value="suspended" ${status === 'suspended' ? 'selected' : ''}>Suspended</option>
              </select>
            </div>
          </div>
          <div class="task-actions">
            <button type="button" class="btn-sm ok" onclick="saveInlineUser('${esc(u.id)}')">💾 Save</button>
            <button type="button" class="btn-sm del" onclick="deleteInlineUser('${esc(u.id)}')">🗑️ Delete</button>
          </div>
        ` : ''}
      </div>`;
  }).join('');
}

async function saveInlineUser(uid) {
  const row = document.querySelector(`[data-uid="${uid}"]`);
  const u = window.AdminApp.users.find(x => String(x.id) === String(uid));
  if (!row || !u) return;
  const g = f => row.querySelector(`[data-u="${f}"]`);
  u.name = g('name').value.trim() || u.name || 'Player';
  u.displayName = u.name;
  u.rs = Math.max(0, parseInt(g('rs').value || '0', 10) || 0);
  u.inr = u.rs;
  u.linksOpened = Math.max(0, parseInt(g('opened').value || '0', 10) || 0);
  u.openedLinks = u.linksOpened;
  u.linksVerified = Math.max(0, parseInt(g('verified').value || '0', 10) || 0);
  u.verifiedLinks = u.linksVerified;
  u.tasksCompleted = u.linksVerified;
  u.totalTasks = u.linksVerified;
  u.coins = Math.max(0, parseInt(g('coins').value || '0', 10) || 0);
  u.stars = Math.max(0, parseInt(g('stars').value || '0', 10) || 0);
  u.status = g('status').value === 'suspended' ? 'suspended' : 'active';
  u.updatedAt = Date.now();

  if (window.Firebase && typeof window.Firebase.saveUserToCloud === 'function') {
    await window.Firebase.saveUserToCloud(u);
  }
  editingUserId = null;
  updateNavBadges();
  renderUsers();
  toast(`💾 "${u.name}" saved to Firebase!`);
}

async function deleteInlineUser(uid) {
  if (!confirm('Delete this user?')) return;
  window.AdminApp.users = window.AdminApp.users.filter(x => String(x.id) !== String(uid));
  if (String(editingUserId || '') === String(uid)) editingUserId = null;
  if (window.Firebase && typeof window.Firebase.deleteUserFromCloud === 'function') {
    await window.Firebase.deleteUserFromCloud(uid);
  }
  updateNavBadges();
  renderUsers();
  toast('🗑️ User deleted');
}

async function deleteAllUsers() {
  if (!window.AdminApp.users.length) return toast('No users to delete.');
  if (!confirm(`Delete ALL ${window.AdminApp.users.length} users from Firebase?`)) return;
  window.AdminApp.users = [];
  editingUserId = null;
  localStorage.setItem('task_game_users', '[]');
  if (window.Firebase && typeof window.Firebase.deleteAllUsersFromCloud === 'function') {
    await window.Firebase.deleteAllUsersFromCloud();
  }
  updateNavBadges();
  renderUsers();
  toast('🗑️ All users deleted');
}

window.onAdminDataUpdated = renderUsers;
document.addEventListener('DOMContentLoaded', renderUsers);
