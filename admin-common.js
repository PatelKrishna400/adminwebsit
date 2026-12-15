// Profile & Admin Portal Script
// Credentials: Username: 400 @123 | Password: 0911 (Masked, not shown on UI)

// Global safeguard: never let any <form> perform native page reload on submit/Enter
document.addEventListener('submit', (ev) => {
  if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
}, true);

// Sunflower removed
const TASKS_STORAGE_KEY = 'task_game_tasks';
const CLAIMS_STORAGE_KEY = 'task_game_claims';
const WITHDRAW_STORAGE_KEY = 'task_game_withdrawals';
const USERS_STORAGE_KEY = 'task_game_users';
const SYNC_FLAG_KEY = 'task_game_sync_flag';
const SYNC_CHANNEL_NAME = 'nova_task_sync';
const TOTAL_TASKS_KEY = 'task_game_total_tasks';
const EVENT_TASKS_KEY = 'task_game_event_tasks';

// Real players synced dynamically from Firebase (all demo users removed)
const CANONICAL_TASK_USERS = [];

const DEMO_USER_IDS = new Set(['usr_2', 'usr_3', 'usr_4', 'usr_5', 'usr_6']);
const DEMO_USER_NAMES = new Set(['User 2', 'CyberHunter', 'NeonBlaze', 'ShadowNova', 'PixelMaster']);

function isDemoUser(u) {
  if (!u) return true;
  if (DEMO_USER_IDS.has(u.id)) return true;
  if (DEMO_USER_NAMES.has(u.name)) return true;
  if (typeof u.id === 'string' && u.id.startsWith('mock_')) return true;
  return false;
}

const DEFAULT_USERS = [];
const DEFAULT_WITHDRAWALS = [];

// Storage initialization: seed missing keys at 0 without overwriting earned player data
try {
  if (!localStorage.getItem('task_game_zero_start_clean_v7')) {
    const defaults = {
      task_game_coins: '0', task_game_stars: '0', user_coins: '0', user_stars: '0',
      task_game_total_tasks: '0', task_game_total_tasks_completed: '0', completed_tasks_count: '0',
      task_game_ads_watched_count: '0', ads_watched_count: '0',
      task_game_event_tasks: '0', task_game_event_tasks_count: '0',
      task_coins_won_today: '0', task_games_played_today: '0', task_win_streak: '0',
      task_game_users: '[]', task_game_withdrawals: '[]', task_game_referrals_list: '[]',
      task_game_stars_transactions: '[]', task_game_claims: '{}'
    };
    Object.entries(defaults).forEach(([k, v]) => {
      if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
    });
    const existingName = localStorage.getItem('player_username');
    if (!existingName || existingName.toLowerCase().includes('nova')) {
      localStorage.setItem('player_username', 'Player');
    }
    if (!localStorage.getItem('player_avatar') || localStorage.getItem('player_avatar') === '⚡') localStorage.setItem('player_avatar', 'avatar-1.png');
    localStorage.setItem('task_game_zero_start_clean_v7', 'true');
  }
} catch (e) {}

// Ensure users storage is valid array
try {
  const rawUsers = localStorage.getItem(USERS_STORAGE_KEY);
  if (rawUsers) {
    const parsed = JSON.parse(rawUsers);
    if (!Array.isArray(parsed)) localStorage.setItem(USERS_STORAGE_KEY, '[]');
  }
  const rawWd = localStorage.getItem(WITHDRAW_STORAGE_KEY);
  if (rawWd && (rawWd.includes('WD-8491') || rawWd.includes('WD-8490') || rawWd.includes('AMZN-7492'))) {
    localStorage.setItem(WITHDRAW_STORAGE_KEY, '[]');
  }
} catch (e) {}

// Global active tab state ('profile' | 'admin')
let activeProfileTab = 'admin';
let currentAdminSubView = 'tasks';
let tasksData = [];
let withdrawalsData = [];
let usersData = [];
let currentWdFilter = 'pending';
let adminEventInterval = null;
let syncChannel = null;
let _lastAdminUsersSig = '';
let _lastAdminWdsSig = '';

/**
 * Normalize any legacy or alias category string into one of Admin's 10 tabs:
 * 'common' | 'simple' | 'premium' | 'pro' | 'ultra' | 'quiz' | 'diamond' | 'story' | 'video' | 'ultra_pro'
 */
function normalizeAdminTaskCategory(rawCat, task) {
  const c = String(rawCat || (task && task.category) || '').toLowerCase().trim();
  if (c === 'common' || c === 'task') return 'common';
  if (c === 'diamond' || c === 'diamonds') return 'diamond';
  if (c === 'story' || c === 'audio' || c === 'story_task' || c === 'audio_task') return 'story';
  if (c === 'video' || c === 'video_task') return 'video';
  if (c === 'ultra_pro' || c === 'ultrapro' || c === 'ultra-pro') return 'ultra_pro';
  if (c === 'quiz') return 'quiz';
  if (c === 'ultra' || c === 'mega') return 'ultra';
  if (c === 'pro' || c === 'elite') return 'pro';
  if (c === 'premium' || c === 'star' || c === 'shop_task' || (task && task.isShopTask)) return 'premium';
  if (c === 'simple' || c === 'coin') return 'simple';
  return 'common';
}

function filterTasksForAdminCat(cat) {
  const target = normalizeAdminTaskCategory(cat);
  return (Array.isArray(tasksData) ? tasksData : []).filter(t => t && normalizeAdminTaskCategory(t.category, t) === target);
}

/** Generate a random numeric-only verification/popup code (0-9 digits). */
function generateRandomNumericCode(len = 6) {
  const digits = '0123456789';
  let out = '';
  for (let i = 0; i < len; i++) {
    out += i === 0 ? String(1 + Math.floor(Math.random() * 9)) : digits.charAt(Math.floor(Math.random() * digits.length));
  }
  return out;
}
function generateRandomAlnumCode(len = 6) {
  return generateRandomNumericCode(len);
}
window.generateRandomNumericCode = generateRandomNumericCode;
window.generateRandomAlnumCode = generateRandomAlnumCode;

function normalizeTaskSecretCode(raw) {
  const s = String(raw || '').replace(/[^0-9]/g, '');
  return /^\d{1,12}$/.test(s) ? s : generateRandomNumericCode(6);
}

// Initialize BroadcastChannel & cross-tab storage real-time sync
try {
  syncChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
  syncChannel.onmessage = (event) => {
    const t = event && event.data && event.data.type;
    if (t === 'TASKS_UPDATED' || t === 'TASKS_SYNCED' || t === 'TASKS_RESTORED' || t === 'USERS_UPDATED' || t === 'WITHDRAWALS_UPDATED') {
      loadAllAdminData();
      if (t === 'TASKS_UPDATED' || t === 'TASKS_SYNCED' || t === 'TASKS_RESTORED') {
        refreshOpenAdminTaskViewsLive();
      } else {
        renderCurrentAdminSubView();
      }
    } else if (t === 'BALANCES_UPDATED' || t === 'PROFILE_UPDATED') {
      updateAdminLiveDisplays();
    }
  };
} catch (e) {
  console.warn('BroadcastChannel not supported');
}

window.addEventListener('storage', (e) => {
  if (!e || !e.key) return;
  if (e.key === TASKS_STORAGE_KEY || e.key === 'task_game_tasks_updated_at' || e.key === SYNC_FLAG_KEY) {
    loadAllAdminData();
    refreshOpenAdminTaskViewsLive();
  } else if (e.key === USERS_STORAGE_KEY) {
    loadAllAdminData();
    renderAdminUsersList();
  }
});



