import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  writeBatch
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import {
  getDatabase,
  ref,
  get as rtdbGet,
  set as rtdbSet,
  update as rtdbUpdate,
  remove as rtdbRemove,
  onValue
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';

const firebaseConfig = {
  apiKey: "AIzaSyCmtznxs_VO7hJFtBFABF4IXskhWb25yyo",
  authDomain: "taskads-f894a.firebaseapp.com",
  databaseURL: "https://taskads-f894a-default-rtdb.firebaseio.com",
  projectId: "taskads-f894a",
  storageBucket: "taskads-f894a.firebasestorage.app",
  messagingSenderId: "365573359165",
  appId: "1:365573359165:web:5733197eae26d52fe00c54",
  measurementId: "G-P95N2RG5NN"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const rtdb = getDatabase(app);

let currentAuthUser = null;
let authReadyPromise = null;

function ensureAuth() {
  if (currentAuthUser) return Promise.resolve(currentAuthUser);
  if (authReadyPromise) return authReadyPromise;

  authReadyPromise = new Promise((resolve) => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        currentAuthUser = user;
        unsub();
        resolve(user);
      } else {
        try {
          const cred = await signInAnonymously(auth);
          currentAuthUser = cred.user;
          unsub();
          resolve(cred.user);
        } catch (err) {
          console.warn('Anonymous auth failed:', err);
          resolve(null);
        }
      }
    });
  });
  return authReadyPromise;
}

function getEffectivePlayerUid() {
  return (currentAuthUser && currentAuthUser.uid) || 'admin_400kp';
}

