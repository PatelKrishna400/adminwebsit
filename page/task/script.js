// Task Page Script (Simple Upload & Inline Edit)
function getRewardType(t) {
  if (t.rewardType === 'stars' || (Number(t.rewardStars || 0) > 0 && Number(t.rewardCoins || 0) === 0)) return 'stars';
  return 'coins';
}

function getReward(t) {
  return getRewardType(t) === 'stars'
    ? (Number(t.rewardStars ?? t.reward ?? 0) || 0)
    : (Number(t.rewardCoins ?? t.reward ?? t.coins ?? t.rewardTickets ?? 50) || 0);
}

function setReward(t, val, rewardType) {
  const rt = rewardType === 'stars' ? 'stars' : 'coins';
  t.rewardType = rt;
  if (rt === 'stars') {
    t.category = 'premium';
    t.rewardStars = val;
    t.rewardCoins = 0; t.coins = 0; t.rewardTickets = 0; t.reward = val;
  } else {
    t.category = 'simple';
    t.rewardCoins = val; t.coins = val; t.reward = val;
    t.rewardStars = 0; t.rewardTickets = 0;
  }
}

function getTaskCostType(t) {
  const cur = String(t.unlockCurrency || '').toLowerCase();
  if (cur === 'tickets' || cur === 'ticket') return 'tickets';
  if (cur === 'stars' || cur === 'star') return 'stars';
  if (cur === 'coins' || cur === 'coin') return 'coins';
  if (Number(t.ticketCost || 0) > 0) return 'tickets';
  if (Number(t.starCost || 0) > 0) return 'stars';
  return 'tickets';
}

function getTaskCost(t) {
  return Math.max(0, Number(t.unlockCost ?? t.cost ?? t.ticketCost ?? t.coinCost ?? t.starCost ?? 0) || 0);
}

function setTaskCost(t, costVal, costType) {
  const c = Math.max(0, Number(costVal || 0) || 0);
  const ct = ['tickets', 'coins', 'stars'].includes(costType) ? costType : 'tickets';
  t.cost = c;
  t.unlockCost = c;
  t.unlockCurrency = ct;
  t.ticketCost = ct === 'tickets' ? c : 0;
  t.coinCost = ct === 'coins' ? c : 0;
  t.starCost = ct === 'stars' ? c : 0;
}

async function syncTasks() {
  localStorage.setItem('task_game_tasks', JSON.stringify(window.AdminApp.tasks));
  updateNavBadges();
  renderTasks();
  if (window.Firebase && typeof window.Firebase.saveTasksToCloud === 'function') {
    await window.Firebase.saveTasksToCloud(window.AdminApp.tasks, Date.now());
  }
}

async function saveNewTask(e) {
  if (e) e.preventDefault();
  const title = document.getElementById('fTitle').value.trim() || 'Webtask';
  const popupCode = cleanCode(document.getElementById('fPopupCode').value);
  const verifyCode = cleanCode(document.getElementById('fVerifyCode').value);
  const costType = document.getElementById('fCostType').value || 'tickets';
  const cost = Math.max(0, parseInt(document.getElementById('fCost').value || '0', 10) || 0);
  const rewardType = document.getElementById('fRewardType').value === 'stars' ? 'stars' : 'coins';
  const reward = Math.max(0, parseInt(document.getElementById('fReward').value || '0', 10) || 0);
  const adminRs = Math.max(0, parseInt(document.getElementById('fAdminRs').value || '0', 10) || 0);
  const placement = document.getElementById('fPlace').value === 'vip' ? 'vip' : 'home';
  const now = Date.now();

  const t = {
    id: `task_${rewardType}_${now}`,
    title, adminRs,
    placement, isVip: placement === 'vip', showOnHome: placement === 'home', showInVip: placement === 'vip',
    openInPopup: true, popupLinkMode: 'popup',
    popupCode, popupSecretCode: popupCode,
    verificationCode: verifyCode, code: verifyCode, secretCode: verifyCode,
    active: true, createdAt: now, updatedAt: now
  };
  setTaskCost(t, cost, costType);
  setReward(t, reward, rewardType);
  window.AdminApp.tasks.unshift(t);
  await syncTasks();
  genCode('fPopupCode');
  genCode('fVerifyCode');
  toast(`✅ "${title}" saved!`);
}

async function saveInlineTask(id) {
  const row = document.querySelector(`[data-tid="${id}"]`);
  const t = window.AdminApp.tasks.find(x => String(x.id) === String(id));
  if (!row || !t) return;
  const g = f => row.querySelector(`[data-f="${f}"]`);
  t.title = g('title').value.trim() || t.title || 'Webtask';
  t.popupCode = cleanCode(g('popup').value); t.popupSecretCode = t.popupCode;
  t.verificationCode = cleanCode(g('verify').value); t.code = t.verificationCode; t.secretCode = t.verificationCode;
  t.placement = g('place').value === 'vip' ? 'vip' : 'home';
  t.isVip = t.placement === 'vip'; t.showOnHome = t.placement === 'home'; t.showInVip = t.placement === 'vip';
  t.updatedAt = Date.now();
  setTaskCost(t, Math.max(0, parseInt(g('cost').value || '0', 10) || 0), g('costType').value);
  t.adminRs = Math.max(0, parseInt(g('adminRs').value || '0', 10) || 0);
  setReward(t, Math.max(0, parseInt(g('reward').value || '0', 10) || 0), g('rewardType').value === 'stars' ? 'stars' : 'coins');
  await syncTasks();
  toast(`💾 "${t.title}" updated!`);
}