let _adminUsersDeleteAllBlockUntil = 0;
let _adminVipPlansDraft = null;
let _adminUltraMilestonesDraft = null;
let _adminEventLevelsDraft = null;
let currentAdminTaskCategoryFilter = 'common';
let currentAdminCategoryTab = 'common';
let currentAdminLevelFilter = 'all';
let isCategoryQuickEditActive = false;


// =============================================================================
// SINGLE-PERSON EXCLUSIVE ADMIN SESSION LOCK (MAX 1 ACTIVE PERSON AT A TIME)
// =============================================================================
const ADMIN_DEVICE_ID_KEY = 'tap_empire_admin_device_id';
const ADMIN_SESSION_TOKEN_KEY = 'tap_empire_admin_session_token';
const ADMIN_LOCAL_LOCK_KEY = 'tap_empire_admin_active_lock';
const ADMIN_LOCK_TTL_MS = 120000;
let _adminHeartbeatTimer = null;
let _adminLockUnsub = null;

function getAdminDeviceId() {
  try {
    let dev = localStorage.getItem(ADMIN_DEVICE_ID_KEY);
    if (!dev) {
      dev = 'adm_dev_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now();
      localStorage.setItem(ADMIN_DEVICE_ID_KEY, dev);
    }
    return dev;
  } catch (e) {
    return 'adm_dev_fallback';
  }
}

function getOrCreateAdminSessionToken() {
  try {
    let tok = sessionStorage.getItem(ADMIN_SESSION_TOKEN_KEY);
    if (!tok) {
      tok = 'adm_tok_' + Math.random().toString(36).slice(2, 12) + '_' + Date.now();
      sessionStorage.setItem(ADMIN_SESSION_TOKEN_KEY, tok);
    }
    return tok;
  } catch (e) {
    return 'adm_tok_' + Date.now();
  }
}

function stopAdminSingleSessionMonitor() {
  if (_adminHeartbeatTimer) {
    clearInterval(_adminHeartbeatTimer);
    _adminHeartbeatTimer = null;
  }
  if (typeof _adminLockUnsub === 'function') {
    try { _adminLockUnsub(); } catch (e) {}
    _adminLockUnsub = null;
  }
}

function forceLockOutDisplacedAdmin(reasonMsg) {
  stopAdminSingleSessionMonitor();
  try {
    sessionStorage.removeItem('admin_authenticated');
    sessionStorage.removeItem('task_admin_authenticated');
    sessionStorage.removeItem(ADMIN_SESSION_TOKEN_KEY);
    localStorage.removeItem('admin_authenticated');
    localStorage.removeItem('is_admin_user_400kp');
  } catch (e) {}
  const errBox = document.getElementById('adminLoginError');
  if (errBox) {
    errBox.textContent = reasonMsg || '🔒 Single-Admin Session Locked: Access limited to 1 person.';
    errBox.style.display = 'flex';
  }
  if (typeof showToast === 'function') showToast(reasonMsg || '🔒 Admin lock held by another active session.');
}

function startAdminSingleSessionMonitor() {
  stopAdminSingleSessionMonitor();
  const devId = getAdminDeviceId();
  const sessTok = getOrCreateAdminSessionToken();

  _adminHeartbeatTimer = setInterval(() => {
    if (!isAdminLoggedIn()) return;
    if (window.Firebase && typeof window.Firebase.heartbeatSingleAdminLock === 'function') {
      window.Firebase.heartbeatSingleAdminLock(devId, sessTok);
    } else {
      try {
        localStorage.setItem(ADMIN_LOCAL_LOCK_KEY, JSON.stringify({
          active: true,
          adminUser: '400@kp',
          holderDeviceId: devId,
          sessionToken: sessTok,
          updatedAt: Date.now()
        }));
      } catch (e) {}
    }
  }, 25000);

  if (window.Firebase && typeof window.Firebase.listenToAdminLock === 'function') {
    _adminLockUnsub = window.Firebase.listenToAdminLock((lockData) => {
      if (!isAdminLoggedIn() || !lockData) return;
      if (lockData.active === true && lockData.holderDeviceId && lockData.holderDeviceId !== devId && (Date.now() - Number(lockData.updatedAt || 0)) < ADMIN_LOCK_TTL_MS) {
        forceLockOutDisplacedAdmin('🔒 Admin session ended: Another authorized session took single-person access.');
      }
    });
  }
}

function releaseCurrentAdminSessionLock() {
  stopAdminSingleSessionMonitor();
  let tok = '';
  try { tok = sessionStorage.getItem(ADMIN_SESSION_TOKEN_KEY) || ''; } catch (e) {}
  if (window.Firebase && typeof window.Firebase.releaseSingleAdminLock === 'function') {
    window.Firebase.releaseSingleAdminLock(tok);
  }
  try {
    const raw = localStorage.getItem(ADMIN_LOCAL_LOCK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (!tok || !parsed.sessionToken || parsed.sessionToken === tok) {
        localStorage.setItem(ADMIN_LOCAL_LOCK_KEY, JSON.stringify({ active: false, releasedAt: Date.now(), updatedAt: Date.now() }));
      }
    }
  } catch (e) {}
}

window.addEventListener('pagehide', () => {
  if (isAdminLoggedIn()) releaseCurrentAdminSessionLock();
});

// Standalone Admin Portal: Always authenticated (no login screen)
try {
  sessionStorage.setItem('admin_authenticated', 'true');
  sessionStorage.setItem('task_admin_authenticated', 'true');
  localStorage.setItem('admin_authenticated', 'true');
} catch(e) {}

function isAdminLoggedIn() {
  return true;
}
window.isAdminLoggedIn = isAdminLoggedIn;

function openAdminCompulsoryLock() {
  switchProfileTab('admin');
}
window.openAdminCompulsoryLock = openAdminCompulsoryLock;

/**
 * Open standalone Admin portal dashboard directly
 * @param {'profile'|'admin'} tabKey
 */
function switchProfileTab(tabKey) {
  activeProfileTab = 'admin';
  const panelAdminDashboard = document.getElementById('panelAdminDashboard') || document.getElementById('panelAdminView');
  if (typeof closeCategoryTaskPopup === "function") closeCategoryTaskPopup();
  if (panelAdminDashboard) panelAdminDashboard.style.display = 'block';
  startAdminSingleSessionMonitor();
  loadAllAdminData();
  switchAdminSubView(getAdminCurrentPageKey());
}
window.switchProfileTab = switchProfileTab;

/**
 * Handle submission of the Admin Login form (strict single-person access: 400@kp / 0911 + 1 active lock)
 */
