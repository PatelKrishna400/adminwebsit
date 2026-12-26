import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  writeBatch,
  onSnapshot
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import {
  getDatabase,
  ref,
  set as rtdbSet,
  update as rtdbUpdate,
  remove as rtdbRemove,
  onValue
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';

const firebaseConfig = {
  apiKey: "AIzaSyDdQP4WSk-5ODP1SxvpyPHfzpuTalaa4ME",
  authDomain: "websit-f161d.firebaseapp.com",
  databaseURL: "https://websit-f161d-default-rtdb.firebaseio.com",
  projectId: "websit-f161d",
  storageBucket: "websit-f161d.firebasestorage.app",
  messagingSenderId: "713686751904",
  appId: "1:713686751904:web:fa8bc882714a16cc3b07c5",
  measurementId: "G-SE43CCBVEH"
};

const app = initializeApp(firebaseConfig);
let analytics = null;
isAnalyticsSupported().then((ok) => { if (ok) analytics = getAnalytics(app); }).catch(() => {});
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

function sanitizeForCloud(obj) {
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch (e) {
    return obj;
  }
}

async function ensureAdminLock() {
  const user = await ensureAuth();
  if (!user) return { ok: false };
  const payload = {
    active: true,
    adminUser: '400@kp',
    holderAuthUid: user.uid,
    holderDeviceId: 'admin_standalone',
    updatedAt: Date.now()
  };
  try { await setDoc(doc(db, 'system', 'admin_lock'), payload, { merge: true }); } catch (e) {}
  try { await rtdbSet(ref(rtdb, 'system/admin_lock'), payload); } catch (e) {}
  return { ok: true, uid: user.uid };
}

const DEMO_USER_IDS = new Set(['usr_2', 'usr_3', 'usr_4', 'usr_5', 'usr_6']);
const DEMO_USER_NAMES = new Set(['User 2', 'CyberHunter', 'NeonBlaze', 'ShadowNova', 'PixelMaster']);
const DEMO_TASK_PREFIX_RE = /^(comm_mission|coin_mission|star_mission|pro_mission|ultra_mission|quiz_task)_/i;

function isDemoTask(t) {
  if (!t || typeof t !== 'object') return true;
  if (t.isDemo === true) return true;
  const id = String(t.id || '').toLowerCase();
  if (!id || DEMO_TASK_PREFIX_RE.test(id) || id.includes('demo') || id.includes('mock')) return true;
  return false;
}

function isDemoUser(u) {
  if (!u || typeof u !== 'object') return true;
  if (u.isDemo === true) return true;
  const id = String(u.id || u.uid || '');
  const name = String(u.displayName || u.name || '');
  if (!id || DEMO_USER_IDS.has(id) || DEMO_USER_NAMES.has(name)) return true;
  if (id.toLowerCase().startsWith('mock_') || id.toLowerCase().startsWith('demo_')) return true;
  return false;
}

function extractTasks(data) {
  if (!data) return null;
  if (Array.isArray(data)) return data.filter(t => !isDemoTask(t));
  if (Array.isArray(data.tasks)) return data.tasks.filter(t => !isDemoTask(t));
  if (typeof data.tasksJson === 'string' && data.tasksJson.trim()) {
    try {
      const parsed = JSON.parse(data.tasksJson);
      if (Array.isArray(parsed)) return parsed.filter(t => !isDemoTask(t));
    } catch (e) {}
  }
  return null;
}

let _latestTaskWriteTs = 0;

function listenToCloudTasks(cb) {
  if (typeof cb !== 'function') return () => {};
  let latestTs = 0;
  let cancelled = false;
  let u1 = () => {}, u2 = () => {}, u3 = () => {}, u4 = () => {};

  const handle = (raw) => {
    if (cancelled) return;
    const list = extractTasks(raw);
    if (!Array.isArray(list)) return;
    const ts = Number((raw && raw.updatedAt) || 0) || 0;
    if (Math.max(latestTs, _latestTaskWriteTs) > 0 && ts < Math.max(latestTs, _latestTaskWriteTs)) return;
    if (ts > latestTs) latestTs = ts;
    cb(list);
  };

  ensureAdminLock().then(() => {
    if (cancelled) return;
    u1 = onSnapshot(doc(db, 'referral_codes', 'GLOBAL_TASKS'), (s) => { if (s.exists()) handle(s.data()); }, () => {});
    u2 = onSnapshot(doc(db, 'system', 'tasks_config'), (s) => { if (s.exists()) handle(s.data()); }, () => {});
    u3 = onValue(ref(rtdb, 'system/tasks_config'), (s) => { if (s.exists()) handle(s.val()); }, () => {});
    u4 = onValue(ref(rtdb, 'referral_codes/GLOBAL_TASKS'), (s) => { if (s.exists()) handle(s.val()); }, () => {});
  });

  return () => {
    cancelled = true;
    try { u1(); u2(); u3(); u4(); } catch (e) {}
  };
}

async function saveTasksToCloud(tasks, clientTs) {
  const now = Math.max(Date.now(), Number(clientTs || 0) || 0);
  if (now > _latestTaskWriteTs) _latestTaskWriteTs = now;
  const lock = await ensureAdminLock();
  const list = Array.isArray(tasks) ? tasks : [];
  const tasksJson = JSON.stringify(list);
  const sysPayload = sanitizeForCloud({ tasks: list, tasksJson, updatedAt: now });
  const globalPayload = sanitizeForCloud({
    code: 'GLOBAL_TASKS',
    userId: lock.uid || 'admin_400kp',
    rewardCoins: 0,
    tasks: list,
    tasksJson,
    updatedAt: now
  });
  const res = await Promise.allSettled([
    setDoc(doc(db, 'system', 'tasks_config'), sysPayload, { merge: true }),
    rtdbSet(ref(rtdb, 'system/tasks_config'), sysPayload),
    setDoc(doc(db, 'referral_codes', 'GLOBAL_TASKS'), globalPayload, { merge: true }),
    rtdbSet(ref(rtdb, 'referral_codes/GLOBAL_TASKS'), globalPayload)
  ]);
  return { ok: res.some(r => r.status === 'fulfilled') };
}

function listenToCloudUsers(cb) {
  if (typeof cb !== 'function') return () => {};
  let fsList = [], rtdbList = [], fsReady = false, rtdbReady = false, cancelled = false;
  let uFs = () => {}, uRtdb = () => {};

  const emit = () => {
    if (!fsReady && !rtdbReady) return;
    const map = new Map();
    [...fsList, ...rtdbList].forEach((u) => {
      if (isDemoUser(u)) return;
      const id = String(u.id || u.uid);
      const prev = map.get(id);
      if (!prev || Number(u.updatedAt || 0) >= Number(prev.updatedAt || 0)) {
        map.set(id, { ...(prev || {}), ...u, id });
      }
    });
    cb(Array.from(map.values()));
  };

  ensureAdminLock().then(() => {
    if (cancelled) return;
    uFs = onSnapshot(collection(db, 'users'), (snap) => {
      fsReady = true;
      const arr = [];
      snap.forEach((d) => arr.push({ id: d.id, ...d.data() }));
      fsList = arr;
      emit();
    }, () => {});
    uRtdb = onValue(ref(rtdb, 'users'), (snap) => {
      rtdbReady = true;
      const val = snap.val();
      rtdbList = (val && typeof val === 'object') ? Object.entries(val).map(([id, d]) => ({ id, ...(d || {}) })) : [];
      emit();
    }, () => {});
  });

  return () => {
    cancelled = true;
    try { uFs(); uRtdb(); } catch (e) {}
  };
}

function listenToAdConfig(cb) {
  if (typeof cb !== 'function') return () => {};
  let latestTs = 0, cancelled = false;
  let uFs = () => {}, uRtdb = () => {};

  const apply = (raw) => {
    if (cancelled || !raw || typeof raw !== 'object') return;
    const ts = Number(raw.updatedAt || 0) || 0;
    if (latestTs > 0 && ts < latestTs) return;
    if (ts > latestTs) latestTs = ts;
    cb(raw);
  };

  ensureAdminLock().then(() => {
    if (cancelled) return;
    uFs = onSnapshot(doc(db, 'system', 'ad_config'), (s) => { if (s.exists()) apply(s.data()); }, () => {});
    uRtdb = onValue(ref(rtdb, 'system/ad_config'), (s) => { if (s.exists()) apply(s.val()); }, () => {});
  });

  return () => {
    cancelled = true;
    try { uFs(); uRtdb(); } catch (e) {}
  };
}

async function saveAdConfigToCloud(cfg) {
  await ensureAdminLock();
  const payload = sanitizeForCloud({ ...(cfg || {}), updatedAt: Date.now() });
  const res = await Promise.allSettled([
    setDoc(doc(db, 'system', 'ad_config'), payload, { merge: true }),
    rtdbUpdate(ref(rtdb, 'system/ad_config'), payload)
  ]);
  return { ok: res.some(r => r.status === 'fulfilled'), data: payload };
}

async function saveUserToCloud(userObj) {
  if (!userObj || !userObj.id) return { ok: false };
  await ensureAdminLock();
  const payload = sanitizeForCloud({
    ...userObj,
    displayName: userObj.displayName || userObj.name || 'Player',
    name: userObj.name || userObj.displayName || 'Player',
    updatedAt: Date.now()
  });
  const res = await Promise.allSettled([
    setDoc(doc(db, 'users', String(payload.id)), payload, { merge: true }),
    rtdbUpdate(ref(rtdb, `users/${payload.id}`), payload)
  ]);
  return { ok: res.some(r => r.status === 'fulfilled') };
}

async function deleteUserFromCloud(uid) {
  if (!uid) return { ok: false };
  await ensureAdminLock();
  const res = await Promise.allSettled([
    deleteDoc(doc(db, 'users', String(uid))),
    rtdbRemove(ref(rtdb, `users/${uid}`)),
    deleteDoc(doc(db, 'players_data', String(uid))),
    rtdbRemove(ref(rtdb, `players_data/${uid}`))
  ]);
  return { ok: res.some(r => r.status === 'fulfilled') };
}

async function deleteAllUsersFromCloud() {
  await ensureAdminLock();
  try {
    const snap = await getDocs(collection(db, 'users'));
    const batch = writeBatch(db);
    snap.forEach((d) => batch.delete(d.ref));
    await batch.commit();
    await rtdbRemove(ref(rtdb, 'users'));
    return { ok: true };
  } catch (e) {
    return { ok: false };
  }
}

function listenToCloudWithdrawals(cb) {
  if (typeof cb !== 'function') return () => {};
  let fsList = [], rtdbList = [], fsReady = false, rtdbReady = false, cancelled = false;
  let uFs = () => {}, uRtdb = () => {};

  const emit = () => {
    if (!fsReady && !rtdbReady) return;
    const map = new Map();
    [...fsList, ...rtdbList].forEach((w) => {
      if (!w || !w.id || w.isDemo) return;
      const id = String(w.id);
      const prev = map.get(id);
      if (!prev || Number(w.updatedAt || w.createdAt || 0) >= Number(prev.updatedAt || prev.createdAt || 0)) {
        map.set(id, { ...(prev || {}), ...w, id });
      }
    });
    cb(Array.from(map.values()).sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0)));
  };

  ensureAdminLock().then(() => {
    if (cancelled) return;
    uFs = onSnapshot(collection(db, 'withdrawals'), (snap) => {
      fsReady = true;
      const arr = [];
      snap.forEach((d) => arr.push({ id: d.id, ...d.data() }));
      fsList = arr;
      emit();
    }, () => {});
    uRtdb = onValue(ref(rtdb, 'withdrawals'), (snap) => {
      rtdbReady = true;
      const val = snap.val();
      rtdbList = (val && typeof val === 'object') ? Object.entries(val).map(([id, d]) => ({ id, ...(d || {}) })) : [];
      emit();
    }, () => {});
  });

  return () => {
    cancelled = true;
    try { uFs(); uRtdb(); } catch (e) {}
  };
}

