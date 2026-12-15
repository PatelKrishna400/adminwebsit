import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js';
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
try {
  isAnalyticsSupported().then((ok) => { if (ok) getAnalytics(app); }).catch(() => {});
} catch (e) {}
let analytics = null;
try {
  isAnalyticsSupported().then((ok) => {
    if (ok) analytics = getAnalytics(app);
  }).catch(() => {});
} catch (e) {}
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

function sanitizeForCloud(obj) {
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch (e) {
    return obj;
  }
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

let _lastLockAcquiredAt = 0;
let _lockInFlight = null;
let _autoHeartbeatTimer = null;

async function ensureAdminLock(forceRefresh = false) {
  const user = await ensureAuth();
  if (!user) return { ok: false, error: 'Firebase authentication failed.' };
  if (!forceRefresh && (Date.now() - _lastLockAcquiredAt) < 40000) {
    return { ok: true, uid: user.uid };
  }
  if (_lockInFlight) return _lockInFlight;
  _lockInFlight = (async () => {
    try {
      const res = await acquireSingleAdminLock('admin_standalone', 'adm_tok_' + user.uid);
      if (res && res.ok) _lastLockAcquiredAt = Date.now();
      return res;
    } finally {
      _lockInFlight = null;
    }
  })();
  return _lockInFlight;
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

  let fsOk = false;
  let rtdbOk = false;
  try {
    await setDoc(doc(db, 'system', 'admin_lock'), payload, { merge: true });
    fsOk = true;
  } catch (err) {
    console.warn('Firestore admin_lock write warning:', err);
  }

  try {
    await rtdbSet(ref(rtdb, 'system/admin_lock'), payload);
    rtdbOk = true;
  } catch (err) {
    console.warn('RTDB admin_lock write warning:', err);
  }

  if (fsOk || rtdbOk) {
    _lastLockAcquiredAt = now;
    if (!_autoHeartbeatTimer) {
      _autoHeartbeatTimer = setInterval(() => {
        heartbeatSingleAdminLock(devId || 'admin_standalone', sessTok || ('adm_tok_' + user.uid));
      }, 45000);
    }
    return { ok: true, uid: user.uid };
  }
  return { ok: false, error: 'Single-Admin Lock is currently held by another session (wait up to 2 min).' };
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
    _lastLockAcquiredAt = now;
  } catch (e) {}
  try {
    await rtdbUpdate(ref(rtdb, 'system/admin_lock'), payload);
    _lastLockAcquiredAt = now;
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
  let latestLockTs = 0;
  const emitLock = (data) => {
    if (!data || typeof data !== 'object') return;
    const ts = Number(data.updatedAt || 0) || 0;
    if (latestLockTs > 0 && ts < latestLockTs) return;
    if (ts > latestLockTs) latestLockTs = ts;
    cb(data);
  };
  const unsubFs = onSnapshot(doc(db, 'system', 'admin_lock'), (snap) => {
    if (snap.exists()) emitLock(snap.data());
  }, () => {});
  const unsubRtdb = onValue(ref(rtdb, 'system/admin_lock'), (snap) => {
    if (snap.exists()) emitLock(snap.val());
  }, () => {});
  return () => {
    try { unsubFs(); } catch (e) {}
    try { unsubRtdb(); } catch (e) {}
  };
}

function extractTasksArrayFromCloudPayload(data) {
  if (!data) return null;
  if (Array.isArray(data)) return data.filter(t => t && typeof t === 'object' && !t.isDemo);
  let list = null;
  if (data.tasks !== undefined && data.tasks !== null) {
    if (Array.isArray(data.tasks)) {
      list = data.tasks;
    } else if (typeof data.tasks === 'object') {
      const keys = Object.keys(data.tasks).sort((a, b) => {
        const na = Number(a), nb = Number(b);
        return (!isNaN(na) && !isNaN(nb)) ? na - nb : a.localeCompare(b);
      });
      list = keys.map(k => data.tasks[k]);
    }
  }
  if (!list && typeof data.tasksJson === 'string' && data.tasksJson.trim()) {
    try {
      const parsed = JSON.parse(data.tasksJson);
      if (Array.isArray(parsed)) list = parsed;
      else if (parsed && typeof parsed === 'object') list = Object.values(parsed);
    } catch (e) {}
  }
  if (!list && typeof data === 'object' && !('updatedAt' in data) && !('code' in data) && !('tasksJson' in data) && !('tasks' in data)) {
    const vals = Object.values(data).filter(v => v && typeof v === 'object' && (v.id || v.title || v.category));
    if (vals.length > 0) list = vals;
  }
  if (!Array.isArray(list)) return null;
  return list.filter(t => t && typeof t === 'object' && !t.isDemo);
}

let _latestLocalTaskWriteTs = 0;

function listenToCloudTasks(cb) {
  if (typeof cb !== 'function') return () => {};
  let latestTs = 0;
  let lastHash = '';

  const handlePayload = (rawData) => {
    const list = extractTasksArrayFromCloudPayload(rawData);
    if (!Array.isArray(list)) return;
    const incomingTs = Number((rawData && rawData.updatedAt) || 0) || 0;
    const guardTs = Math.max(latestTs, _latestLocalTaskWriteTs);
    if (guardTs > 0 && incomingTs < guardTs) return;
    const hash = JSON.stringify(list);
    if (hash === lastHash && list.length === 0 && guardTs > 0) return;
    lastHash = hash;
    if (incomingTs > latestTs) latestTs = incomingTs;
    cb(list);
  };

  const unsubGlobal = onSnapshot(doc(db, 'referral_codes', 'GLOBAL_TASKS'), (snap) => {
    if (snap.exists()) handlePayload(snap.data());
  }, () => {});

  const unsubFs = onSnapshot(doc(db, 'system', 'tasks_config'), (snap) => {
    if (snap.exists()) handlePayload(snap.data());
  }, () => {});

  const unsubRtdb = onValue(ref(rtdb, 'system/tasks_config'), (snap) => {
    if (snap.exists()) handlePayload(snap.val());
  }, () => {});

  return () => {
    try { unsubGlobal(); } catch (e) {}
    try { unsubFs(); } catch (e) {}
    try { unsubRtdb(); } catch (e) {}
  };
}

async function saveTasksToCloud(tasks, clientTs) {
  const now = Math.max(Date.now(), Number(clientTs || 0) || 0);
  if (now > _latestLocalTaskWriteTs) _latestLocalTaskWriteTs = now;
  await ensureAdminLock();
  const user = await ensureAuth();
  const list = Array.isArray(tasks) ? tasks : [];
  const tasksJson = JSON.stringify(list);
  const sysPayload = sanitizeForCloud({
    tasks: list,
    tasksJson,
    updatedAt: now
  });
  const globalPayload = sanitizeForCloud({
    code: 'GLOBAL_TASKS',
    userId: (user && user.uid) || 'admin_400kp',
    rewardCoins: 0,
    tasks: list,
    tasksJson,
    updatedAt: now
  });
  let results = await Promise.allSettled([
    setDoc(doc(db, 'system', 'tasks_config'), sysPayload, { merge: true }),
    rtdbSet(ref(rtdb, 'system/tasks_config'), sysPayload),
    setDoc(doc(db, 'referral_codes', 'GLOBAL_TASKS'), globalPayload, { merge: true }),
    rtdbSet(ref(rtdb, 'referral_codes/GLOBAL_TASKS'), globalPayload)
  ]);
  let fsOk = results[0].status === 'fulfilled' || results[2].status === 'fulfilled';
  let rtdbOk = results[1].status === 'fulfilled' || results[3].status === 'fulfilled';

  if (!fsOk || !rtdbOk) {
    try {
      await ensureAdminLock(true);
      if (!fsOk) {
        const retryFs = await Promise.allSettled([
          setDoc(doc(db, 'system', 'tasks_config'), sysPayload, { merge: true }),
          setDoc(doc(db, 'referral_codes', 'GLOBAL_TASKS'), globalPayload, { merge: true })
        ]);
        fsOk = retryFs.some(r => r.status === 'fulfilled');
      }
      if (!rtdbOk) {
        const retryRtdb = await Promise.allSettled([
          rtdbSet(ref(rtdb, 'system/tasks_config'), sysPayload),
          rtdbSet(ref(rtdb, 'referral_codes/GLOBAL_TASKS'), globalPayload)
        ]);
        rtdbOk = retryRtdb.some(r => r.status === 'fulfilled');
      }
    } catch (e) {}
  }

  return { ok: fsOk || rtdbOk, fsOk, rtdbOk };
}

async function writeWithLockRetry(fsWriteFn, rtdbWriteFn) {
  await ensureAdminLock();
  const jobs = [];
  if (typeof fsWriteFn === 'function') jobs.push(Promise.resolve().then(() => fsWriteFn()));
  if (typeof rtdbWriteFn === 'function') jobs.push(Promise.resolve().then(() => rtdbWriteFn()));
  const results = await Promise.allSettled(jobs);
  let fsOk = typeof fsWriteFn === 'function' ? results[0]?.status === 'fulfilled' : true;
  const rtdbIdx = typeof fsWriteFn === 'function' ? 1 : 0;
  let rtdbOk = typeof rtdbWriteFn === 'function' ? results[rtdbIdx]?.status === 'fulfilled' : true;
  if ((!fsOk && typeof fsWriteFn === 'function') || (!rtdbOk && typeof rtdbWriteFn === 'function')) {
    try {
      await ensureAdminLock(true);
      if (!fsOk && typeof fsWriteFn === 'function') {
        await fsWriteFn();
        fsOk = true;
      }
      if (!rtdbOk && typeof rtdbWriteFn === 'function') {
        await rtdbWriteFn();
        rtdbOk = true;
      }
    } catch (e) {}
  }
  return { ok: (typeof fsWriteFn === 'function' && fsOk) || (typeof rtdbWriteFn === 'function' && rtdbOk), fsOk, rtdbOk };
}

function mergeDualCloudRecords(fsList, rtdbList) {
  const byId = new Map();
  const upsert = (item) => {
    if (!item || !item.id) return;
    const prev = byId.get(item.id);
    if (!prev) {
      byId.set(item.id, item);
      return;
    }
    const prevTs = Number(prev.updatedAt || prev.createdAt || prev.timestamp || 0) || 0;
    const nextTs = Number(item.updatedAt || item.createdAt || item.timestamp || 0) || 0;
    byId.set(item.id, nextTs >= prevTs ? { ...prev, ...item } : { ...item, ...prev });
  };
  (Array.isArray(fsList) ? fsList : []).forEach(upsert);
  (Array.isArray(rtdbList) ? rtdbList : []).forEach(upsert);
  return Array.from(byId.values());
}

function listenToCloudUsers(cb) {
  if (typeof cb !== 'function') return () => {};
  let fsList = [];
  let rtdbList = [];
  let fsReady = false;
  let rtdbReady = false;
  let cancelled = false;
  let unsubFs = () => {};
  let unsubRtdb = () => {};

  const emit = () => {
    if (!fsReady && !rtdbReady) return;
    cb(mergeDualCloudRecords(fsList, rtdbList));
  };

  ensureAdminLock().then(() => {
    if (cancelled) return;
    unsubFs = onSnapshot(collection(db, 'users'), (snap) => {
      fsReady = true;
      const list = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() });
      });
      fsList = list;
      emit();
    }, () => {});

    unsubRtdb = onValue(ref(rtdb, 'users'), (snap) => {
      rtdbReady = true;
      const val = snap.val();
      rtdbList = (val && typeof val === 'object')
        ? Object.entries(val).map(([id, data]) => ({ id, ...(data || {}) }))
        : [];
      emit();
    }, () => {});
  });

  return () => {
    cancelled = true;
    try { unsubFs(); } catch (e) {}
    try { unsubRtdb(); } catch (e) {}
  };
}