function sanitizeNonNeg(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function sanitizeUserPayload(user) {
  const coins = sanitizeNonNeg(user.coins, 0);
  const stars = sanitizeNonNeg(user.stars, 0);
  const tickets = sanitizeNonNeg(user.tickets, 0);
  const diamonds = sanitizeNonNeg(user.diamonds, 0);
  const ultraCredits = sanitizeNonNeg(user.ultraCredits, 0);
  const ultraTotalCompleted = sanitizeNonNeg(user.ultraTotalCompleted, 0);
  const role = user.role === 'vip' ? 'vip' : 'player';
  const status = user.status === 'suspended' ? 'suspended' : 'active';
  const displayName = String(user.displayName || user.name || 'Player').trim() || 'Player';
  const now = Date.now();

  return {
    ...user,
    id: String(user.id || user.uid || ''),
    displayName,
    name: displayName,
    displayNameLower: displayName.toLowerCase(),
    role,
    status,
    coins,
    stars,
    tickets,
    diamonds,
    ultraCredits,
    ultraTotalCompleted,
    updatedAt: now
  };
}

async function acquireSingleAdminLock(devId, sessTok) {
  const user = await ensureAuth();
  if (!user) return { ok: false, error: 'Firebase authentication failed.' };

  const now = Date.now();
  const payload = {
    active: true,
    adminUser: '400@kp',
    holderAuthUid: user.uid,
    holderDeviceId: devId || 'admin_device',
    sessionToken: sessTok || 'admin_session',
    updatedAt: now
  };

  try {
    await setDoc(doc(db, 'system', 'admin_lock'), payload, { merge: true });
  } catch (err) {
    console.warn('Firestore admin_lock write warning:', err);
  }

  try {
    await rtdbSet(ref(rtdb, 'system/admin_lock'), payload);
  } catch (err) {
    console.warn('RTDB admin_lock write warning:', err);
  }

  return { ok: true };
}

async function heartbeatSingleAdminLock(devId, sessTok) {
  const user = await ensureAuth();
  if (!user) return;
  const now = Date.now();
  const payload = {
    active: true,
    adminUser: '400@kp',
    holderAuthUid: user.uid,
    holderDeviceId: devId || 'admin_device',
    sessionToken: sessTok || 'admin_session',
    updatedAt: now
  };

  try {
    await setDoc(doc(db, 'system', 'admin_lock'), payload, { merge: true });
  } catch (e) {}
  try {
    await rtdbUpdate(ref(rtdb, 'system/admin_lock'), payload);
  } catch (e) {}
}

async function releaseSingleAdminLock(sessTok) {
  const user = await ensureAuth();
  if (!user) return;
  const payload = {
    active: false,
    sessionToken: sessTok || '',
    updatedAt: Date.now()
  };
  try {
    await setDoc(doc(db, 'system', 'admin_lock'), payload, { merge: true });
  } catch (e) {}
  try {
    await rtdbUpdate(ref(rtdb, 'system/admin_lock'), payload);
  } catch (e) {}
}

function listenToAdminLock(cb) {
  if (typeof cb !== 'function') return () => {};
  const unsub = onSnapshot(doc(db, 'system', 'admin_lock'), (snap) => {
    if (snap.exists()) cb(snap.data());
  }, () => {});
  return unsub;
}

function listenToCloudTasks(cb) {
  if (typeof cb !== 'function') return () => {};
  const unsubFs = onSnapshot(doc(db, 'system', 'tasks_config'), (snap) => {
    if (snap.exists()) {
      const data = snap.data();
      if (Array.isArray(data.tasks)) cb(data.tasks);
    }
  }, () => {});

  const unsubRtdb = onValue(ref(rtdb, 'system/tasks_config'), (snap) => {
    const data = snap.val();
    if (data && Array.isArray(data.tasks)) {
      cb(data.tasks);
    }
  }, () => {});

  return () => {
    try { unsubFs(); } catch (e) {}
    try { unsubRtdb(); } catch (e) {}
  };
}

async function saveTasksToCloud(tasks) {
  await ensureAuth();
  const list = Array.isArray(tasks) ? tasks : [];
  const payload = {
    tasks: list,
    updatedAt: Date.now()
  };
  const results = await Promise.allSettled([
    setDoc(doc(db, 'system', 'tasks_config'), payload, { merge: true }),
    rtdbSet(ref(rtdb, 'system/tasks_config'), payload),
    setDoc(doc(db, 'referral_codes', 'GLOBAL_TASKS'), payload, { merge: true }),
    rtdbSet(ref(rtdb, 'referral_codes/GLOBAL_TASKS'), payload)
  ]);
  return { ok: results.some(r => r.status === 'fulfilled') };
}

function listenToCloudUsers(cb) {
  if (typeof cb !== 'function') return () => {};
  let latestUsers = [];

  const unsubFs = onSnapshot(collection(db, 'users'), (snap) => {
    const list = [];
    snap.forEach((d) => {
      list.push({ id: d.id, ...d.data() });
    });
    if (list.length > 0 || latestUsers.length === 0) {
      latestUsers = list;
      cb(list);
    }
  }, () => {});

  const unsubRtdb = onValue(ref(rtdb, 'users'), (snap) => {
    const val = snap.val();
    if (val && typeof val === 'object') {
      const list = Object.entries(val).map(([id, data]) => ({ id, ...(data || {}) }));
      if (list.length > 0 && latestUsers.length === 0) {
        latestUsers = list;
        cb(list);
      }
    }
  }, () => {});

  return () => {
    try { unsubFs(); } catch (e) {}
    try { unsubRtdb(); } catch (e) {}
  };
}

async function saveUserToCloud(userObj) {
  await ensureAuth();
  const clean = sanitizeUserPayload(userObj || {});
  if (!clean.id) return { ok: false, error: 'Missing user ID' };

  const results = await Promise.allSettled([
    setDoc(doc(db, 'users', clean.id), clean, { merge: true }),
    rtdbUpdate(ref(rtdb, `users/${clean.id}`), clean)
  ]);
  return { ok: results.some(r => r.status === 'fulfilled') };
}

async function isPlayerNameTaken(name, excludeUid) {
  await ensureAuth();
  const target = String(name || '').trim().toLowerCase();
  if (!target) return false;
  try {
    const q = query(collection(db, 'users'), where('displayNameLower', '==', target));
    const snap = await getDocs(q);
    let taken = false;
    snap.forEach((d) => {
      if (d.id !== excludeUid) taken = true;
    });
    return taken;
  } catch (e) {
    return false;
  }
}

function cacheCompactUsersSummary(users) {
  try {
    const list = Array.isArray(users) ? users.slice(0, 150) : [];
    localStorage.setItem('task_game_users', JSON.stringify(list));
  } catch (e) {}
}

async function resetUserAccountInCloud(uid) {
  await ensureAuth();
  if (!uid) return { ok: false };
  const resetPatch = {
    coins: 0,
    stars: 0,
    tickets: 0,
    diamonds: 0,
    ultraCredits: 0,
    ultraTotalCompleted: 0,
    eventTasks: 0,
    tasksCompleted: 0,
    totalTasks: 0,
    adsWatched: 0,
    passLevel: 0,
    updatedAt: Date.now()
  };
  await Promise.allSettled([
    setDoc(doc(db, 'users', uid), resetPatch, { merge: true }),
    rtdbUpdate(ref(rtdb, `users/${uid}`), resetPatch)
  ]);
  return { ok: true };
}

async function resetAllUsersInCloud() {
  await ensureAuth();
  try {
    const snap = await getDocs(collection(db, 'users'));
    const batch = writeBatch(db);
    const resetPatch = {
      coins: 0,
      stars: 0,
      tickets: 0,
      diamonds: 0,
      ultraCredits: 0,
      ultraTotalCompleted: 0,
      eventTasks: 0,
      tasksCompleted: 0,
      totalTasks: 0,
      adsWatched: 0,
      passLevel: 0,
      updatedAt: Date.now()
    };
    snap.forEach((d) => {
      batch.set(d.ref, resetPatch, { merge: true });
    });
    await batch.commit();

    const rtdbSnap = await rtdbGet(ref(rtdb, 'users'));
    const rtdbVal = rtdbSnap.val();
    if (rtdbVal && typeof rtdbVal === 'object') {
      const updates = {};
      Object.keys(rtdbVal).forEach((uid) => {
        Object.entries(resetPatch).forEach(([k, v]) => {
          updates[`users/${uid}/${k}`] = v;
        });
      });
      await rtdbUpdate(ref(rtdb), updates);
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e };
  }
}

async function deleteUserFromCloud(uid) {
  await ensureAuth();
  if (!uid) return { ok: false };
  await Promise.allSettled([
    deleteDoc(doc(db, 'users', uid)),
    rtdbRemove(ref(rtdb, `users/${uid}`)),
    deleteDoc(doc(db, 'players_data', uid)),
    rtdbRemove(ref(rtdb, `players_data/${uid}`))
  ]);
  return { ok: true };
}

async function deleteAllUsersFromCloud() {
  await ensureAuth();
  try {
    const snap = await getDocs(collection(db, 'users'));
    const batch = writeBatch(db);
    snap.forEach((d) => batch.delete(d.ref));
    await batch.commit();
    await rtdbRemove(ref(rtdb, 'users'));
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e };
  }
}