async function handleAdminLogin(event) {
  if (event && typeof event.preventDefault === 'function') {
    event.preventDefault();
  }

  const userField = document.getElementById('adminUsername');
  const passField = document.getElementById('adminPassword');
  const errBox = document.getElementById('adminLoginError');
  const submitBtn = document.getElementById('btnAdminLogin');

  const rawUser = userField ? userField.value.trim() : '';
  const rawPass = passField ? passField.value.trim() : '';

  const isUserValid = rawUser === '400@kp';
  const isPassValid = rawPass === '0911';

  if (!isUserValid || !isPassValid) {
    if (errBox) {
      errBox.textContent = '⚠️ Invalid administrator credentials. Access denied!';
      errBox.style.display = 'flex';
    }
    if (passField) {
      passField.value = '';
      passField.focus();
    }
    showToast('⚠️ Invalid administrator credentials. Only 400@kp allowed!');
    return false;
  }

  const devId = getAdminDeviceId();
  const sessTok = getOrCreateAdminSessionToken();

  // Check local single-person lock first (works offline & in tests)
  try {
    const rawLock = localStorage.getItem(ADMIN_LOCAL_LOCK_KEY);
    if (rawLock) {
      const existing = JSON.parse(rawLock);
      const isFresh = existing && existing.active === true && (Date.now() - Number(existing.updatedAt || 0)) < ADMIN_LOCK_TTL_MS;
      if (isFresh && existing.holderDeviceId && existing.holderDeviceId !== devId) {
        const msg = '🚫 Admin Access is locked to 1 person! Another device is already logged in.';
        if (errBox) {
          errBox.textContent = msg;
          errBox.style.display = 'flex';
        }
        showToast(msg);
        return false;
      }
    }
  } catch (e) {}

  // Set local session immediately for responsive UI; await cloud lock when Firebase is connected
  if (window.Firebase && typeof window.Firebase.acquireSingleAdminLock === 'function') {
    if (submitBtn) submitBtn.disabled = true;
    try {
      const lockRes = await window.Firebase.acquireSingleAdminLock(devId, sessTok);
      if (!lockRes || !lockRes.ok) {
        const msg = (lockRes && lockRes.error) || '🚫 Admin Access Restricted to 1 Person at a time!';
        if (errBox) {
          errBox.textContent = msg;
          errBox.style.display = 'flex';
        }
        showToast(msg);
        return false;
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  } else {
    try {
      localStorage.setItem(ADMIN_LOCAL_LOCK_KEY, JSON.stringify({
        active: true,
        adminUser: '400@kp',
        holderDeviceId: devId,
        sessionToken: sessTok,
        updatedAt: Date.now()
      }));
    } catch (e) {}
  }

  if (errBox) errBox.style.display = 'none';
  try {
    sessionStorage.setItem('admin_authenticated', 'true');
    sessionStorage.setItem('task_admin_authenticated', 'true');
    localStorage.setItem('admin_authenticated', 'true');
    localStorage.setItem('is_admin_user_400kp', 'true');
  } catch (e) {}

  if (typeof initAdminCloudListeners === 'function') {
    initAdminCloudListeners();
  }
  showToast('🎉 Welcome Administrator (400@kp)! Single-Admin Lock Active 🛡️');
  switchProfileTab('admin');
  return true;
}
window.handleAdminLogin = handleAdminLogin;

/**
 * Navigate back to the Player Profile page cleanly
 */
function exitAdminToProfile() {
  switchAdminSubView('tasks');
}
window.exitAdminToProfile = exitAdminToProfile;

function adminLogout() {
  switchAdminSubView('tasks');
}
window.adminLogout = adminLogout;



const ADMIN_PAGE_FOLDER_MAP = {
  tasks: 'tasks',
  users: 'users',
  withdraw: 'requests',
  requests: 'requests',
  pass: 'pass',
  event: 'pass',
  events: 'pass',
  settings: 'settings',
  ads: 'ads',
  support: 'support'
};

const ADMIN_PAGE_TITLES = {
  tasks: '🛡️ Admin Panel',
  users: '👥 Registered Players',
  withdraw: '🏆 Reward Requests',
  pass: '🎫 Pass Manage',
  settings: '⚙️ Task Limit & Settings',
  ads: '📺 Ads Manager',
  support: '📩 Support & Feedback'
};

function getAdminCurrentPageKey() {
  const raw = (typeof document !== 'undefined' && document.body && document.body.dataset)
    ? (document.body.dataset.adminPage || 'tasks')
    : 'tasks';
  if (raw === 'requests') return 'withdraw';
  if (raw === 'event' || raw === 'events') return 'pass';
  return raw;
}

function getAdminAssetUrl(relPath) {
  const clean = String(relPath || '').replace(/^\.?\/?assets\//, '');
  const inPageSubdir = typeof window !== 'undefined' && window.location && /\/page\//i.test(window.location.pathname || '');
  return (inPageSubdir ? '../../assets/' : 'assets/') + clean;
}
window.getAdminAssetUrl = getAdminAssetUrl;

function switchAdminSubView(viewKey) {
  if (viewKey === 'events' || viewKey === 'event') viewKey = 'pass';
  if (viewKey === 'requests') viewKey = 'withdraw';
  const targetFolder = ADMIN_PAGE_FOLDER_MAP[viewKey] || 'tasks';
  const currentKey = getAdminCurrentPageKey();

  if (viewKey !== currentKey) {
    const inPageSubdir = typeof window !== 'undefined' && window.location && /\/page\//i.test(window.location.pathname || '');
    const dest = inPageSubdir
      ? `../${targetFolder}/index.html`
      : `page/${targetFolder}/index.html`;
    window.location.href = dest;
    return false;
  }

  currentAdminSubView = viewKey;
  const views = {
    tasks: document.getElementById('adminSubTasks'),
    users: document.getElementById('adminSubUsers'),
    withdraw: document.getElementById('adminSubWithdraw'),
    pass: document.getElementById('adminSubPass'),
    settings: document.getElementById('adminSubSettings'),
    ads: document.getElementById('adminSubAds'),
    support: document.getElementById('adminSubSupport')
  };
  Object.keys(views).forEach((k) => {
    if (views[k]) views[k].style.display = (k === viewKey) ? 'block' : 'none';
  });

  const titleEl = document.getElementById('adminActivePageTitle');
  if (titleEl) titleEl.textContent = ADMIN_PAGE_TITLES[viewKey] || '🛡️ Admin Panel';

  const menuBtns = {
    tasks: document.getElementById('adminMenuTasks'),
    users: document.getElementById('adminMenuUsers'),
    withdraw: document.getElementById('adminMenuWithdraw'),
    pass: document.getElementById('adminMenuPass'),
    settings: document.getElementById('adminMenuSettings'),
    ads: document.getElementById('adminMenuAds'),
    support: document.getElementById('adminMenuSupport')
  };
  Object.keys(menuBtns).forEach((k) => {
    if (menuBtns[k]) menuBtns[k].classList.toggle('active', k === viewKey);
  });

  const pageView = document.getElementById('adminTaskCategoryPageView');
  const allEditorView = document.getElementById('adminAllTasksEditorPageView');
  const adminMenu = document.getElementById('adminMenuBar');
  const adminTopHeaderBar = document.getElementById('adminTopHeaderBar');
  const isShown = (el) => el && el.style.display !== 'none' && !el.classList.contains('admin-subview-hidden');
  const isSubPageOpen = viewKey === 'tasks' && (isShown(pageView) || isShown(allEditorView));
  if (adminMenu) adminMenu.style.display = 'flex';
  if (adminTopHeaderBar) adminTopHeaderBar.style.display = isSubPageOpen ? 'none' : 'flex';

  if (viewKey === 'withdraw') {
    try {
      const raw = localStorage.getItem(WITHDRAW_STORAGE_KEY);
      let parsedWd = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsedWd)) parsedWd = [];
      withdrawalsData = parsedWd.filter(w => w && !['WD-8491', 'WD-8490', 'WD-8489', 'WD-8488'].includes(w.id));
    } catch (e) {}
  }

  renderCurrentAdminSubView();
  return true;
}

function renderCurrentAdminSubView() {
  const k = currentAdminSubView || getAdminCurrentPageKey();
  if (k === 'tasks' && typeof window.renderAdminTasksList === 'function') window.renderAdminTasksList();
  else if (k === 'users' && typeof window.renderAdminUsersList === 'function') window.renderAdminUsersList();
  else if (k === 'withdraw' && typeof window.renderAdminWithdrawalsList === 'function') window.renderAdminWithdrawalsList();
  else if (k === 'settings') {
    if (typeof window.loadAdminAppSettingsUI === 'function') window.loadAdminAppSettingsUI();
  } else if (k === 'pass') {
    if (typeof window.renderAdminPassPanel === 'function') window.renderAdminPassPanel();
    if (typeof window.populatePassMegaEventsInputs === 'function') {
      const s = (window.TapEmpireUtils && window.TapEmpireUtils.getAppSettings) ? window.TapEmpireUtils.getAppSettings() : {};
      window.populatePassMegaEventsInputs(s);
    }
  } else if (k === 'ads' && typeof window.loadAdminAdConfigUI === 'function') {
    window.loadAdminAdConfigUI();
  } else if (k === 'support' && typeof window.renderAdminFeedbackList === 'function') {
    window.renderAdminFeedbackList();
  }
}


/**
 * Load all stored data from localStorage
 */
function loadAllAdminData() {
  // 1. Tasks (Strictly real Admin/Firebase tasks — zero demo injection)
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    tasksData = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(tasksData)) tasksData = [];
    const legacyDemoRe = /^(comm_mission|coin_mission|star_mission|pro_mission|ultra_mission|quiz_task)_/;
    tasksData = tasksData.filter(t => t && t.id && !t.isDemo && !legacyDemoRe.test(String(t.id || '')) && !String(t.id || '').toLowerCase().includes('demo'));
    tasksData.forEach(t => {
      if (!t.verificationCode && !t.code && !t.secretCode) {
        const gen = generateRandomAlnumCode(6);
        t.verificationCode = gen;
        t.code = gen;
        t.secretCode = gen;
      }
    });
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasksData));
    localStorage.setItem('admin_tasks', JSON.stringify(tasksData));
  } catch (e) {
    tasksData = [];
  }

  // 2. Users (Strictly real Firebase users; remove mock/demo users)
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    let parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) parsed = [];
    usersData = parsed.filter(u => u && typeof u === 'object' && !isDemoUser(u));
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersData));
  } catch (e) {
    usersData = [];
  }

  // 3. Withdrawals (Real requests only — remove any demo entries)
  try {
    const raw = localStorage.getItem(WITHDRAW_STORAGE_KEY);
    let parsedWd = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsedWd)) parsedWd = [];
    withdrawalsData = parsedWd.filter(w => w && !w.isDemo && !String(w.id || '').toLowerCase().includes('demo') && !['WD-8491', 'WD-8490', 'WD-8489', 'WD-8488'].includes(w.id));
    localStorage.setItem(WITHDRAW_STORAGE_KEY, JSON.stringify(withdrawalsData));
  } catch (e) {
    withdrawalsData = [];
  }

  updateAdminCounters();
  if (typeof loadAdminAppSettingsUI === 'function') loadAdminAppSettingsUI();
}
window.loadAllAdminData = loadAllAdminData;