async function saveUserToCloud(userObj) {
  const clean = sanitizeForCloud(sanitizeUserPayload(userObj || {}));
  if (!clean.id) return { ok: false, error: 'Missing user ID' };
  return writeWithLockRetry(
    () => setDoc(doc(db, 'users', clean.id), clean, { merge: true }),
    () => rtdbUpdate(ref(rtdb, `users/${clean.id}`), clean)
  );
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
    if (taken) return true;
  } catch (e) {}
  try {
    const rSnap = await rtdbGet(ref(rtdb, 'users'));
    const rVal = rSnap.val();
    if (rVal && typeof rVal === 'object') {
      for (const [uid, data] of Object.entries(rVal)) {
        if (uid === excludeUid || !data) continue;
        const dn = String(data.displayNameLower || data.displayName || data.name || '').trim().toLowerCase();
        if (dn === target) return true;
      }
    }
  } catch (e) {}
  return false;
}

function cacheCompactUsersSummary(users) {
  try {
    const list = Array.isArray(users) ? users.slice(0, 150) : [];
    localStorage.setItem('task_game_users', JSON.stringify(list));
  } catch (e) {}
}

async function resetUserAccountInCloud(uid) {
  await ensureAdminLock();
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
  await ensureAdminLock();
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
  await ensureAdminLock();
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
  await ensureAdminLock();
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
  let fsList = [];
  let rtdbList = [];
  let fsReady = false;
  let rtdbReady = false;
  let cancelled = false;
  let unsubFs = () => {};
  let unsubRtdb = () => {};

  const emit = () => {
    if (!fsReady && !rtdbReady) return;
    cb(mergeDualCloudRecords(fsList, rtdbList));
  };

  ensureAdminLock().then(() => {
    if (cancelled) return;
    unsubFs = onSnapshot(collection(db, 'withdrawals'), (snap) => {
      fsReady = true;
      const list = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
      fsList = list;
      emit();
    }, () => {});

    unsubRtdb = onValue(ref(rtdb, 'withdrawals'), (snap) => {
      rtdbReady = true;
      const val = snap.val();
      rtdbList = (val && typeof val === 'object')
        ? Object.entries(val).map(([id, data]) => ({ id, ...(data || {}) }))
        : [];
      emit();
    }, () => {});
  });

  return () => {
    cancelled = true;
    try { unsubFs(); } catch (e) {}
    try { unsubRtdb(); } catch (e) {}
  };
}