function resetLocalPlayerSessionKeys() {
  try {
    localStorage.setItem('task_game_coins', '0');
    localStorage.setItem('task_game_stars', '0');
    localStorage.setItem('task_game_total_tasks', '0');
    localStorage.setItem('task_game_event_tasks', '0');
  } catch (e) {}
}

function listenToCloudWithdrawals(cb) {
  if (typeof cb !== 'function') return () => {};
  let latest = [];

  const unsubFs = onSnapshot(collection(db, 'withdrawals'), (snap) => {
    const list = [];
    snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
    if (list.length > 0 || latest.length === 0) {
      latest = list;
      cb(list);
    }
  }, () => {});

  const unsubRtdb = onValue(ref(rtdb, 'withdrawals'), (snap) => {
    const val = snap.val();
    if (val && typeof val === 'object') {
      const list = Object.entries(val).map(([id, data]) => ({ id, ...(data || {}) }));
      if (list.length > 0 && latest.length === 0) {
        latest = list;
        cb(list);
      }
    }
  }, () => {});

  return () => {
    try { unsubFs(); } catch (e) {}
    try { unsubRtdb(); } catch (e) {}
  };
}

async function saveWithdrawalToCloud(wd) {
  await ensureAuth();
  if (!wd || !wd.id) return { ok: false };
  const payload = { ...wd, updatedAt: Date.now() };
  await Promise.allSettled([
    setDoc(doc(db, 'withdrawals', wd.id), payload, { merge: true }),
    rtdbUpdate(ref(rtdb, `withdrawals/${wd.id}`), payload)
  ]);
  return { ok: true };
}

