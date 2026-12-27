// Shared Admin State, Helpers & Real-Time Firebase Sync
window.AdminApp = {
  tasks: [],
  users: [],
  withdrawals: [],
  suggestions: [],
  adConfig: null
};

const DEMO_IDS = new Set(['usr_2', 'usr_3', 'usr_4', 'usr_5', 'usr_6']);
const DEMO_NAMES = new Set(['User 2', 'CyberHunter', 'NeonBlaze', 'ShadowNova', 'PixelMaster']);
const DEMO_TASK_RE = /^(comm_mission|coin_mission|star_mission|pro_mission|ultra_mission|quiz_task)_/i;

function filterRealTasks(arr) {
  return (Array.isArray(arr) ? arr : []).filter(t => {
    if (!t || typeof t !== 'object' || t.isDemo) return false;
    const id = String(t.id || '').toLowerCase();
    return id && !DEMO_TASK_RE.test(id) && !id.includes('demo') && !id.includes('mock');
  });
}

function filterRealUsers(arr) {
  return (Array.isArray(arr) ? arr : []).filter(u => {
    if (!u || typeof u !== 'object' || u.isDemo) return false;
    const id = String(u.id || u.uid || '');
    const name = String(u.displayName || u.name || '');
    return id && !DEMO_IDS.has(id) && !DEMO_NAMES.has(name) && !id.toLowerCase().startsWith('mock_') && !id.toLowerCase().startsWith('demo_');
  });
}

function randCode() {
  let s = String(1 + Math.floor(Math.random() * 9));
  for (let i = 1; i < 6; i++) s += Math.floor(Math.random() * 10);
  return s;
}

function genCode(id) {
  const el = document.getElementById(id);
  if (el) el.value = randCode();
}

function cleanCode(v) {
  const s = String(v || '').replace(/[^0-9]/g, '');
  return /^\d{1,12}$/.test(s) ? s : randCode();
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
}

function toast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.style.display = 'block';
  clearTimeout(t._t);
  t._t = setTimeout(() => { t.style.display = 'none'; }, 2400);
}

function getUserStats(u) {
  const opened = Math.max(0, Number(u.linksOpened ?? u.openedLinks ?? u.tasksOpened ?? u.tasksCompleted ?? u.totalTasks ?? 0) || 0);
  const verified = Math.max(0, Number(u.linksVerified ?? u.verifiedLinks ?? u.tasksCompleted ?? u.totalTasks ?? 0) || 0);
  const rs = Math.max(0, Number(u.rs ?? u.inr ?? u.rsEarned ?? verified) || 0);
  const coins = Math.max(0, Number(u.coins || 0) || 0);
  const stars = Math.max(0, Number(u.stars || 0) || 0);
  return { opened, verified, rs, coins, stars };
}

function getAvatarPath(raw) {
  const m = String(raw || '').match(/avatar-([1-8])\.png/i);
  return '../../assets/avatars/avatar-' + (m ? m[1] : '1') + '.png';
}

function updateNavBadges() {
  const tBadge = document.getElementById('taskCountBadge');
  const uBadge = document.getElementById('userCountBadge');
  const rBadge = document.getElementById('reqPendingBadge');
  const sBadge = document.getElementById('sugCountBadge');
  if (tBadge) tBadge.textContent = String(window.AdminApp.tasks.length);
  if (uBadge) uBadge.textContent = String(window.AdminApp.users.length);
  if (rBadge) rBadge.textContent = String(window.AdminApp.withdrawals.filter(w => (w.status || 'pending') === 'pending').length);
  if (sBadge) sBadge.textContent = String(window.AdminApp.suggestions.length);
}

function notifyPageUpdate() {
  updateNavBadges();
  if (typeof window.onAdminDataUpdated === 'function') {
    window.onAdminDataUpdated();
  }
}

window.addEventListener('firebase:ready', (e) => {
  const dot = document.getElementById('fbStatus');
  if (dot && e.detail && e.detail.ok) {
    dot.textContent = 'Connected';
    dot.classList.add('ok');
  }
  if (window.Firebase) {
    window.Firebase.listenToCloudTasks(list => {
      window.AdminApp.tasks = filterRealTasks(list);
      try { localStorage.setItem('task_game_tasks', JSON.stringify(window.AdminApp.tasks)); } catch (err) {}
      notifyPageUpdate();
    });
    window.Firebase.listenToCloudUsers(list => {
      window.AdminApp.users = filterRealUsers(list);
      try { localStorage.setItem('task_game_users', JSON.stringify(window.AdminApp.users.slice(0, 150))); } catch (err) {}
      notifyPageUpdate();
    });
    window.Firebase.listenToCloudWithdrawals(list => {
      window.AdminApp.withdrawals = Array.isArray(list) ? list : [];
      notifyPageUpdate();
    });
    window.Firebase.listenToCloudFeedbacks(list => {
      window.AdminApp.suggestions = Array.isArray(list) ? list : [];
      notifyPageUpdate();
    });
    window.Firebase.listenToAdConfig(cfg => {
      window.AdminApp.adConfig = cfg;
      if (typeof window.onAdConfigUpdated === 'function') window.onAdConfigUpdated(cfg);
    });
  }
});

document.addEventListener('DOMContentLoaded', () => {
  try {
    window.AdminApp.tasks = filterRealTasks(JSON.parse(localStorage.getItem('task_game_tasks') || '[]'));
    localStorage.setItem('task_game_tasks', JSON.stringify(window.AdminApp.tasks));
    window.AdminApp.users = filterRealUsers(JSON.parse(localStorage.getItem('task_game_users') || '[]'));
    localStorage.setItem('task_game_users', JSON.stringify(window.AdminApp.users));
  } catch (e) {
    window.AdminApp.tasks = [];
    window.AdminApp.users = [];
  }
  notifyPageUpdate();
});