async function saveWithdrawalToCloud(wd) {
  if (!wd || !wd.id) return { ok: false };
  const payload = sanitizeForCloud({ ...wd, updatedAt: Date.now() });
  return writeWithLockRetry(
    () => setDoc(doc(db, 'withdrawals', wd.id), payload, { merge: true }),
    () => rtdbUpdate(ref(rtdb, `withdrawals/${wd.id}`), payload)
  );
}

async function processWithdrawalDecisionInCloud(opts = {}) {
  const wdId = opts.wdId || opts.id;
  const nextStatus = opts.decision || opts.status || 'pending';
  if (!wdId) return { ok: false, error: 'Missing withdrawal ID' };
  const patch = {
    status: nextStatus,
    updatedAt: Date.now()
  };
  if (opts.reason !== undefined) patch.reason = opts.reason;
  if (opts.deliveryLink !== undefined) {
    patch.deliveryLink = opts.deliveryLink;
    patch.link = opts.deliveryLink;
  }
  if (opts.deliveryStatus !== undefined) patch.deliveryStatus = opts.deliveryStatus;
  if (nextStatus === 'approved') patch.approvedAt = Date.now();
  if (opts.adminUser) patch.adminUser = opts.adminUser;

  const cleanPatch = sanitizeForCloud(patch);
  return writeWithLockRetry(
    () => setDoc(doc(db, 'withdrawals', wdId), cleanPatch, { merge: true }),
    () => rtdbUpdate(ref(rtdb, `withdrawals/${wdId}`), cleanPatch)
  );
}