async function processWithdrawalDecisionInCloud({ id, status, reason, deliveryLink, deliveryStatus }) {
  await ensureAuth();
  if (!id) return { ok: false };
  const patch = {
    status: status || 'pending',
    updatedAt: Date.now()
  };
  if (reason !== undefined) patch.reason = reason;
  if (deliveryLink !== undefined) patch.deliveryLink = deliveryLink;
  if (deliveryStatus !== undefined) patch.deliveryStatus = deliveryStatus;

  const results = await Promise.allSettled([
    setDoc(doc(db, 'withdrawals', id), patch, { merge: true }),
    rtdbUpdate(ref(rtdb, `withdrawals/${id}`), patch)
  ]);
  return { ok: results.some(r => r.status === 'fulfilled') };
}

async function updateWithdrawalDeliveryInCloud({ id, deliveryStatus, deliveryLink }) {
  await ensureAuth();
  if (!id) return { ok: false };
  const patch = {
    deliveryStatus: deliveryStatus || 'Processing (Up to 10 Days)',
    deliveryLink: deliveryLink || '',
    deliveryUpdatedAt: Date.now(),
    updatedAt: Date.now()
  };
  await Promise.allSettled([
    setDoc(doc(db, 'withdrawals', id), patch, { merge: true }),
    rtdbUpdate(ref(rtdb, `withdrawals/${id}`), patch)
  ]);
  return { ok: true };
}

function listenToCloudFeedbacks(cb) {
  if (typeof cb !== 'function') return () => {};
  const unsubFs = onSnapshot(collection(db, 'feedbacks'), (snap) => {
    const list = [];
    snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
    try {
      localStorage.setItem('task_game_feedbacks', JSON.stringify(list));
    } catch (e) {}
    cb(list);
  }, () => {});

  const unsubRtdb = onValue(ref(rtdb, 'feedbacks'), (snap) => {
    const val = snap.val();
    if (val && typeof val === 'object') {
      const list = Object.entries(val).map(([id, data]) => ({ id, ...(data || {}) }));
      cb(list);
    }
  }, () => {});

  return () => {
    try { unsubFs(); } catch (e) {}
    try { unsubRtdb(); } catch (e) {}
  };
}

async function deleteFeedbackFromCloud(fbId) {
  await ensureAuth();
  if (!fbId) return { ok: false };
  await Promise.allSettled([
    deleteDoc(doc(db, 'feedbacks', fbId)),
    rtdbRemove(ref(rtdb, `feedbacks/${fbId}`))
  ]);
  return { ok: true };
}

async function clearAllFeedbacksInCloud() {
  await ensureAuth();
  try {
    const snap = await getDocs(collection(db, 'feedbacks'));
    const batch = writeBatch(db);
    snap.forEach((d) => batch.delete(d.ref));
    await batch.commit();
    await rtdbRemove(ref(rtdb, 'feedbacks'));
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e };
  }
}

async function saveGlobalLeaderboardEventToCloud(eventData) {
  await ensureAuth();
  const payload = { ...(eventData || {}), updatedAt: Date.now() };
  await Promise.allSettled([
    setDoc(doc(db, 'system', 'leaderboard_event'), payload, { merge: true }),
    rtdbSet(ref(rtdb, 'system/leaderboard_event'), payload)
  ]);
  return { ok: true };
}