async function toggleTask(id) {
  const t = window.AdminApp.tasks.find(x => String(x.id) === String(id));
  if (!t) return;
  t.active = t.active === false;
  t.updatedAt = Date.now();
  await syncTasks();
}

async function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  window.AdminApp.tasks = window.AdminApp.tasks.filter(x => String(x.id) !== String(id));
  await syncTasks();
  toast('🗑️ Deleted');
}

function renderTasks() {
  const box = document.getElementById('tasksList');
  if (!box) return;
  const activeEl = document.activeElement;
  if (activeEl && activeEl.closest && activeEl.closest('#tasksList') && activeEl.tagName !== 'BUTTON') return;

  const list = window.AdminApp.tasks || [];
  if (list.length === 0) {
    box.innerHTML = '<div class="task-row" style="text-align:center;color:#94a3b8;font-size:0.84rem;">No tasks yet.</div>';
    return;
  }

  box.innerHTML = list.map(t => {
    const place = (t.isVip || t.placement === 'vip' || t.showInVip) ? 'vip' : 'home';
    const on = t.active !== false;
    const costType = getTaskCostType(t);
    const cost = getTaskCost(t);
    const costIcon = costType === 'tickets' ? '🎟️' : (costType === 'stars' ? '⭐' : '🪙');
    const adminRs = Math.max(0, Number(t.adminRs || 0) || 0);
    const rType = getRewardType(t);
    const rew = getReward(t);
    const winBadge = rType === 'stars' ? `⭐ +${rew} Stars` : `🪙 +${rew} Coins`;
    return `
      <div class="task-row" data-tid="${esc(t.id)}">
        <div class="task-head">
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            <strong>${esc(t.title || 'Webtask')}</strong>
            <span class="pill" style="color:#34d399;">Win: ${winBadge}</span>
            <span class="pill" style="color:#c084fc;">Cost: ${costIcon} ${cost}</span>
            <span class="pill" style="color:#38bdf8;">Admin ₹${adminRs}</span>
            <span class="pill ${place}">${place === 'vip' ? '👑 VIP' : '🏠 Home'}</span>
          </div>
          <span class="pill ${on ? 'on' : ''}">${on ? 'Active' : 'Paused'}</span>
        </div>
        <div class="grid" style="margin-bottom:0;">
          <div><label>Task Title</label><input data-f="title" value="${esc(t.title || 'Webtask')}"></div>
          <div><label style="color:#7dd3fc;">Popup Code</label><input data-f="popup" value="${esc(t.popupCode || t.verificationCode || '')}" style="color:#7dd3fc;"></div>
          <div><label style="color:#fde047;">Verify Code</label><input data-f="verify" value="${esc(t.verificationCode || t.code || '')}" style="color:#fde047;"></div>
          <div><label style="color:#c084fc;">Cost Type</label>
            <select data-f="costType" style="color:#c084fc;">
              <option value="tickets" ${costType === 'tickets' ? 'selected' : ''}>🎟️ Ticket</option>
              <option value="coins" ${costType === 'coins' ? 'selected' : ''}>🪙 Coin</option>
              <option value="stars" ${costType === 'stars' ? 'selected' : ''}>⭐ Star</option>
            </select>
          </div>
          <div><label style="color:#c084fc;">Cost</label><input type="number" min="0" data-f="cost" value="${cost}" style="color:#c084fc;"></div>
          <div><label style="color:#34d399;">Win Reward Type</label>
            <select data-f="rewardType" style="color:#34d399;">
              <option value="coins" ${rType === 'coins' ? 'selected' : ''}>🪙 Coin</option>
              <option value="stars" ${rType === 'stars' ? 'selected' : ''}>⭐ Star</option>
            </select>
          </div>
          <div><label style="color:#34d399;">Win Reward Value</label><input type="number" min="0" data-f="reward" value="${rew}" style="color:#34d399;"></div>
          <div><label style="color:#38bdf8;">₹ Rs (Admin Only)</label><input type="number" min="0" data-f="adminRs" value="${adminRs}" style="color:#38bdf8;"></div>
          <div><label style="color:#facc15;">Show In</label>
            <select data-f="place" style="color:#facc15;">
              <option value="home" ${place === 'home' ? 'selected' : ''}>Home</option>
              <option value="vip" ${place === 'vip' ? 'selected' : ''}>VIP</option>
            </select>
          </div>
        </div>
        <div class="task-actions">
          <button type="button" class="btn-sm ok" onclick="saveInlineTask('${esc(t.id)}')">💾 Save</button>
          <button type="button" class="btn-sm" onclick="toggleTask('${esc(t.id)}')">${on ? '⏸️ Pause' : '▶️ Play'}</button>
          <button type="button" class="btn-sm del" onclick="deleteTask('${esc(t.id)}')">🗑️ Delete</button>
        </div>
      </div>`;
  }).join('');
}

window.onAdminDataUpdated = renderTasks;
document.addEventListener('DOMContentLoaded', () => {
  genCode('fPopupCode');
  genCode('fVerifyCode');
  renderTasks();
});