async function updateWithdrawalDeliveryInCloud(opts = {}) {
  const wdId = opts.wdId || opts.id;
  if (!wdId) return { ok: false, error: 'Missing withdrawal ID' };
  const patch = {
    deliveryStatus: opts.deliveryStatus || 'Processing (Up to 10 Days)',
    deliveryUpdatedAt: Date.now(),
    updatedAt: Date.now()
  };
  if (opts.deliveryLink !== undefined) {
    patch.deliveryLink = opts.deliveryLink;
    patch.link = opts.deliveryLink;
  }
  if (opts.adminUser) patch.adminUser = opts.adminUser;
  const cleanPatch = sanitizeForCloud(patch);
  return writeWithLockRetry(
    () => setDoc(doc(db, 'withdrawals', wdId), cleanPatch, { merge: true }),
    () => rtdbUpdate(ref(rtdb, `withdrawals/${wdId}`), cleanPatch)
  );
}

function listenToCloudFeedbacks(cb) {
  if (typeof cb !== 'function') return () => {};
  let fsList = [];
  let rtdbList = [];
  let fsReady = false;
  let rtdbReady = false;
  let cancelled = false;
  let unsubFs = () => {};
  let unsubRtdb = () => {};

  const applyList = (list) => {
    try {
      const json = JSON.stringify(list);
      localStorage.setItem('task_game_feedbacks', json);
      localStorage.setItem('task_feedbacks', json);
    } catch (e) {}
    cb(list);
  };

  const emit = () => {
    if (!fsReady && !rtdbReady) return;
    applyList(mergeDualCloudRecords(fsList, rtdbList));
  };

  ensureAdminLock().then(() => {
    if (cancelled) return;
    unsubFs = onSnapshot(collection(db, 'feedbacks'), (snap) => {
      fsReady = true;
      const list = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
      fsList = list;
      emit();
    }, () => {});

    unsubRtdb = onValue(ref(rtdb, 'feedbacks'), (snap) => {
      rtdbReady = true;
      const val = snap.val();
      rtdbList = (val && typeof val === 'object')
        ? Object.entries(val).map(([id, data]) => ({ id, ...(data || {}) }))
        : [];
      emit();
    }, () => {});
  });

  return () => {
    cancelled = true;
    try { unsubFs(); } catch (e) {}
    try { unsubRtdb(); } catch (e) {}
  };
}