async function updateWithdrawalInCloud(id, patch) {
  if (!id) return { ok: false };
  await ensureAdminLock();
  const payload = sanitizeForCloud({ ...(patch || {}), updatedAt: Date.now() });
  const res = await Promise.allSettled([
    setDoc(doc(db, 'withdrawals', String(id)), payload, { merge: true }),
    rtdbUpdate(ref(rtdb, `withdrawals/${id}`), payload)
  ]);
  return { ok: res.some(r => r.status === 'fulfilled') };
}

async function deleteWithdrawalFromCloud(id) {
  if (!id) return { ok: false };
  await ensureAdminLock();
  const res = await Promise.allSettled([
    deleteDoc(doc(db, 'withdrawals', String(id))),
    rtdbRemove(ref(rtdb, `withdrawals/${id}`))
  ]);
  return { ok: res.some(r => r.status === 'fulfilled') };
}

function listenToCloudFeedbacks(cb) {
  if (typeof cb !== 'function') return () => {};
  let fsList = [], rtdbList = [], fsReady = false, rtdbReady = false, cancelled = false;
  let uFs = () => {}, uRtdb = () => {};

  const emit = () => {
    if (!fsReady && !rtdbReady) return;
    const map = new Map();
    [...fsList, ...rtdbList].forEach((f) => {
      if (!f || !f.id || f.isDemo) return;
      const id = String(f.id);
      const prev = map.get(id);
      if (!prev || Number(f.updatedAt || f.createdAt || 0) >= Number(prev.updatedAt || prev.createdAt || 0)) {
        map.set(id, { ...(prev || {}), ...f, id });
      }
    });
    cb(Array.from(map.values()).sort((a, b) => Number(b.createdAt || b.timestamp || 0) - Number(a.createdAt || a.timestamp || 0)));
  };

  ensureAdminLock().then(() => {
    if (cancelled) return;
    uFs = onSnapshot(collection(db, 'feedbacks'), (snap) => {
      fsReady = true;
      const arr = [];
      snap.forEach((d) => arr.push({ id: d.id, ...d.data() }));
      fsList = arr;
      emit();
    }, () => {});
    uRtdb = onValue(ref(rtdb, 'feedbacks'), (snap) => {
      rtdbReady = true;
      const val = snap.val();
      rtdbList = (val && typeof val === 'object') ? Object.entries(val).map(([id, d]) => ({ id, ...(d || {}) })) : [];
      emit();
    }, () => {});
  });

  return () => {
    cancelled = true;
    try { uFs(); uRtdb(); } catch (e) {}
  };
}