/**
 * Update badge counts on Admin Menu Bar & Home-matched Hub Summary
 */
function updateAdminCounters() {
  const taskCount = document.getElementById('adminMenuTaskCount');
  if (taskCount) taskCount.textContent = tasksData.length.toString();

  const userCount = document.getElementById('adminMenuUserCount');
  if (userCount) userCount.textContent = usersData.length.toString();

  const pendingWd = withdrawalsData.filter(w => w.status === 'pending');
  const wdCount = document.getElementById('adminMenuPendingCount');
  if (wdCount) {
    wdCount.textContent = pendingWd.length.toString();
    wdCount.style.display = pendingWd.length > 0 ? 'inline-block' : 'none';
  }

  const statTasks = document.getElementById('adminHubStatTotalTasks');
  const statPlayers = document.getElementById('adminHubStatPlayers');
  const statPending = document.getElementById('adminHubStatPending');
  if (statTasks) statTasks.textContent = tasksData.length.toString();
  if (statPlayers) statPlayers.textContent = usersData.length.toString();
  if (statPending) statPending.textContent = pendingWd.length.toString();

  // 10 Category Slices via unified normalizer
  const commonList = filterTasksForAdminCat('common');
  const simpleList = filterTasksForAdminCat('simple');
  const premiumList = filterTasksForAdminCat('premium');
  const proList = filterTasksForAdminCat('pro');
  const ultraList = filterTasksForAdminCat('ultra');
  const quizList = filterTasksForAdminCat('quiz');
  const diamondList = filterTasksForAdminCat('diamond');
  const storyList = filterTasksForAdminCat('story');
  const videoList = filterTasksForAdminCat('video');
  const ultraProList = filterTasksForAdminCat('ultra_pro');

  // Hub Cards Available Counts (Exact real Firebase counts — 0 when empty)
  const hubCommon = document.getElementById('adminHubCountCommon');
  const hubSimple = document.getElementById('adminHubCountSimple');
  const hubPremium = document.getElementById('adminHubCountPremium');
  const hubPro = document.getElementById('adminHubCountPro');
  const hubUltra = document.getElementById('adminHubCountUltra');
  const hubQuiz = document.getElementById('adminHubCountQuiz');
  const hubDiamond = document.getElementById('adminHubCountDiamond');
  const hubStory = document.getElementById('adminHubCountStory');
  const hubVideo = document.getElementById('adminHubCountVideo');
  const hubUltraPro = document.getElementById('adminHubCountUltraPro');
  if (hubCommon) hubCommon.textContent = commonList.length.toString();
  if (hubSimple) hubSimple.textContent = simpleList.length.toString();
  if (hubPremium) hubPremium.textContent = premiumList.length.toString();
  if (hubPro) hubPro.textContent = proList.length.toString();
  if (hubUltra) hubUltra.textContent = ultraList.length.toString();
  if (hubQuiz) hubQuiz.textContent = quizList.length.toString();
  if (hubDiamond) hubDiamond.textContent = diamondList.length.toString();
  if (hubStory) hubStory.textContent = storyList.length.toString();
  if (hubVideo) hubVideo.textContent = videoList.length.toString();
  if (hubUltraPro) hubUltraPro.textContent = ultraProList.length.toString();

  // Legacy Counts
  const cntAll = document.getElementById('countAdminFilterAll');
  const cntSimple = document.getElementById('countAdminFilterSimple');
  const cntPremium = document.getElementById('countAdminFilterPremium');
  const cntPro = document.getElementById('countAdminFilterPro');
  if (cntAll) cntAll.textContent = tasksData.length.toString();
  if (cntSimple) cntSimple.textContent = simpleList.length.toString();
  if (cntPremium) cntPremium.textContent = premiumList.length.toString();
  if (cntPro) cntPro.textContent = proList.length.toString();

  // Active Category List for Header Count & Level Breakdown
  let currentList = commonList;
  if (currentAdminCategoryTab === 'simple') currentList = simpleList;
  else if (currentAdminCategoryTab === 'premium') currentList = premiumList;
  else if (currentAdminCategoryTab === 'pro') currentList = proList;
  else if (currentAdminCategoryTab === 'ultra') currentList = ultraList;
  else if (currentAdminCategoryTab === 'quiz') currentList = quizList;
  else if (currentAdminCategoryTab === 'diamond') currentList = diamondList;
  else if (currentAdminCategoryTab === 'story') currentList = storyList;
  else if (currentAdminCategoryTab === 'video') currentList = videoList;
  else if (currentAdminCategoryTab === 'ultra_pro') currentList = ultraProList;

  // Category Header Count Pill
  const catHeaderCount = document.getElementById('adminCatPageHeaderCount');
  if (catHeaderCount) {
    catHeaderCount.textContent = `${currentList.length} Tasks`;
  }

  // Level-Wise Breakdown Counts
  const cntLvlAll = document.getElementById('countLvlAll');
  const cntLvl1 = document.getElementById('countLvl1');
  const cntLvl2 = document.getElementById('countLvl2');
  const cntLvl3 = document.getElementById('countLvl3');
  const cntLvl4 = document.getElementById('countLvl4');
  const cntLvl5 = document.getElementById('countLvl5');
  if (cntLvlAll) cntLvlAll.textContent = currentList.length.toString();
  if (cntLvl1) cntLvl1.textContent = currentList.filter(t => Number(t.level || 1) === 1).length.toString();
  if (cntLvl2) cntLvl2.textContent = currentList.filter(t => Number(t.level || 1) === 2).length.toString();
  if (cntLvl3) cntLvl3.textContent = currentList.filter(t => Number(t.level || 1) === 3).length.toString();
  if (cntLvl4) cntLvl4.textContent = currentList.filter(t => Number(t.level || 1) === 4).length.toString();
  if (cntLvl5) cntLvl5.textContent = currentList.filter(t => Number(t.level || 1) === 5).length.toString();
}