async function deleteFeedbackFromCloud(fbId) {
  await ensureAdminLock();
  if (!fbId) return { ok: false };
  await Promise.allSettled([
    deleteDoc(doc(db, 'feedbacks', fbId)),
    rtdbRemove(ref(rtdb, `feedbacks/${fbId}`))
  ]);
  return { ok: true };
}

async function clearAllFeedbacksInCloud() {
  await ensureAdminLock();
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
  await ensureAdminLock();
  const payload = { ...(eventData || {}), updatedAt: Date.now() };
  await Promise.allSettled([
    setDoc(doc(db, 'system', 'leaderboard_event'), payload, { merge: true }),
    rtdbSet(ref(rtdb, 'system/leaderboard_event'), payload)
  ]);
  return { ok: true };
}

async function saveLeaderboardSessionsToCloud(sessionsData) {
  await ensureAdminLock();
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
const AD_CONFIG_KEY = 'tap_empire_ad_config';

let _latestLocalSettingsWriteTs = 0;
let _latestLocalAdWriteTs = 0;

function listenToCloudAppSettings(cb) {
  let latestTs = 0;
  const applyRawSettings = (rawObj) => {
    if (!rawObj || typeof rawObj !== 'object') return;
    let parsedJson = {};
    if (typeof rawObj.settingsJson === 'string' && rawObj.settingsJson.trim()) {
      try { parsedJson = JSON.parse(rawObj.settingsJson) || {}; } catch (e) {}
    }
    const incomingTs = Number(rawObj.updatedAt || parsedJson.updatedAt || 0) || 0;
    const localCur = getAppSettings();
    const localTs = Number((localCur && localCur.updatedAt) || 0) || 0;
    const guardTs = Math.max(latestTs, _latestLocalSettingsWriteTs, localTs);
    if (guardTs > 0 && incomingTs < guardTs) return;
    if (incomingTs > latestTs) latestTs = incomingTs;
    const merged = { ...parsedJson, ...rawObj, updatedAt: incomingTs };
    delete merged.settingsJson;
    try { localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(merged)); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('settings:changed', { detail: merged })); } catch (e) {}
    if (typeof cb === 'function') cb(merged);
  };

  const unsubGlobal = onSnapshot(doc(db, 'referral_codes', 'GLOBAL_APP_SETTINGS'), (snap) => {
    if (snap.exists()) applyRawSettings(snap.data());
  }, () => {});
  const unsubFs = onSnapshot(doc(db, 'system', 'app_settings'), (snap) => {
    if (snap.exists()) applyRawSettings(snap.data());
  }, () => {});
  const unsubRtdb = onValue(ref(rtdb, 'system/app_settings'), (snap) => {
    if (snap.exists()) applyRawSettings(snap.val());
  }, () => {});
  const unsubRtdbGlobal = onValue(ref(rtdb, 'referral_codes/GLOBAL_APP_SETTINGS'), (snap) => {
    if (snap.exists()) applyRawSettings(snap.val());
  }, () => {});
  return () => {
    try { unsubGlobal(); } catch (e) {}
    try { unsubFs(); } catch (e) {}
    try { unsubRtdb(); } catch (e) {}
    try { unsubRtdbGlobal(); } catch (e) {}
  };
}