async function saveLeaderboardSessionsToCloud(sessionsData) {
  await ensureAuth();
  const payload = {
    sessions: Array.isArray(sessionsData) ? sessionsData : [],
    updatedAt: Date.now()
  };
  await Promise.allSettled([
    setDoc(doc(db, 'system', 'leaderboard_sessions'), payload, { merge: true }),
    rtdbSet(ref(rtdb, 'system/leaderboard_sessions'), payload),
    setDoc(doc(db, 'referral_codes', 'LEADERBOARD_SESSIONS'), payload, { merge: true }),
    rtdbSet(ref(rtdb, 'referral_codes/LEADERBOARD_SESSIONS'), payload)
  ]);
  return { ok: true };
}

const APP_SETTINGS_KEY = 'tap_empire_app_settings';
const PASS_EVENT_KEY = 'tap_empire_pass_event';

function getAppSettings() {
  try {
    const raw = localStorage.getItem(APP_SETTINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return {
    eventLevels: [],
    dailyWithdrawLimit: 3,
    minWithdrawStars: 100
  };
}

async function saveAppSettingsToCloud(settings) {
  await ensureAuth();
  const payload = { ...(settings || {}), updatedAt: Date.now() };
  try {
    localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(payload));
  } catch (e) {}

  try {
    await Promise.allSettled([
      setDoc(doc(db, 'system', 'app_settings'), payload, { merge: true }),
      rtdbSet(ref(rtdb, 'system/app_settings'), payload),
      setDoc(doc(db, 'referral_codes', 'GLOBAL_APP_SETTINGS'), payload, { merge: true }),
      rtdbSet(ref(rtdb, 'referral_codes/GLOBAL_APP_SETTINGS'), payload)
    ]);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err };
  }
}

function getPassEventState() {
  try {
    const raw = localStorage.getItem(PASS_EVENT_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  const now = Date.now();
  return {
    seasonNumber: 1,
    startTime: now,
    endTime: now + 7 * 24 * 60 * 60 * 1000,
    cycleDurationMs: 7 * 24 * 60 * 60 * 1000
  };
}

async function savePassEventToCloud(eventState) {
  await ensureAuth();
  const now = Date.now();
  const state = {
    seasonNumber: Number(eventState?.seasonNumber || 1),
    startTime: Number(eventState?.startTime || now),
    endTime: Number(eventState?.endTime || (now + 7 * 24 * 60 * 60 * 1000)),
    ...(eventState || {}),
    updatedAt: now
  };
  try {
    localStorage.setItem(PASS_EVENT_KEY, JSON.stringify(state));
  } catch (e) {}

  await Promise.allSettled([
    setDoc(doc(db, 'pass_events', 'current'), state, { merge: true }),
    rtdbSet(ref(rtdb, 'pass_events/current'), state)
  ]);
  return { ok: true };
}

window.Firebase = {
  app,
  auth,
  db,
  rtdb,
  getEffectivePlayerUid,
  acquireSingleAdminLock,
  heartbeatSingleAdminLock,
  releaseSingleAdminLock,
  listenToAdminLock,
  listenToCloudTasks,
  saveTasksToCloud,
  listenToCloudUsers,
  saveUserToCloud,
  isPlayerNameTaken,
  cacheCompactUsersSummary,
  resetUserAccountInCloud,
  resetAllUsersInCloud,
  deleteUserFromCloud,
  deleteAllUsersFromCloud,
  resetLocalPlayerSessionKeys,
  listenToCloudWithdrawals,
  saveWithdrawalToCloud,
  processWithdrawalDecisionInCloud,
  updateWithdrawalDeliveryInCloud,
  listenToCloudFeedbacks,
  deleteFeedbackFromCloud,
  clearAllFeedbacksInCloud,
  saveGlobalLeaderboardEventToCloud,
  saveLeaderboardSessionsToCloud
};

window.TapEmpireUtils = {
  getAppSettings,
  saveAppSettingsToCloud,
  getPassEventState,
  savePassEventToCloud
};

(async () => {
  await ensureAuth();
  await acquireSingleAdminLock('admin_standalone', 'adm_tok_' + Date.now());
  window.dispatchEvent(new CustomEvent('firebase:ready'));
})();