function saveTasksAndSync() {
  const now = Date.now();
  const popupOverlay = document.getElementById('adminCategoryTaskModalOverlay');
  if (popupOverlay && (popupOverlay.classList.contains('active') || popupOverlay.style.display === 'flex' || popupOverlay.style.display === 'block') && typeof getSharedPopupLinkSettings === 'function') {
    const popupCfg = getSharedPopupLinkSettings();
    tasksData.forEach((t) => {
      if (!t) return;
      const ts = Math.max(Number(t.updatedAt || 0), Number(t.createdAt || 0));
      if (now - ts <= 3000) {
        t.openInPopup = popupCfg.openInPopup;
        t.popupLinkMode = popupCfg.popupLinkMode;
        t.popupCode = popupCfg.popupCode;
        t.popupSecretCode = popupCfg.popupSecretCode;
        if (popupCfg.popupMessage) t.popupMessage = popupCfg.popupMessage;
      }
    });
  }
  const json = JSON.stringify(tasksData);
  _lastAdminTasksSig = json;
  _localTasksWriteGuardUntil = now + 6000;
  localStorage.setItem(TASKS_STORAGE_KEY, json);
  localStorage.setItem('admin_tasks', json);
  localStorage.setItem('task_game_tasks_updated_at', String(now));
  localStorage.setItem(SYNC_FLAG_KEY, String(now));
  if (syncChannel) {
    try { syncChannel.postMessage({ type: 'TASKS_UPDATED', tasks: tasksData, timestamp: now }); } catch (e) {}
  }
  try { window.dispatchEvent(new CustomEvent('tasks:changed', { detail: tasksData })); } catch (e) {}
  if (typeof renderAdminTasksList === 'function') renderAdminTasksList();
  const editorView = document.getElementById('adminAllTasksEditorPageView');
  if (editorView && editorView.style.display !== 'none' && !editorView.classList.contains('admin-subview-hidden') && typeof openAdminAllTasksEditorPage === 'function') {
    openAdminAllTasksEditorPage((typeof currentAdminCategoryTab !== 'undefined' ? currentAdminCategoryTab : null) || 'common');
  }
  updateAdminCounters();
  if (window.Firebase && typeof window.Firebase.saveTasksToCloud === 'function') {
    Promise.resolve(window.Firebase.saveTasksToCloud(tasksData, now))
      .then((res) => {
        if (res && res.ok === false) showToast('⚠️ Saved locally; Firebase sync failed (check connection/lock).');
      })
      .catch((err) => { console.warn('Cloud task sync warning:', err); });
  }
}
window.saveTasksAndSync = saveTasksAndSync;



function resolveAdminAvatarFile(raw) {
  const s = String(raw || '').trim();
  const match = s.match(/avatar-([1-8])\.png/i);
  if (match) return 'avatar-' + match[1] + '.png';
  const idxMap = { '😎':'1', '🤖':'2', '👾':'3', '🦊':'4', '👑':'5', '⚡':'6', '🐉':'7', '💎':'8' };
  const idx = idxMap[s] || '1';
  return 'avatar-' + idx + '.png';
}

function getAdminUserAvatarImgHtml(raw, sizePx = 36) {
  const file = resolveAdminAvatarFile(raw);
  const px = Number(sizePx) || 36;
  const src = getAdminAssetUrl('avatars/' + file);
  return '<img src="' + src + '" alt="Avatar" class="sticker-3d-avatar-img" style="width:' + px + 'px;height:' + px + 'px;border-radius:10px;object-fit:contain;display:block;flex-shrink:0;" decoding="async" />';
}
window.resolveAdminAvatarFile = resolveAdminAvatarFile;
window.getAdminUserAvatarImgHtml = getAdminUserAvatarImgHtml;


function applyZeroStatsToUserRecord(user) {
  if (!user) return;
  user.coins = 0;
  user.stars = 0;
  user.tickets = 0;
  user.diamonds = 0;
  user.passLevel = 0;
  user.passXp = 0;
  user.vipPass = false;
  user.eventTasks = 0;
  user.totalTasks = 0;
  user.adsWatched = 0;
  user.streak = 0;
  user.level = 'LVL 1 • NOVICE';
  user.xp = 0;
  user.energy = 100;
}


function saveUsersAndSync() {
  _lastAdminUsersSig = '';
  try {
    if (window.Firebase && typeof window.Firebase.cacheCompactUsersSummary === 'function') {
      window.Firebase.cacheCompactUsersSummary(usersData);
    } else {
      const compact = (Array.isArray(usersData) ? usersData : []).slice(0, 150).map(u => {
        if (!u || typeof u !== 'object') return null;
        return {
          id: u.id,
          name: u.name,
          displayName: u.displayName || u.name,
          username: u.username,
          avatar: u.avatar,
          role: u.role || 'player',
          level: u.level,
          coins: u.coins || 0,
          stars: u.stars || 0,
          tickets: u.tickets || 0,
          diamonds: u.diamonds || 0,
          passLevel: u.passLevel || 0,
          eventTasks: u.eventTasks || 0,
          totalTasks: u.totalTasks || 0,
          status: u.status || 'active',
          joined: u.joined || ''
        };
      }).filter(Boolean);
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(compact));
    }
    localStorage.setItem(SYNC_FLAG_KEY, Date.now().toString());
  } catch (e) { }
  try {
    if (syncChannel) {
      syncChannel.postMessage({ type: 'USERS_UPDATED', usersCount: Array.isArray(usersData) ? usersData.length : 0, timestamp: Date.now() });
      syncChannel.postMessage({ type: 'BALANCES_UPDATED', timestamp: Date.now() });
    }
  } catch (e) { }
  window.dispatchEvent(new CustomEvent('task_game_users:updated', { detail: usersData }));
  window.dispatchEvent(new Event('balance:changed'));
  if (typeof renderAdminUsersList === "function") renderAdminUsersList();
}

// -----------------------------------------------------------------------------
// 3. WITHDRAWAL REQUESTS SUBVIEW LOGIC
// -----------------------------------------------------------------------------

window.saveUsersAndSync = saveUsersAndSync;


function saveWithdrawalsAndSync() {
  localStorage.setItem(WITHDRAW_STORAGE_KEY, JSON.stringify(withdrawalsData));
  localStorage.setItem(SYNC_FLAG_KEY, Date.now().toString());
  if (syncChannel) {
    syncChannel.postMessage({ type: 'WITHDRAWALS_UPDATED', timestamp: Date.now() });
  }
  if (typeof renderAdminWithdrawalsList === "function") renderAdminWithdrawalsList();
}