function listenToPassEvent(cb) {
  let latestPassTs = 0;
  const applyPass = (data) => {
    if (!data || typeof data !== 'object') return;
    const ts = Number(data.updatedAt || 0) || 0;
    if (latestPassTs > 0 && ts < latestPassTs) return;
    if (ts > latestPassTs) latestPassTs = ts;
    try { localStorage.setItem(PASS_EVENT_KEY, JSON.stringify(data)); } catch (e) {}
    if (typeof cb === 'function') cb(data);
  };
  const unsubFs = onSnapshot(doc(db, 'pass_events', 'current'), (snap) => {
    if (snap.exists()) applyPass(snap.data());
  }, () => {});
  const unsubRtdb = onValue(ref(rtdb, 'pass_events/current'), (snap) => {
    if (snap.exists()) applyPass(snap.val());
  }, () => {});
  return () => {
    try { unsubFs(); } catch (e) {}
    try { unsubRtdb(); } catch (e) {}
  };
}

function getDefaultAdConfig() {
  return {
    enabled: true,
    provider: 'telegram_ads',
    rewardedBlockId: '',
    bannerZoneId: '',
    scriptUrl: '',
    dailyAdLimit: 20,
    cooldownSeconds: 30,
    rewardCoinsPerAd: 10,
    rewardTicketsPerAd: 1,
    commonExtraTasksPerAd: 5,
    showBannerOnHome: true,
    showRewardedInShop: true,
    updatedAt: 0
  };
}

function getAdConfigLocal() {
  try {
    const raw = localStorage.getItem(AD_CONFIG_KEY);
    if (raw) return { ...getDefaultAdConfig(), ...JSON.parse(raw) };
  } catch (e) {}
  return getDefaultAdConfig();
}