async function saveFeedbackToCloud(fbObj) {
  if (!fbObj || !fbObj.id) return { ok: false };
  await ensureAdminLock();
  const payload = sanitizeForCloud({ ...fbObj, updatedAt: Date.now() });
  const res = await Promise.allSettled([
    setDoc(doc(db, 'feedbacks', String(fbObj.id)), payload, { merge: true }),
    rtdbUpdate(ref(rtdb, `feedbacks/${fbObj.id}`), payload)
  ]);
  return { ok: res.some(r => r.status === 'fulfilled') };
}

async function deleteFeedbackFromCloud(id) {
  if (!id) return { ok: false };
  await ensureAdminLock();
  const res = await Promise.allSettled([
    deleteDoc(doc(db, 'feedbacks', String(id))),
    rtdbRemove(ref(rtdb, `feedbacks/${id}`))
  ]);
  return { ok: res.some(r => r.status === 'fulfilled') };
}

window.Firebase = {
  app,
  analytics,
  auth,
  db,
  rtdb,
  listenToCloudTasks,
  saveTasksToCloud,
  listenToCloudUsers,
  saveUserToCloud,
  deleteUserFromCloud,
  deleteAllUsersFromCloud,
  listenToCloudWithdrawals,
  updateWithdrawalInCloud,
  deleteWithdrawalFromCloud,
  listenToCloudFeedbacks,
  saveFeedbackToCloud,
  deleteFeedbackFromCloud,
  listenToAdConfig,
  saveAdConfigToCloud
};

ensureAdminLock().then((res) => {
  window.dispatchEvent(new CustomEvent('firebase:ready', { detail: res }));
});