// -----------------------------------------------------------------------------
// 4. LEADERBOARD EVENT SUBVIEW LOGIC
// -----------------------------------------------------------------------------

window.saveWithdrawalsAndSync = saveWithdrawalsAndSync;


const FEEDBACK_STORAGE_KEY = 'task_feedbacks';

function initFeedbackSystem() {
  if (!localStorage.getItem(FEEDBACK_STORAGE_KEY)) {
    localStorage.setItem(FEEDBACK_STORAGE_KEY, '[]');
  }
}
initFeedbackSystem();

function normalizeAdminFeedbackItem(item) {
  if (!item || typeof item !== 'object') return null;
  const id = String(item.id || ('fb_' + (item.createdAt || item.timestamp || Date.now())));
  let dateIso = item.date || '';
  if (!dateIso && (item.createdAt || item.timestamp)) {
    dateIso = new Date(Number(item.createdAt || item.timestamp)).toISOString();
  }
  if (!dateIso) dateIso = new Date().toISOString();
  return {
    ...item,
    id,
    name: item.name || item.userName || 'Anonymous',
    avatar: item.avatar || 'avatar-7.png',
    rating: Number(item.rating || 5) || 5,
    category: item.category || 'General',
    message: item.message || '',
    date: dateIso,
    createdAt: Number(item.createdAt || item.timestamp || Date.parse(dateIso) || Date.now()) || Date.now()
  };
}

function getStoredFeedbacks() {
  initFeedbackSystem();
  try {
    const primary = JSON.parse(localStorage.getItem(FEEDBACK_STORAGE_KEY) || '[]');
    const supportMirrors = JSON.parse(localStorage.getItem('task_game_feedbacks') || '[]');
    const byId = new Map();
    [...(Array.isArray(primary) ? primary : []), ...(Array.isArray(supportMirrors) ? supportMirrors : [])]
      .map(normalizeAdminFeedbackItem)
      .filter(Boolean)
      .forEach((item) => {
        if (!byId.has(item.id)) byId.set(item.id, item);
      });
    return Array.from(byId.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  } catch (e) {
    return [];
  }
}

function saveStoredFeedbacks(list) {
  localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(list));
  localStorage.setItem('task_game_feedbacks', JSON.stringify(list));
  if (typeof renderAdminFeedbackList === "function") renderAdminFeedbackList();
}

window.normalizeAdminFeedbackItem = normalizeAdminFeedbackItem;
window.getStoredFeedbacks = getStoredFeedbacks;
window.saveStoredFeedbacks = saveStoredFeedbacks;