function listenToAdConfig(cb) {
  if (typeof cb !== 'function') return () => {};
  let latestAdTs = 0;
  const applyAd = (raw) => {
    if (!raw || typeof raw !== 'object') return;
    const ts = Number(raw.updatedAt || 0) || 0;
    const localAd = getAdConfigLocal();
    const localAdTs = Number((localAd && localAd.updatedAt) || 0) || 0;
    const guardTs = Math.max(latestAdTs, _latestLocalAdWriteTs, localAdTs);
    if (guardTs > 0 && ts < guardTs) return;
    if (ts > latestAdTs) latestAdTs = ts;
    const data = { ...getDefaultAdConfig(), ...raw };
    try { localStorage.setItem(AD_CONFIG_KEY, JSON.stringify(data)); } catch (e) {}
    cb(data);
  };
  const unsubFs = onSnapshot(doc(db, 'system', 'ad_config'), (snap) => {
    if (snap.exists()) applyAd(snap.data());
  }, () => {});
  const unsubRtdb = onValue(ref(rtdb, 'system/ad_config'), (snap) => {
    if (snap.exists()) applyAd(snap.val());
  }, () => {});
  return () => {
    try { unsubFs(); } catch (e) {}
    try { unsubRtdb(); } catch (e) {}
  };
}

async function saveAdConfigToCloud(adConfig) {
  const base = adConfig || {};
  const now = Date.now();
  if (now > _latestLocalAdWriteTs) _latestLocalAdWriteTs = now;
  const payload = sanitizeForCloud({
    ...getDefaultAdConfig(),
    ...base,
    zoneId: base.rewardedBlockId || base.zoneId || '',
    rewardedUrl: base.scriptUrl || base.rewardedUrl || '',
    adLink: base.scriptUrl || base.adLink || '',
    updatedAt: now
  });
  try { localStorage.setItem(AD_CONFIG_KEY, JSON.stringify(payload)); } catch (e) {}
  const res = await writeWithLockRetry(
    () => setDoc(doc(db, 'system', 'ad_config'), payload, { merge: true }),
    () => rtdbSet(ref(rtdb, 'system/ad_config'), payload)
  );
  return { ...res, data: payload };
}

function getAppSettings() {
  const fallback = {
    categoryLimits: { common: 10, simple: 10, star: 10, pro: 3, ultra: 5, quiz: 30, diamond: 10, story: 10, video: 10, ultra_pro: 5 },
    starUnlock: { diamondCostPerTask: 1 },
    shopConfig: { freeCoinsAdReward: 10, freeTicketsAdReward: 1 },
    storyVideoSilverRule: { storyCountRequired: 3, videoCountRequired: 3, silverCoinsReward: 5, ultraProDefaultSilverCost: 5 },
    quizDiamondExchange: { diamondsCost: 1, bronzeCoinsGain: 1, enabled: true },
    dailyProgression: { freeTasksPerDay: 10, dailyIncrement: 10, adExtraTaskCount: 20, allowAdExtraTasks: true },
    proGroup: { costAmount: 5000, costCurrency: 'coins', timerMinutes: 1440 },
    seasonPass: { seasonNumber: 1, vipPassPriceStars: 5000, startTime: 0, endTime: 0, cycleDurationMs: 21 * 86400000 },
    passMegaEvents: {
      megaTitle: '₹1,000 Gift Card',
      megaAmountInr: 1000,
      megaTargetLevel: 500,
      megaSubtitle: 'Complete Pass Levels 1 to 500 to win ₹1,000 Gift Card (VIP Only)!',
      megaVipOnly: true,
      megaCreditCost: 0,
      megaDurationMinutes: 60,
      megaTaskLink: 'https://t.me/TaskEarnChannel',
      megaVerifyCode: '1000',
      creditsPerPassLevel: 1,
      coinsPerCredit: 100,
      events: []
    },
    telegramBotLink: 'https://t.me/',
    quizBank: [],
    passLevels: {},
    eventLevels: []
  };
  try {
    const raw = localStorage.getItem(APP_SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          ...fallback,
          ...parsed,
          categoryLimits: { ...fallback.categoryLimits, ...(parsed.categoryLimits || {}) },
          starUnlock: { ...fallback.starUnlock, ...(parsed.starUnlock || {}) },
          shopConfig: { ...fallback.shopConfig, ...(parsed.shopConfig || {}) },
          storyVideoSilverRule: { ...fallback.storyVideoSilverRule, ...(parsed.storyVideoSilverRule || {}) },
          quizDiamondExchange: { ...fallback.quizDiamondExchange, ...(parsed.quizDiamondExchange || {}) },
          dailyProgression: { ...fallback.dailyProgression, ...(parsed.dailyProgression || {}) },
          proGroup: { ...fallback.proGroup, ...(parsed.proGroup || {}) },
          seasonPass: { ...fallback.seasonPass, ...(parsed.seasonPass || {}) },
          passMegaEvents: { ...fallback.passMegaEvents, ...(parsed.passMegaEvents || {}), events: [] }
        };
      }
    }
  } catch (e) {}
  return fallback;
}