const HTML_ESC_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#039;'
};
const HTML_ESC_REGEX = /[&<>"']/g;

function escapeHtml(str) {
  if (typeof str !== 'string') return str ? String(str) : '';
  return str.replace(HTML_ESC_REGEX, ch => HTML_ESC_MAP[ch]);
}

// Expose functions to global window scope for inline onclicks
window.openRoadmapModal = function() {
  switchAdminSubView('pass');
};
window.switchProfileTab = switchProfileTab;
window.handleAdminLogin = handleAdminLogin;
window.exitAdminToProfile = exitAdminToProfile;
window.adminLogout = adminLogout;
window.switchAdminSubView = switchAdminSubView;
window.openHelpModal = function() { return switchAdminSubView("support"); };
window.openAdminSettingsPage = function() { return switchAdminSubView("settings"); };

function logAdminAction(message) {
  const logBox = document.getElementById('adminLogBox');
  if (!logBox) return;

  const now = new Date();
  const timeStr = now.toTimeString().split(' ')[0];
  logBox.innerHTML = `<div>[${timeStr}] ${message}</div>` + logBox.innerHTML;
}

/**
 * Refresh all live currency and game indicators on the profile & admin dashboard
 */
function updateAdminLiveDisplays() {
  const currentCoins = parseInt(localStorage.getItem('task_game_coins') || '0', 10);
  const currentStars = parseInt(localStorage.getItem('task_game_stars') || '0', 10);

  // Update top header and admin coins & stars
  const headerCoins = document.getElementById('profileCoinsDisplay');
  if (headerCoins) headerCoins.textContent = currentCoins.toLocaleString();

  const headerStars = document.getElementById('profileStarsDisplay');
  if (headerStars) headerStars.textContent = currentStars.toLocaleString();

  // Telegram Stars Rating - Suppressed per user request
  const ratingLevelEl = document.getElementById('tgProfileRatingLevel');
  const ratingSubEl = document.getElementById('tgProfileRatingSub');
  if (ratingLevelEl) ratingLevelEl.style.display = 'none';
  if (ratingSubEl) ratingSubEl.style.display = 'none';

  const userAvatar = document.querySelector('.user-avatar');
  if (userAvatar && !userAvatar.closest('#adminTopHeaderBar')) {
    userAvatar.innerHTML = getAdminUserAvatarImgHtml(localStorage.getItem('player_avatar') || 'avatar-1.png', 36);
  }

  const currentProfileUsername = localStorage.getItem('player_username') || localStorage.getItem('user_profile_name') || 'Player';
  const userName = document.querySelector('.user-name');
  if (userName && !userName.closest('#adminTopHeaderBar')) userName.textContent = currentProfileUsername;
  const headerUserName = document.getElementById('headerUserName');
  if (headerUserName) headerUserName.textContent = currentProfileUsername;
  const headerUserAvatar = document.getElementById('headerUserAvatar');
  if (headerUserAvatar) headerUserAvatar.innerHTML = getAdminUserAvatarImgHtml(localStorage.getItem('player_avatar') || 'avatar-1.png', 36);

  const adminCoins = document.getElementById('adminLiveCoins');
  if (adminCoins) adminCoins.textContent = `${currentCoins.toLocaleString()} 🪙`;

  const adminStars = document.getElementById('adminLiveStars');
  if (adminStars) adminStars.textContent = `${currentStars.toLocaleString()} ⭐`;


}

// -----------------------------------------------------------------------------
// Admin Currency Manipulation Functions
// -----------------------------------------------------------------------------

/**
 * Add specified amount of coins from input field
 */
function adminAddCoins() {
  const input = document.getElementById('inputCoinsAdjust');
  const amount = parseInt(input ? input.value : '0', 10);

  if (isNaN(amount) || amount === 0) {
    alert('Please enter a valid coin amount to add.');
    return;
  }

  let coins = parseInt(localStorage.getItem('task_game_coins') || localStorage.getItem('user_coins') || '0', 10);
  coins = Math.max(0, coins + amount);
  localStorage.setItem('task_game_coins', coins.toString());
  localStorage.setItem('user_coins', coins.toString());
  localStorage.setItem('task_game_coins_alt', coins.toString());
  try {
    const bc = new BroadcastChannel('balance_sync_channel');
    bc.postMessage({ type: 'BALANCE_UPDATED', coins });
    bc.close();
  } catch(e) {}
  window.dispatchEvent(new Event('balance:changed'));

  if (input) input.value = '';
  updateAdminLiveDisplays();
  logAdminAction(`Added ${amount.toLocaleString()} coins. New balance: ${coins.toLocaleString()} 🪙`);
}

/**
 * Set player coins directly to a specific value
 */
function adminSetCoins() {
  const input = document.getElementById('inputCoinsAdjust');
  const amount = parseInt(input ? input.value : '0', 10);

  if (isNaN(amount) || amount < 0) {
    alert('Please enter a valid non-negative coin amount.');
    return;
  }

  localStorage.setItem('task_game_coins', amount.toString());
  localStorage.setItem('user_coins', amount.toString());
  localStorage.setItem('task_game_coins_alt', amount.toString());
  try {
    const bc = new BroadcastChannel('balance_sync_channel');
    bc.postMessage({ type: 'BALANCE_UPDATED', coins: amount });
    bc.close();
  } catch(e) {}
  window.dispatchEvent(new Event('balance:changed'));
  if (input) input.value = '';
  updateAdminLiveDisplays();
  logAdminAction(`Coins set directly to: ${amount.toLocaleString()} 🪙`);
}

/**
 * Quick preset coin adjustments (+500, +2000, +10000, -500)
 */
function adminQuickCoins(amount) {
  let coins = parseInt(localStorage.getItem('task_game_coins') || localStorage.getItem('user_coins') || '0', 10);
  coins = Math.max(0, coins + amount);
  localStorage.setItem('task_game_coins', coins.toString());
  localStorage.setItem('user_coins', coins.toString());
  localStorage.setItem('task_game_coins_alt', coins.toString());
  try {
    const bc = new BroadcastChannel('balance_sync_channel');
    bc.postMessage({ type: 'BALANCE_UPDATED', coins });
    bc.close();
  } catch(e) {}
  window.dispatchEvent(new Event('balance:changed'));

  updateAdminLiveDisplays();
  const sign = amount > 0 ? `+${amount.toLocaleString()}` : `${amount.toLocaleString()}`;
  logAdminAction(`Quick adjustment: ${sign} coins. New balance: ${coins.toLocaleString()} 🪙`);
}

/**
 * Add stars to player profile
 */
function adminAddStars() {
  const input = document.getElementById('inputStarsAdjust');
  const amount = parseInt(input ? input.value : '0', 10);

  if (isNaN(amount) || amount === 0) {
    alert('Please enter a valid star amount.');
    return;
  }

  let stars = parseInt(localStorage.getItem('task_game_stars') || localStorage.getItem('user_stars') || '0', 10);
  stars = Math.max(0, stars + amount);
  localStorage.setItem('task_game_stars', stars.toString());
  localStorage.setItem('user_stars', stars.toString());
  try {
    const bc = new BroadcastChannel('balance_sync_channel');
    bc.postMessage({ type: 'BALANCE_UPDATED', stars });
    bc.close();
  } catch(e) {}
  window.dispatchEvent(new Event('balance:changed'));

  if (input) input.value = '';
  updateAdminLiveDisplays();
  logAdminAction(`Added ${amount} Stars. Total stars: ${stars} ⭐`);
}

// -----------------------------------------------------------------------------
// Real-time Cloud Data Synchronization for Admin Dashboard
// -----------------------------------------------------------------------------


let _lastAdminTasksSig = '';
let _localTasksWriteGuardUntil = 0;

function initAdminCloudListeners() {
  // 0. Real-time Tasks Listener from Firestore + RTDB (syncs edits/deletes live across Admin, Editor & Home)
  const listenTasks = (window.Firebase && window.Firebase.listenToCloudTasks) || window.listenToCloudTasks;
  if (typeof listenTasks === 'function') {
    listenTasks((cloudTasks) => {
      if (!Array.isArray(cloudTasks)) return;
      const cleanList = cloudTasks.filter(t => t && t.id && !t.isDemo && !String(t.id || '').toLowerCase().includes('demo'));
      const sig = JSON.stringify(cleanList);
      if (Date.now() < _localTasksWriteGuardUntil && sig !== _lastAdminTasksSig) return;
      if (sig === _lastAdminTasksSig && JSON.stringify(tasksData) === sig) return;
      _lastAdminTasksSig = sig;
      tasksData = cleanList;
      try {
        localStorage.setItem(TASKS_STORAGE_KEY, sig);
        localStorage.setItem('admin_tasks', sig);
      } catch (e) {}
      if (typeof refreshOpenAdminTaskViewsLive === "function") refreshOpenAdminTaskViewsLive(); else updateAdminCounters();
    });
  }

  // 1. Real-time Scalable Users Listener (Handles 10,000+ players with lightweight O(N) signature & cache cap)
  const listenUsers = (window.Firebase && window.Firebase.listenToCloudUsers) || window.listenToCloudUsers;
  if (typeof listenUsers === 'function') {
    if (typeof window._adminUsersCloudUnsub === 'function') {
      try { window._adminUsersCloudUnsub(); } catch (e) {}
    }
    window._adminUsersCloudUnsub = listenUsers((cloudUsers) => {
      if (Array.isArray(cloudUsers)) {
        const mapped = [];
        let cSum = 0;
        let sSum = 0;
        let tSum = 0;
        let uMax = 0;
        for (let i = 0; i < cloudUsers.length; i++) {
          const u = cloudUsers[i];
          if (!u || typeof u !== 'object' || isDemoUser(u)) continue;
          const uid = String(u.id || u.uid || '');
          if (!uid) continue;
          const coins = typeof u.coins === 'number' ? u.coins : (parseInt(u.coins || '0', 10) || 0);
          const stars = typeof u.stars === 'number' ? u.stars : (parseInt(u.stars || '0', 10) || 0);
          const tickets = typeof u.tickets === 'number' ? u.tickets : (parseInt(u.tickets || '0', 10) || 0);
          const upd = Number(u.updatedAt || u.lastActive || 0) || 0;
          cSum += coins;
          sSum += stars;
          tSum += tickets;
          if (upd > uMax) uMax = upd;
          mapped.push({
            id: uid,
            name: u.displayName || u.name || 'Player',
            displayName: u.displayName || u.name || 'Player',
            username: u.username || '',
            email: u.email || '',
            avatar: u.avatar || 'avatar-1.png',
            role: u.role === 'vip' ? 'vip' : 'player',
            level: u.level || 'LVL 1 • NOVICE',
            coins,
            stars,
            tickets,
            diamonds: typeof u.diamonds === 'number' ? u.diamonds : (parseInt(u.diamonds || '0', 10) || 0),
            passLevel: typeof u.passLevel === 'number' ? u.passLevel : (parseInt(u.passLevel || '0', 10) || 0),
            eventTasks: parseInt(u.eventTasks || '0', 10) || 0,
            totalTasks: parseInt(u.tasksCompleted ?? u.totalTasks ?? '0', 10) || 0,
            adsWatched: parseInt(u.adsWatched || '0', 10) || 0,
            status: u.status || 'active',
            updatedAt: upd,
            joined: u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Active',
            lastActive: u.lastActive ? new Date(u.lastActive).toLocaleDateString() : 'Recently'
          });
        }
        const firstId = mapped[0] ? mapped[0].id : '';
        const lastId = mapped[mapped.length - 1] ? mapped[mapped.length - 1].id : '';
        const nextSig = `${mapped.length}:${cSum}:${sSum}:${tSum}:${uMax}:${firstId}:${lastId}`;
        if (nextSig !== _lastAdminUsersSig && !(mapped.length > 0 && Date.now() < _adminUsersDeleteAllBlockUntil)) {
          _lastAdminUsersSig = nextSig;
          usersData = mapped;
          if (window.Firebase && typeof window.Firebase.cacheCompactUsersSummary === 'function') {
            window.Firebase.cacheCompactUsersSummary(usersData);
          } else {
            try { localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersData.slice(0, 150))); } catch (e) {}
          }
          if (typeof renderAdminUsersList === "function") renderAdminUsersList();
          updateAdminCounters();
        }
      }
    });
  }

  // 2. Real-time Withdrawals / Requests Listener from Firestore (withdrawals collection)
  const listenWds = (window.Firebase && window.Firebase.listenToCloudWithdrawals) || window.listenToCloudWithdrawals;
  if (typeof listenWds === 'function') {
    listenWds((cloudWds) => {
      if (Array.isArray(cloudWds)) {
        const mappedWds = cloudWds
          .filter(w => w && typeof w === 'object' && w.id && !w.isDemo && !String(w.id || '').toLowerCase().includes('demo') && !['WD-8491', 'WD-8490', 'WD-8489', 'WD-8488'].includes(w.id))
          .map(w => ({
            ...w,
            id: w.id,
            userId: w.userId,
            playerName: w.playerName || w.userName || 'Player',
            playerAvatar: w.playerAvatar || '⚡',
            amount: w.amount !== undefined ? w.amount : (w.rsAmount !== undefined ? w.rsAmount : 100),
            starCost: w.starCost !== undefined ? w.starCost : (w.stars || 0),
            method: w.method || w.title || 'Amazon Gift Card',
            contactInfo: w.contactInfo || w.userEmail || w.userWhatsapp || w.whatsapp || '',
            contactType: w.contactType || (String(w.contactInfo || w.userEmail || '').includes('@') ? 'email' : 'mobile'),
            details: w.details || w.voucherCode || 'Voucher Claim',
            deliveryLink: w.deliveryLink || w.link || '',
            deliveryStatus: w.deliveryStatus || (w.status === 'rejected' ? 'Rejected' : 'Processing (Up to 10 Days)'),
            status: w.status || 'pending',
            createdAt: w.createdAt || w.timestamp || Date.now(),
            time: w.time || (w.createdAt ? new Date(w.createdAt).toLocaleString() : 'Recently')
          }));
        const nextWdSig = JSON.stringify(mappedWds.map(w => [w.id, w.status, w.deliveryStatus, w.deliveryLink]));
        if (nextWdSig !== _lastAdminWdsSig || mappedWds.length !== withdrawalsData.length) {
          _lastAdminWdsSig = nextWdSig;
          withdrawalsData = mappedWds;
          localStorage.setItem(WITHDRAW_STORAGE_KEY, JSON.stringify(withdrawalsData));
          if (typeof renderAdminWithdrawalsList === "function") renderAdminWithdrawalsList();
          updateAdminCounters();
        }
      }
    });
  }

  // 3. Real-time Player Feedback & Support Ticket Listener from Firestore + RTDB (feedbacks)
  const listenFbs = (window.Firebase && window.Firebase.listenToCloudFeedbacks) || window.listenToCloudFeedbacks;
  if (typeof listenFbs === 'function') {
    if (typeof window._adminFeedbackCloudUnsub === 'function') {
      try { window._adminFeedbackCloudUnsub(); } catch (e) {}
    }
    window._adminFeedbackCloudUnsub = listenFbs((cloudFeedbacks) => {
      if (Array.isArray(cloudFeedbacks)) {
        if (typeof renderAdminFeedbackList === "function") renderAdminFeedbackList(); else updateAdminCounters();
      }
    });
  }

  // 4. Real-time App Settings, Pass Event & Ads Manager Listener
  if (window.Firebase && typeof window.Firebase.listenToCloudAppSettings === 'function') {
    if (typeof window._adminSettingsCloudUnsub === 'function') {
      try { window._adminSettingsCloudUnsub(); } catch (e) {}
    }
    window._adminSettingsCloudUnsub = window.Firebase.listenToCloudAppSettings(() => {
      if (typeof loadAdminAppSettingsUI === 'function') loadAdminAppSettingsUI();
    });
  }
  if (window.Firebase && typeof window.Firebase.listenToPassEvent === 'function') {
    if (typeof window._adminPassCloudUnsub === 'function') {
      try { window._adminPassCloudUnsub(); } catch (e) {}
    }
    window._adminPassCloudUnsub = window.Firebase.listenToPassEvent(() => {
      if (typeof renderAdminPassPanel === 'function') renderAdminPassPanel();
    });
  }
  if (window.Firebase && typeof window.Firebase.listenToAdConfig === 'function') {
    if (typeof window._adminAdConfigUnsub === 'function') {
      try { window._adminAdConfigUnsub(); } catch (e) {}
    }
    window._adminAdConfigUnsub = window.Firebase.listenToAdConfig((adData) => {
      if (typeof loadAdminAdConfigUI === "function") loadAdminAdConfigUI(adData);
    });
  }
}


function persistAppSettingsLocally(partialSettings) {
  try {
    const base = (window.TapEmpireUtils && typeof window.TapEmpireUtils.getAppSettings === 'function')
      ? window.TapEmpireUtils.getAppSettings()
      : JSON.parse(localStorage.getItem('tap_empire_app_settings') || '{}');
    const safeBase = (base && typeof base === 'object') ? base : {};
    const inc = (partialSettings && typeof partialSettings === 'object') ? partialSettings : {};
    const next = {
      ...safeBase,
      ...inc,
      seasonPass: { ...(safeBase.seasonPass || {}), ...(inc.seasonPass || {}) },
      passMegaEvents: { ...(safeBase.passMegaEvents || {}), ...(inc.passMegaEvents || {}), events: [] },
      updatedAt: Date.now()
    };
    if (inc.walletOffers && typeof inc.walletOffers === 'object') {
      const baseWo = (safeBase.walletOffers && typeof safeBase.walletOffers === 'object') ? safeBase.walletOffers : {};
      next.walletOffers = {
        ...baseWo,
        ...inc.walletOffers,
        ultraMilestones: Array.isArray(inc.walletOffers.ultraMilestones)
          ? inc.walletOffers.ultraMilestones
          : baseWo.ultraMilestones
      };
    }
    localStorage.setItem('tap_empire_app_settings', JSON.stringify(next));
  } catch (e) {}
}

async function runCloudSaveWithTimeout(promiseFactory, timeoutMs = 2500) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { ok: false, offline: true };
  }
  let timerId = null;
  try {
    const res = await Promise.race([
      Promise.resolve().then(promiseFactory),
      new Promise((_, reject) => {
        timerId = setTimeout(() => reject(new Error('CLOUD_SAVE_TIMEOUT')), timeoutMs);
      })
    ]);
    return { ok: res !== false, offline: res === false };
  } catch (err) {
    if (err && err.message === 'CLOUD_SAVE_TIMEOUT') {
      return { ok: false, timedOut: true };
    }
    return { ok: false, error: err };
  } finally {
    if (timerId) clearTimeout(timerId);
  }
}


function showToast(msg, duration = 2500) {
  const toast = document.getElementById('profileToast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove('show');
  }, duration);
}


// -----------------------------------------------------------------------------
// SESSION-WISE LEADERBOARD DATA STORE & ARCHIVE (PROFILE ADMIN)
// -----------------------------------------------------------------------------



window.initAdminCloudListeners = initAdminCloudListeners;
window.escapeHtml = escapeHtml;
window.showToast = showToast;
window.persistAppSettingsLocally = persistAppSettingsLocally;
window.runCloudSaveWithTimeout = runCloudSaveWithTimeout;
window.updateAdminCounters = updateAdminCounters;
window.renderCurrentAdminSubView = renderCurrentAdminSubView;

window.addEventListener('firebase:ready', () => { initAdminCloudListeners(); });
document.addEventListener('DOMContentLoaded', () => {
  currentAdminSubView = getAdminCurrentPageKey();
  initAdminCloudListeners();
  updateAdminLiveDisplays();
  switchProfileTab('admin');
  switchAdminSubView(currentAdminSubView);
});