async function saveAppSettingsToCloud(settings) {
  const now = Date.now();
  if (now > _latestLocalSettingsWriteTs) _latestLocalSettingsWriteTs = now;
  await ensureAdminLock();
  const user = await ensureAuth();
  const existing = getAppSettings() || {};
  const inc = (settings && typeof settings === 'object') ? settings : {};
  const payload = sanitizeForCloud({
    ...existing,
    ...inc,
    seasonPass: { ...(existing.seasonPass || {}), ...(inc.seasonPass || {}) },
    passMegaEvents: { ...(existing.passMegaEvents || {}), ...(inc.passMegaEvents || {}), events: [] },
    updatedAt: now
  });
  const settingsJson = JSON.stringify(payload);
  const fullPayload = sanitizeForCloud({ ...payload, settingsJson });
  const globalPayload = sanitizeForCloud({
    code: 'GLOBAL_APP_SETTINGS',
    userId: (user && user.uid) || 'admin_400kp',
    rewardCoins: 0,
    ...fullPayload
  });
  try {
    localStorage.setItem(APP_SETTINGS_KEY, settingsJson);
  } catch (e) {}

  return writeWithLockRetry(
    async () => {
      await Promise.all([
        setDoc(doc(db, 'system', 'app_settings'), fullPayload, { merge: true }),
        setDoc(doc(db, 'referral_codes', 'GLOBAL_APP_SETTINGS'), globalPayload, { merge: true })
      ]);
    },
    async () => {
      await Promise.all([
        rtdbSet(ref(rtdb, 'system/app_settings'), fullPayload),
        rtdbSet(ref(rtdb, 'referral_codes/GLOBAL_APP_SETTINGS'), globalPayload)
      ]);
    }
  );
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
  const now = Date.now();
  const startNum = Number(eventState?.startTime || now);
  let endNum = Number(eventState?.endTime || (startNum + 7 * 24 * 60 * 60 * 1000));
  if (endNum <= startNum) endNum = startNum + 7 * 24 * 60 * 60 * 1000;
  const state = sanitizeForCloud({
    seasonNumber: Number(eventState?.seasonNumber || 1),
    startTime: startNum,
    endTime: endNum,
    ...(eventState || {}),
    startTime: startNum,
    endTime: endNum,
    updatedAt: now
  });
  try {
    localStorage.setItem(PASS_EVENT_KEY, JSON.stringify(state));
  } catch (e) {}

  return writeWithLockRetry(
    () => setDoc(doc(db, 'pass_events', 'current'), state, { merge: true }),
    () => rtdbSet(ref(rtdb, 'pass_events/current'), state)
  );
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
  saveLeaderboardSessionsToCloud,
  listenToCloudAppSettings,
  listenToPassEvent,
  getAdConfigLocal,
  listenToAdConfig,
  saveAdConfigToCloud
};

window.TapEmpireUtils = {
  getAppSettings,
  saveAppSettingsToCloud,
  getPassEventState,
  savePassEventToCloud
};

(async () => {
  await ensureAdminLock(true);
  window.dispatchEvent(new CustomEvent('firebase:ready'));
})();
