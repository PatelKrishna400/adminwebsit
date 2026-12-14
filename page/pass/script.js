function renderAdminEventSection() {
  if (typeof loadAdminAppSettingsUI === 'function') loadAdminAppSettingsUI();
  if (typeof renderAdminPassPanel === 'function') renderAdminPassPanel();
  if (typeof renderAdminFeedbackList === 'function') renderAdminFeedbackList();
  startAdminEventTimer();
  renderAdminEventContenders();
  renderProfileSessionHistory();
  if (typeof syncAdminEventTabVisibility === 'function') {
    syncAdminEventTabVisibility(currentAdminEventTab || 'pass');
  }
}


const SESSIONS_STORAGE_KEY = 'task_game_leaderboard_sessions';
const UNIFIED_EVENT_KEY = 'task_game_leaderboard_event';

function getLeaderboardEventState() {
  const now = Date.now();

  // Purge legacy key
  try {
    if (localStorage.getItem('task_leaderboard_event_v1')) {
      localStorage.removeItem('task_leaderboard_event_v1');
    }
  } catch (e) {}

  let data = null;
  try {
    const raw = localStorage.getItem(UNIFIED_EVENT_KEY);
    if (raw) data = JSON.parse(raw);
  } catch (e) {}

  // If an event has finished, respect it
  if (data && data.status === 'finished') {
    return data;
  }

  // If active manual override is still running
  if (data && data.isManualOverride && now < data.endTime && data.status === 'active') {
    return data;
  }

  // Deterministic Universal Global 3-Month Season (Identical to Rank and Admin Event pages)
  const GLOBAL_EPOCH_ANCHOR = Date.UTC(2026, 9, 1, 0, 0, 0); // Oct 1, 2026 UTC
  const THREE_MONTHS_HOURS = 2160;
  const THREE_MONTHS_DAYS = 90;
  const THREE_MONTHS_MS = THREE_MONTHS_HOURS * 60 * 60 * 1000;

  const elapsed = Math.max(0, now - GLOBAL_EPOCH_ANCHOR);
  const seasonIndex = Math.floor(elapsed / THREE_MONTHS_MS);
  const seasonNumber = seasonIndex + 1;
  const startTime = GLOBAL_EPOCH_ANCHOR + (seasonIndex * THREE_MONTHS_MS);
  const endTime = startTime + THREE_MONTHS_MS;

  data = {
    id: `global_season_${seasonNumber}`,
    seasonNumber: seasonNumber,
    name: `Season ${seasonNumber}: 3-Month Championship`,
    startTime: startTime,
    endTime: endTime,
    durationHours: THREE_MONTHS_HOURS,
    durationDays: THREE_MONTHS_DAYS,
    status: 'active',
    isGlobal: true
  };

  try {
    localStorage.setItem(UNIFIED_EVENT_KEY, JSON.stringify(data));
  } catch(e) {}

  return data;
}

function startAdminEventTimer() {
  if (adminEventInterval) clearInterval(adminEventInterval);

  function tick() {
    const evt = getLeaderboardEventState();
    const now = Date.now();
    const diff = Math.max(0, (evt.endTime || 0) - now);

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    const elDays = document.getElementById('adminTimerDays');
    const elHours = document.getElementById('adminTimerHours');
    const elMins = document.getElementById('adminTimerMins');
    const elSecs = document.getElementById('adminTimerSecs');

    if (elDays) elDays.textContent = String(days).padStart(2, '0');
    if (elHours) elHours.textContent = String(hours).padStart(2, '0');
    if (elMins) elMins.textContent = String(mins).padStart(2, '0');
    if (elSecs) elSecs.textContent = String(secs).padStart(2, '0');

    const elBadge = document.getElementById('profileEventSeasonBadge');
    if (elBadge && evt.name) {
      elBadge.textContent = `🏆 ${evt.name.toUpperCase()}`;
    }
    const elDates = document.getElementById('adminEventDatesInfo');
    if (elDates && evt.startTime && evt.endTime) {
      const startStr = new Date(evt.startTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const endStr = new Date(evt.endTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      elDates.textContent = `Active Season: ${startStr} – ${endStr} (90 Days Global Championship)`;
    }
  }

  tick();
  adminEventInterval = setInterval(tick, 1000);
}

function renderAdminEventContenders() {
  const container = document.getElementById('adminEventPlayersList');
  const badgeEl = document.getElementById('profileLiveContendersBadge');
  if (!container) return;

  const allContenders = [...usersData].sort((a, b) => {
    const evDiff = (Number(b.eventTasks || 0)) - (Number(a.eventTasks || 0));
    if (evDiff !== 0) return evDiff;
    return (Number(b.totalTasks || 0)) - (Number(a.totalTasks || 0));
  });

  if (badgeEl) {
    if (allContenders.length === 0) badgeEl.textContent = '0 Contenders';
    else if (allContenders.length > 50) badgeEl.textContent = `Top 50 of ${allContenders.length.toLocaleString()}`;
    else badgeEl.textContent = `${allContenders.length} Contenders`;
  }

  if (allContenders.length === 0) {
    container.innerHTML = `<div style="text-align: center; padding: 1.5rem; color: #94a3b8; font-size: 0.8rem;">No contenders registered yet.</div>`;
    return;
  }

  const topContenders = allContenders.slice(0, 50);
  container.innerHTML = topContenders.map((u, i) => {
    const avatarHtml = typeof getAdminUserAvatarImgHtml === 'function'
      ? getAdminUserAvatarImgHtml(u.avatar || 'avatar-1.png', 28)
      : `<span>${escapeHtml(u.avatar || '⚡')}</span>`;
    return `
      <div class="admin-event-player-row" style="display: flex; align-items: center; justify-content: space-between; background: #060e24; border: 1px solid rgba(250, 204, 21, 0.2); border-radius: 10px; padding: 0.5rem 0.75rem;">
        <div style="display: flex; align-items: center; gap: 0.55rem; min-width: 0;">
          <span style="font-weight: 900; color: ${i === 0 ? '#facc15' : i === 1 ? '#94a3b8' : i === 2 ? '#d97706' : '#64748b'}; min-width: 28px;">#${i + 1}</span>
          <span style="display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">${avatarHtml}</span>
          <span style="font-size: 0.82rem; font-weight: 800; color: #ffffff; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(u.name || 'User ' + (i + 1))}</span>
        </div>
        <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 2px; flex-shrink: 0;">
          <span style="font-size: 0.75rem; font-weight: 800; color: #facc15;">${Number(u.eventTasks || 0).toLocaleString()} Event Tasks</span>
          <span style="font-size: 0.68rem; color: #94a3b8;">${Number(u.totalTasks || 0).toLocaleString()} Total Tasks</span>
        </div>
      </div>
    `;
  }).join('');
}

function adminResetLeaderboardSeason() {
  if (!confirm('Restart the 3-Month Global Championship Event Season?')) return;
  const THREE_MONTHS_HOURS = 2160;
  const THREE_MONTHS_DAYS = 90;
  const THREE_MONTHS_MS = THREE_MONTHS_HOURS * 60 * 60 * 1000;
  const current = getLeaderboardEventState();
  // Season restart: season number does NOT change
  const nextSeasonNum = current.seasonNumber || 1;
  const now = Date.now();
  const nextSeason = {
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

  localStorage.setItem(UNIFIED_EVENT_KEY, JSON.stringify(nextSeason));
  localStorage.removeItem('task_leaderboard_event_v1');
  localStorage.setItem(SYNC_FLAG_KEY, now.toString());

  try {
    if (window.Firebase && typeof window.Firebase.saveGlobalLeaderboardEventToCloud === 'function') {
      window.Firebase.saveGlobalLeaderboardEventToCloud(nextSeason);
    }
    const bc = new BroadcastChannel(SYNC_CHANNEL_NAME);
    bc.postMessage({ type: 'EVENT_RESTART', event: nextSeason, timestamp: now });
    bc.close();
  } catch(e) {}

  // Reset event tasks for users
  usersData.forEach(u => {
    u.eventTasks = 0;
  });
  saveUsersAndSync();

  startAdminEventTimer();
  renderAdminEventContenders();
  showToast(`🏆 Season ${nextSeason.seasonNumber} started! Fresh 90 days countdown.`);
}


// ============================================================================
// HELP & SUPPORT PAGE NAVIGATION
// ============================================================================

window.adminResetLeaderboardSeason = adminResetLeaderboardSeason;

let currentAdminEventTab = 'pass';

const PRO_EVENT_SETTINGS_KEY = 'task_game_pro_event_settings';
const PASS_CONFIG_STORAGE_KEY = 'task_pass_config';

function getStoredProEventSettings() {
  try {
    const raw = localStorage.getItem(PRO_EVENT_SETTINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}

  return {
    active: true,
    durationHours: 48,
    packageCoinCost: 50,
    packageTicketCost: 2,
    startTime: Date.now() - 3600000,
    endTime: Date.now() + 48 * 3600000,
    tasks: [
      {
        id: "task_pro_1",
        title: "Mission 1: Promo Signup",
        category: "pro",
        rewardCoins: 500,
        reward: 500,
        coins: 500,
        url: "https://youtube.com",
        link: "https://youtube.com",
        verificationCode: "583921",
        code: "583921",
        secretCode: "583921",
        description: "First mission of 3-task package (Half price awarded here!)",
        isPackagePart: true,
        packagePartIndex: 1,
        active: true
      },
      {
        id: "task_pro_2",
        title: "Mission 2: Community Join",
        category: "pro",
        rewardCoins: 250,
        reward: 250,
        coins: 250,
        url: "https://telegram.org",
        link: "https://telegram.org",
        verificationCode: "749201",
        code: "749201",
        secretCode: "749201",
        description: "Second mission of 3-task package",
        isPackagePart: true,
        packagePartIndex: 2,
        active: true
      },
      {
        id: "task_pro_3",
        title: "Mission 3: Survey Bonus",
        category: "pro",
        rewardCoins: 250,
        reward: 250,
        coins: 250,
        url: "https://google.com",
        link: "https://google.com",
        verificationCode: "382910",
        code: "382910",
        secretCode: "382910",
        description: "Third mission of 3-task package (Full package completion bounty!)",
        isPackagePart: true,
        packagePartIndex: 3,
        active: true
      }
    ]
  };
}

function saveProEventSettings(settings) {
  try {
    localStorage.setItem(PRO_EVENT_SETTINGS_KEY, JSON.stringify(settings));
    localStorage.setItem(SYNC_FLAG_KEY, Date.now().toString());

    if (settings.tasks && Array.isArray(settings.tasks)) {
      settings.tasks.forEach(pt => {
        const idx = tasksData.findIndex(t => t.id === pt.id);
        if (idx !== -1) {
          tasksData[idx] = { ...tasksData[idx], ...pt };
        } else {
          tasksData.push(pt);
        }
      });
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasksData));
      localStorage.setItem('admin_tasks', JSON.stringify(tasksData));
    }

    try {
      const bc = new BroadcastChannel('nova_task_sync');
      bc.postMessage({ type: 'PRO_EVENT_UPDATED', settings, timestamp: Date.now() });
      bc.postMessage({ type: 'TASKS_UPDATED', timestamp: Date.now() });
      bc.close();
    } catch(e) {}
  } catch(e) {
    console.error('Error saving pro event settings:', e);
  }
}

function getStoredPassConfig() {
  try {
    const raw = localStorage.getItem(PASS_CONFIG_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch(e) {}
  return {
    seasonName: "Season 1: Light the Fuse",
    durationDays: 21,
    totalLevels: 500,
    tasksPerLevel: 1,
    milestoneLevel: 10,
    milestoneRewardType: "stars",
    milestoneRewardAmount: 100,
    passActivated: localStorage.getItem("season_6_pass_activated") === "true"
  };
}

function savePassConfig(config) {
  try {
    localStorage.setItem(PASS_CONFIG_STORAGE_KEY, JSON.stringify(config));
    if (config.passActivated !== undefined) {
      localStorage.setItem("season_6_pass_activated", config.passActivated ? "true" : "false");
    }
    localStorage.setItem(SYNC_FLAG_KEY, Date.now().toString());
    try {
      const bc = new BroadcastChannel('nova_task_sync');
      bc.postMessage({ type: 'PASS_CONFIG_UPDATED', config, timestamp: Date.now() });
      bc.close();
    } catch(e) {}
  } catch(e) {
    console.error('Error saving pass config:', e);
  }
}

function normalizeAdminEventTab(tabKey) {
  const key = String(tabKey || '').trim().toLowerCase();
  if (key === 'pro' || key === 'settings') return 'settings';
  if (key === 'season') return 'season';
  if (key === 'support' || key === 'feedback') return 'support';
  return 'pass';
}

function syncAdminEventTabVisibility(tabKey) {
  const raw = String(tabKey || currentAdminEventTab || '').trim().toLowerCase();
  const isAll = raw === 'all';
  const activeTab = isAll ? 'all' : normalizeAdminEventTab(tabKey || currentAdminEventTab);
  currentAdminEventTab = activeTab;

  const tabs = [
    { key: 'pass', btnId: 'btnEventTabPass' },
    { key: 'settings', btnId: 'btnEventTabSettings' },
    { key: 'season', btnId: 'btnEventTabSeason' },
    { key: 'support', btnId: 'btnEventTabSupport' }
  ];

  tabs.forEach(({ key, btnId }) => {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    const isActive = isAll || activeTab === key;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });

  const panelPass = document.getElementById('adminEventPanelPass');
  const panelPassMilestones = document.getElementById('adminEventPanelPassMilestones');
  const panelSettings = document.getElementById('adminEventPanelSettings');
  const panelSeason = document.getElementById('adminEventPanelSeason');
  const panelSupport = document.getElementById('adminEventPanelSupport');

  if (panelPass) panelPass.style.display = (isAll || activeTab === 'pass') ? 'block' : 'none';
  if (panelPassMilestones) panelPassMilestones.style.display = (isAll || activeTab === 'pass') ? 'block' : 'none';
  if (panelSettings) panelSettings.style.display = (isAll || activeTab === 'settings') ? 'block' : 'none';
  if (panelSeason) panelSeason.style.display = (isAll || activeTab === 'season') ? 'block' : 'none';
  if (panelSupport) panelSupport.style.display = (isAll || activeTab === 'support') ? 'block' : 'none';

  return activeTab;
}

function switchAdminEventTab(tabKey) {
  const rawKey = String(tabKey || '').trim().toLowerCase();
  const activeTab = syncAdminEventTabVisibility(rawKey);

  if (activeTab === 'all' || activeTab === 'pass') {
    if (typeof renderAdminPassPanel === 'function') renderAdminPassPanel();
  }
  if (activeTab === 'all' || activeTab === 'settings') {
    if (typeof loadAdminAppSettingsUI === 'function') loadAdminAppSettingsUI();
    if (rawKey === 'pro' && typeof filterAdminEventSettings === 'function') {
      filterAdminEventSettings('pro');
    }
  }
  if (activeTab === 'all' || activeTab === 'season') {
    if (typeof startAdminEventTimer === 'function') startAdminEventTimer();
    renderAdminEventContenders();
    renderProfileSessionHistory();
  }
  if (activeTab === 'all' || activeTab === 'support') {
    if (typeof renderAdminFeedbackList === 'function') renderAdminFeedbackList();
  }
}
window.syncAdminEventTabVisibility = syncAdminEventTabVisibility;
window.switchAdminEventTab = switchAdminEventTab;

function renderAdminProTasksPanel() {
  const settings = getStoredProEventSettings();
  
  const badge = document.getElementById('proEventStatusBadge');
  const toggleBtn = document.getElementById('labelToggleProEvent');
  if (badge) {
    if (settings.active) {
      badge.textContent = '● EVENT ACTIVE';
      badge.style.background = 'rgba(16, 185, 129, 0.2)';
      badge.style.color = '#34d399';
      badge.style.borderColor = 'rgba(52, 211, 153, 0.5)';
      if (toggleBtn) toggleBtn.textContent = 'Turn Off ⏸️';
    } else {
      badge.textContent = '○ EVENT OFF';
      badge.style.background = 'rgba(239, 68, 68, 0.2)';
      badge.style.color = '#f87171';
      badge.style.borderColor = 'rgba(239, 68, 68, 0.5)';
      if (toggleBtn) toggleBtn.textContent = 'Turn On ▶️';
    }
  }

  const timerEl = document.getElementById('proDetailTimerText');
  if (timerEl) timerEl.textContent = `⏱️ ${settings.durationHours || 48}H 00M`;

  const costEl = document.getElementById('proDetailCostText');
  if (costEl) costEl.textContent = `🪙 ${settings.packageCoinCost || 50} + 🎟️ ${settings.packageTicketCost || 2}`;

  const tasks = settings.tasks || [];
  const t1 = tasks[0] || { title: 'Mission 1: Promo Signup', rewardCoins: 500, url: 'https://youtube.com', verificationCode: '583921' };
  const t2 = tasks[1] || { title: 'Mission 2: Community Join', rewardCoins: 250, url: 'https://telegram.org', verificationCode: '749201' };
  const t3 = tasks[2] || { title: 'Mission 3: Survey Bonus', rewardCoins: 250, url: 'https://google.com', verificationCode: '382910' };

  const totalBounty = (Number(t1.rewardCoins || t1.reward || 500)) + 
                      (Number(t2.rewardCoins || t2.reward || 250)) + 
                      (Number(t3.rewardCoins || t3.reward || 250));

  const bountyEl = document.getElementById('proDetailBountyText');
  if (bountyEl) bountyEl.textContent = `🪙 ${totalBounty.toLocaleString()}`;

  const listContainer = document.getElementById('proTasksDetailList');
  if (listContainer) {
    listContainer.innerHTML = `
      <!-- Sub-Task 1 Card -->
      <div class="pro-subtask-card" style="border-left: 4px solid #facc15;">
        <div class="pro-subtask-info">
          <div class="pro-subtask-title-row">
            <span class="pro-subtask-badge half-bounty">🎁 1 of 3 • Half Price Award (50%)</span>
            <span style="font-weight: 800; color: #ffffff; font-size: 0.88rem;">${escapeHtml(t1.title)}</span>
          </div>
          <div style="font-size: 0.72rem; color: #94a3b8; display: flex; gap: 8px; align-items: center; margin-top: 4px; flex-wrap: wrap;">
            <span>Reward: <b style="color: #fbbf24; font-size: 0.82rem;">🪙 ${t1.rewardCoins || t1.reward || 500} Coins</b> (Wins 50% = 500 Coins on this task!)</span>
            <span>&bull;</span>
            <span>Secret Code: <b style="color: #facc15; font-family: monospace;">${t1.verificationCode || t1.code || '583921'}</b></span>
          </div>
          <div style="font-size: 0.7rem; color: #38bdf8; margin-top: 3px; word-break: break-all;">
            Target URL: <a href="${t1.url || t1.link || '#'}" target="_blank" style="color: #38bdf8; text-decoration: underline;">${t1.url || t1.link || 'https://youtube.com'}</a>
          </div>
        </div>
        <div style="text-align: right; flex-shrink: 0;">
          <span style="display: inline-block; padding: 2px 8px; border-radius: 4px; background: rgba(56, 189, 248, 0.15); border: 1px solid rgba(56, 189, 248, 0.3); font-size: 0.7rem; color: #7dd3fc; font-weight: 800;">
            Task #1
          </span>
        </div>
      </div>

      <!-- Sub-Task 2 Card -->
      <div class="pro-subtask-card" style="border-left: 4px solid #34d399;">
        <div class="pro-subtask-info">
          <div class="pro-subtask-title-row">
            <span class="pro-subtask-badge">⚡ 2 of 3 • Mid Mission</span>
            <span style="font-weight: 800; color: #ffffff; font-size: 0.88rem;">${escapeHtml(t2.title)}</span>
          </div>
          <div style="font-size: 0.72rem; color: #94a3b8; display: flex; gap: 8px; align-items: center; margin-top: 4px; flex-wrap: wrap;">
            <span>Reward: <b style="color: #fbbf24; font-size: 0.82rem;">🪙 ${t2.rewardCoins || t2.reward || 250} Coins</b></span>
            <span>&bull;</span>
            <span>Secret Code: <b style="color: #facc15; font-family: monospace;">${t2.verificationCode || t2.code || '749201'}</b></span>
          </div>
          <div style="font-size: 0.7rem; color: #38bdf8; margin-top: 3px; word-break: break-all;">
            Target URL: <a href="${t2.url || t2.link || '#'}" target="_blank" style="color: #38bdf8; text-decoration: underline;">${t2.url || t2.link || 'https://telegram.org'}</a>
          </div>
        </div>
        <div style="text-align: right; flex-shrink: 0;">
          <span style="display: inline-block; padding: 2px 8px; border-radius: 4px; background: rgba(56, 189, 248, 0.15); border: 1px solid rgba(56, 189, 248, 0.3); font-size: 0.7rem; color: #7dd3fc; font-weight: 800;">
            Task #2
          </span>
        </div>
      </div>

      <!-- Sub-Task 3 Card -->
      <div class="pro-subtask-card" style="border-left: 4px solid #a855f7;">
        <div class="pro-subtask-info">
          <div class="pro-subtask-title-row">
            <span class="pro-subtask-badge" style="background: rgba(168, 85, 247, 0.2); color: #c084fc;">🏆 3 of 3 • Full Package Completion Bounty</span>
            <span style="font-weight: 800; color: #ffffff; font-size: 0.88rem;">${escapeHtml(t3.title)}</span>
          </div>
          <div style="font-size: 0.72rem; color: #94a3b8; display: flex; gap: 8px; align-items: center; margin-top: 4px; flex-wrap: wrap;">
            <span>Reward: <b style="color: #fbbf24; font-size: 0.82rem;">🪙 ${t3.rewardCoins || t3.reward || 250} Coins</b> (Wins Full Total Package Bounty!)</span>
            <span>&bull;</span>
            <span>Secret Code: <b style="color: #facc15; font-family: monospace;">${t3.verificationCode || t3.code || '382910'}</b></span>
          </div>
          <div style="font-size: 0.7rem; color: #38bdf8; margin-top: 3px; word-break: break-all;">
            Target URL: <a href="${t3.url || t3.link || '#'}" target="_blank" style="color: #38bdf8; text-decoration: underline;">${t3.url || t3.link || 'https://google.com'}</a>
          </div>
        </div>
        <div style="text-align: right; flex-shrink: 0;">
          <span style="display: inline-block; padding: 2px 8px; border-radius: 4px; background: rgba(168, 85, 247, 0.2); border: 1px solid rgba(168, 85, 247, 0.4); font-size: 0.7rem; color: #c084fc; font-weight: 800;">
            Task #3
          </span>
        </div>
      </div>
    `;
  }
}

function toggleProEventActive() {
  const settings = getStoredProEventSettings();
  settings.active = !settings.active;
  saveProEventSettings(settings);
  renderAdminProTasksPanel();
  showToast(settings.active ? '● Pro Event Activated!' : '○ Pro Event Turned Off!');
}

function openEditProTasksModal() {
  const settings = getStoredProEventSettings();
  const tasks = settings.tasks || [];
  const t1 = tasks[0] || {};
  const t2 = tasks[1] || {};
  const t3 = tasks[2] || {};

  const durEl = document.getElementById('editProEventDuration');
  if (durEl) durEl.value = settings.durationHours || 48;
  const coinCostEl = document.getElementById('editProPackageCoinCost');
  if (coinCostEl) coinCostEl.value = settings.packageCoinCost || 50;
  const ticketCostEl = document.getElementById('editProPackageTicketCost');
  if (ticketCostEl) ticketCostEl.value = settings.packageTicketCost || 2;
  const activeToggle = document.getElementById('editProEventActiveToggle');
  if (activeToggle) activeToggle.checked = (settings.active !== false);

  const t1Title = document.getElementById('editProTask1Title');
  if (t1Title) t1Title.value = t1.title || 'Mission 1: Promo Signup';
  const t1Price = document.getElementById('editProTask1Price');
  if (t1Price) t1Price.value = t1.rewardCoins || t1.reward || 500;
  const t1Url = document.getElementById('editProTask1Url');
  if (t1Url) t1Url.value = t1.url || t1.link || 'https://youtube.com';
  const t1Code = document.getElementById('editProTask1Code');
  if (t1Code) t1Code.value = t1.verificationCode || t1.code || '583921';

  const t2Title = document.getElementById('editProTask2Title');
  if (t2Title) t2Title.value = t2.title || 'Mission 2: Community Join';
  const t2Price = document.getElementById('editProTask2Price');
  if (t2Price) t2Price.value = t2.rewardCoins || t2.reward || 250;
  const t2Url = document.getElementById('editProTask2Url');
  if (t2Url) t2Url.value = t2.url || t2.link || 'https://telegram.org';
  const t2Code = document.getElementById('editProTask2Code');
  if (t2Code) t2Code.value = t2.verificationCode || t2.code || '749201';

  const t3Title = document.getElementById('editProTask3Title');
  if (t3Title) t3Title.value = t3.title || 'Mission 3: Survey Bonus';
  const t3Price = document.getElementById('editProTask3Price');
  if (t3Price) t3Price.value = t3.rewardCoins || t3.reward || 250;
  const t3Url = document.getElementById('editProTask3Url');
  if (t3Url) t3Url.value = t3.url || t3.link || 'https://google.com';
  const t3Code = document.getElementById('editProTask3Code');
  if (t3Code) t3Code.value = t3.verificationCode || t3.code || '382910';

  updateEditProBountyPreview();
  const modal = document.getElementById('adminProTaskEditModalOverlay');
  if (modal) modal.style.display = 'flex';
}

function closeEditProTasksModal() {
  const modal = document.getElementById('adminProTaskEditModalOverlay');
  if (modal) modal.style.display = 'none';
}

function updateEditProBountyPreview() {
  const p1 = parseInt(document.getElementById('editProTask1Price')?.value || '500', 10) || 0;
  const p2 = parseInt(document.getElementById('editProTask2Price')?.value || '250', 10) || 0;
  const p3 = parseInt(document.getElementById('editProTask3Price')?.value || '250', 10) || 0;
  const total = p1 + p2 + p3;
  const label = document.getElementById('editProTotalBountyPreview');
  if (label) label.textContent = `Total: ${total.toLocaleString()} Coins`;
}

function handleSaveProTasksForm(e) {
  if (e && e.preventDefault) e.preventDefault();

  const durationHours = parseInt(document.getElementById('editProEventDuration')?.value || '48', 10);
  const packageCoinCost = parseInt(document.getElementById('editProPackageCoinCost')?.value || '50', 10);
  const packageTicketCost = parseInt(document.getElementById('editProPackageTicketCost')?.value || '2', 10);
  const isActive = document.getElementById('editProEventActiveToggle')?.checked ?? true;

  const t1 = {
    id: "task_pro_1",
    title: document.getElementById('editProTask1Title')?.value.trim() || 'Mission 1: Promo Signup',
    category: "pro",
    rewardCoins: parseInt(document.getElementById('editProTask1Price')?.value || '500', 10),
    reward: parseInt(document.getElementById('editProTask1Price')?.value || '500', 10),
    coins: parseInt(document.getElementById('editProTask1Price')?.value || '500', 10),
    url: document.getElementById('editProTask1Url')?.value.trim() || 'https://youtube.com',
    link: document.getElementById('editProTask1Url')?.value.trim() || 'https://youtube.com',
    verificationCode: document.getElementById('editProTask1Code')?.value.trim() || '583921',
    code: document.getElementById('editProTask1Code')?.value.trim() || '583921',
    secretCode: document.getElementById('editProTask1Code')?.value.trim() || '583921',
    description: "First mission of 3-task package (Half price awarded here!)",
    isPackagePart: true,
    packagePartIndex: 1,
    active: isActive
  };

  const t2 = {
    id: "task_pro_2",
    title: document.getElementById('editProTask2Title')?.value.trim() || 'Mission 2: Community Join',
    category: "pro",
    rewardCoins: parseInt(document.getElementById('editProTask2Price')?.value || '250', 10),
    reward: parseInt(document.getElementById('editProTask2Price')?.value || '250', 10),
    coins: parseInt(document.getElementById('editProTask2Price')?.value || '250', 10),
    url: document.getElementById('editProTask2Url')?.value.trim() || 'https://telegram.org',
    link: document.getElementById('editProTask2Url')?.value.trim() || 'https://telegram.org',
    verificationCode: document.getElementById('editProTask2Code')?.value.trim() || '749201',
    code: document.getElementById('editProTask2Code')?.value.trim() || '749201',
    secretCode: document.getElementById('editProTask2Code')?.value.trim() || '749201',
    description: "Second mission of 3-task package",
    isPackagePart: true,
    packagePartIndex: 2,
    active: isActive
  };

  const t3 = {
    id: "task_pro_3",
    title: document.getElementById('editProTask3Title')?.value.trim() || 'Mission 3: Survey Bonus',
    category: "pro",
    rewardCoins: parseInt(document.getElementById('editProTask3Price')?.value || '250', 10),
    reward: parseInt(document.getElementById('editProTask3Price')?.value || '250', 10),
    coins: parseInt(document.getElementById('editProTask3Price')?.value || '250', 10),
    url: document.getElementById('editProTask3Url')?.value.trim() || 'https://google.com',
    link: document.getElementById('editProTask3Url')?.value.trim() || 'https://google.com',
    verificationCode: document.getElementById('editProTask3Code')?.value.trim() || '382910',
    code: document.getElementById('editProTask3Code')?.value.trim() || '382910',
    secretCode: document.getElementById('editProTask3Code')?.value.trim() || '382910',
    description: "Third mission of 3-task package (Full package completion bounty!)",
    isPackagePart: true,
    packagePartIndex: 3,
    active: isActive
  };

  const settings = {
    active: isActive,
    durationHours,
    packageCoinCost,
    packageTicketCost,
    startTime: Date.now(),
    endTime: Date.now() + durationHours * 3600000,
    tasks: [t1, t2, t3]
  };

  saveProEventSettings(settings);
  closeEditProTasksModal();
  renderAdminProTasksPanel();
  showToast('💎 Pro Tasks & 3-Task Pack updated successfully! ✓');
}

function renderAdminPassPanel() {
  const evtState = (window.TapEmpireUtils && typeof window.TapEmpireUtils.getPassEventState === 'function')
    ? window.TapEmpireUtils.getPassEventState()
    : null;
  const appCfg = (window.TapEmpireUtils && typeof window.TapEmpireUtils.getAppSettings === 'function')
    ? window.TapEmpireUtils.getAppSettings()
    : null;
  const activeSeasonNum = Math.max(
    1,
    parseInt(
      (evtState && evtState.seasonNumber) ||
      (appCfg && appCfg.seasonPass && appCfg.seasonPass.seasonNumber) ||
      localStorage.getItem('task_pass_active_season_id') ||
      '1',
      10
    ) || 1
  );

  const titleEl = document.getElementById('passDetailSeasonTitle');
  if (titleEl) titleEl.textContent = `Season ${activeSeasonNum}: Light the Fuse`;
  const seasonInput = document.getElementById('adminPassSeasonNumberInput');
  if (seasonInput) seasonInput.value = String(activeSeasonNum);
  const cfgSeasonInput = document.getElementById('cfgPassSeasonNumber');
  if (cfgSeasonInput) cfgSeasonInput.value = String(activeSeasonNum);

  const tiersEl = document.getElementById('passDetailTotalLevels');
  if (tiersEl) tiersEl.textContent = '500 Levels';

  const rewardEl = document.getElementById('passDetailMilestoneReward');
  if (rewardEl) rewardEl.textContent = '⭐ 3,000 Stars';

  let startTime = parseInt(localStorage.getItem('season_pass_start_timestamp') || '0', 10) || 0;
  if (!startTime && appCfg && appCfg.seasonPass && appCfg.seasonPass.startTime > 0) {
    startTime = Number(appCfg.seasonPass.startTime) || 0;
  }
  const startInput = document.getElementById('adminSeasonStartTimeInput');
  if (startInput) {
    if (startTime > 0) {
      const d = new Date(startTime);
      const pad = n => n.toString().padStart(2, '0');
      startInput.value = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    } else {
      startInput.value = '';
    }
  }

  const endTime = getStoredSeasonPassEndTime();
  const endInput = document.getElementById('adminSeasonEndTimeInput');
  if (endInput) {
    const d = new Date(endTime);
    const pad = n => n.toString().padStart(2, '0');
    endInput.value = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  updateAdminSeasonCountdownDisplay();

  const milestonesContainer = document.getElementById('passMilestonesPreviewGrid');
  if (milestonesContainer) {
    renderPassLevelsGrid(currentPassTierRangeStart);
  }
}

function getStoredSeasonPassEndTime() {
  if (window.TapEmpireUtils && typeof window.TapEmpireUtils.getPassEventState === 'function') {
    const resolved = window.TapEmpireUtils.getPassEventState();
    if (resolved && resolved.endTime > 0) return resolved.endTime;
  }
  const stored = localStorage.getItem('season_pass_end_timestamp');
  if (stored) {
    const val = parseInt(stored, 10);
    if (!isNaN(val) && val > Date.now()) return val;
  }
  const appCfg = (window.TapEmpireUtils && typeof window.TapEmpireUtils.getAppSettings === 'function')
    ? window.TapEmpireUtils.getAppSettings()
    : null;
  if (appCfg && appCfg.seasonPass && appCfg.seasonPass.endTime > Date.now()) {
    return Number(appCfg.seasonPass.endTime);
  }
  const defaultEnd = Date.now() + 21 * 86400000;
  localStorage.setItem('season_pass_end_timestamp', defaultEnd.toString());
  return defaultEnd;
}

function formatSeasonCountdown(ms) {
  if (ms <= 0) return 'Season Ended';
  const totalSec = Math.floor(ms / 1000);
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${d}d ${h.toString().padStart(2, '0')}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
}

function updateAdminSeasonCountdownDisplay() {
  const startTime = parseInt(localStorage.getItem('season_pass_start_timestamp') || '0', 10) || 0;
  const endTime = getStoredSeasonPassEndTime();
  const now = Date.now();
  const liveEl = document.getElementById('passDetailLiveCountdown');
  const badgeEl = document.getElementById('adminLiveSeasonCountdownBadge');
  const statusPill = document.getElementById('passStatusBadge');

  if (startTime > now) {
    const text = `🚀 Coming Soon: ${formatSeasonCountdown(startTime - now)}`;
    if (liveEl) { liveEl.textContent = text; liveEl.style.color = '#fde047'; }
    if (badgeEl) { badgeEl.textContent = text; badgeEl.style.color = '#fde047'; }
    if (statusPill) { statusPill.textContent = '🚀 COMING SOON'; }
    return;
  }

  const diff = endTime - now;
  const formatted = formatSeasonCountdown(diff);
  if (liveEl) { liveEl.textContent = `⏱️ ${formatted}`; liveEl.style.color = '#38bdf8'; }
  if (badgeEl) { badgeEl.textContent = `⏱️ Ends: ${formatted}`; badgeEl.style.color = '#38bdf8'; }
  if (statusPill) { statusPill.textContent = diff > 0 ? '⚡ PASS ACTIVE' : '⏱️ ENDED'; }
}

setInterval(updateAdminSeasonCountdownDisplay, 1000);

function applyAdminQuickDays(days) {
  const d = parseInt(days, 10);
  if (!d || d < 1) return;
  const targetDate = new Date(Date.now() + d * 86400000);
  const input = document.getElementById('adminSeasonEndTimeInput');
  if (input) {
    const pad = n => n.toString().padStart(2, '0');
    input.value = `${targetDate.getFullYear()}-${pad(targetDate.getMonth()+1)}-${pad(targetDate.getDate())}T${pad(targetDate.getHours())}:${pad(targetDate.getMinutes())}`;
  }
}
window.applyAdminQuickDays = applyAdminQuickDays;

function clearAdminComingSoonTimer() {
  const startInput = document.getElementById('adminSeasonStartTimeInput');
  if (startInput) startInput.value = '';
  saveAdminSeasonTimer();
}
window.clearAdminComingSoonTimer = clearAdminComingSoonTimer;

async function saveAdminSeasonTimer() {
  const startInput = document.getElementById('adminSeasonStartTimeInput');
  let startTimestamp = 0;
  if (startInput && startInput.value) {
    const parsedStart = new Date(startInput.value).getTime();
    if (!isNaN(parsedStart) && parsedStart > 0) startTimestamp = parsedStart;
  }
  localStorage.setItem('season_pass_start_timestamp', startTimestamp.toString());

  const input = document.getElementById('adminSeasonEndTimeInput');
  let targetTimestamp = 0;
  if (input && input.value) {
    targetTimestamp = new Date(input.value).getTime();
  }
  if (!targetTimestamp || isNaN(targetTimestamp) || targetTimestamp <= Date.now()) {
    const quickDays = parseInt(document.getElementById('adminSeasonQuickDays')?.value || '21', 10);
    targetTimestamp = Date.now() + Math.max(1, quickDays) * 86400000;
  }

  localStorage.setItem('season_pass_end_timestamp', targetTimestamp.toString());

  const existingPassEvt = (window.TapEmpireUtils && typeof window.TapEmpireUtils.getPassEventState === 'function')
    ? window.TapEmpireUtils.getPassEventState()
    : null;
  const seasonNumInputVal = parseInt(document.getElementById('adminPassSeasonNumberInput')?.value || '', 10);
  const seasonNum = (!isNaN(seasonNumInputVal) && seasonNumInputVal >= 1)
    ? seasonNumInputVal
    : Math.max(1, Number((existingPassEvt && existingPassEvt.seasonNumber) || 1) || 1);
  const effectiveStart = startTimestamp > Date.now() ? startTimestamp : Date.now();
  const cycleDurationMs = Math.max(60000, targetTimestamp - effectiveStart);

  localStorage.setItem('task_pass_active_season_id', String(seasonNum));
  const titleEl = document.getElementById('passDetailSeasonTitle');
  if (titleEl) titleEl.textContent = `Season ${seasonNum}: Light the Fuse`;
  const cfgSeasonInput = document.getElementById('cfgPassSeasonNumber');
  if (cfgSeasonInput) cfgSeasonInput.value = String(seasonNum);

  if (window.TapEmpireUtils && typeof window.TapEmpireUtils.saveAppSettingsToCloud === 'function') {
    await runCloudSaveWithTimeout(() => window.TapEmpireUtils.saveAppSettingsToCloud({
      seasonPass: {
        seasonNumber: seasonNum,
        startTime: startTimestamp,
        endTime: targetTimestamp,
        cycleDurationMs,
        forceSeasonSync: true
      }
    }), 2500);
  }
  if (window.TapEmpireUtils && typeof window.TapEmpireUtils.savePassEventToCloud === 'function') {
    await runCloudSaveWithTimeout(() => window.TapEmpireUtils.savePassEventToCloud({
      seasonNumber: seasonNum,
      startTime: startTimestamp,
      endTime: targetTimestamp,
      cycleDurationMs,
      lastRestartReason: 'admin_season_edit',
      forceSeasonSync: true
    }, { isTimerRollover: false }), 2500);
  }

  try {
    const syncChannel = new BroadcastChannel('nova_task_sync');
    syncChannel.postMessage({ type: 'SEASON_TIMER_UPDATED', seasonNumber: seasonNum, startTime: startTimestamp, endTime: targetTimestamp, timestamp: Date.now() });
    syncChannel.close();
  } catch (e) {}

  if (window.firebaseSync && typeof window.firebaseSync.database === 'object') {
    try {
      window.firebaseSync.database.ref('season_pass_settings').set({
        seasonStartTime: startTimestamp,
        seasonEndTime: targetTimestamp,
        updatedAt: Date.now()
      });
    } catch (e) {}
  }

  updateAdminSeasonCountdownDisplay();
  const statusEl = document.getElementById('adminSeasonTimerStatusMsg');
  if (statusEl) {
    statusEl.style.display = 'block';
    statusEl.textContent = startTimestamp > Date.now()
      ? `✓ Coming Soon (${formatSeasonCountdown(startTimestamp - Date.now())}) & End Date saved!`
      : `✓ Live Season End Date set! Ends in ${formatSeasonCountdown(targetTimestamp - Date.now())}`;
    setTimeout(() => { if (statusEl) statusEl.style.display = 'none'; }, 4500);
  }
  showToast('⏱️ Pass Coming Soon & End Date Timers saved & synced! ✓');
}
window.saveAdminSeasonTimer = saveAdminSeasonTimer;
window.getStoredSeasonPassEndTime = getStoredSeasonPassEndTime;

function adminTogglePassActivation() {
  showToast('🔒 Pass configuration is fixed and cannot be changed.');
}

function openEditPassSettingsModal() {
  showToast('🔒 Pass levels & rewards are fixed. Only Coming Soon & End Date timers can be edited.');
}

function closeEditPassSettingsModal() {
  const modal = document.getElementById('adminPassEditModalOverlay');
  if (modal) modal.style.display = 'none';
}

function handleSavePassSettingsForm(e) {
  if (e && e.preventDefault) e.preventDefault();
  closeEditPassSettingsModal();
  showToast('🔒 Pass structure is fixed and cannot be changed.');
}

window.switchAdminEventTab = switchAdminEventTab;
window.renderAdminProTasksPanel = renderAdminProTasksPanel;
window.renderAdminPassPanel = renderAdminPassPanel;
window.toggleProEventActive = toggleProEventActive;
window.openEditProTasksModal = openEditProTasksModal;
window.closeEditProTasksModal = closeEditProTasksModal;
window.updateEditProBountyPreview = updateEditProBountyPreview;
window.handleSaveProTasksForm = handleSaveProTasksForm;
window.adminTogglePassActivation = adminTogglePassActivation;
window.openEditPassSettingsModal = openEditPassSettingsModal;
window.closeEditPassSettingsModal = closeEditPassSettingsModal;
window.handleSavePassSettingsForm = handleSavePassSettingsForm;

// =============================================================================
// ADMIN GLOBAL LIMITS, VIP STAR PLAN, PROGRESSIVE DAILY & EVENT LEVELS EDITOR
// =============================================================================


const ADMIN_PASS_EVENT_META = [
  { id: 'snow', key: 'Snow', defName: 'Snow', icon: 'sticker-snow.png', defLvl: 10, defCred: 25, defCost: 5, defMin: 60, defCoins: 250, defStars: 2, defTickets: 2, defDiamonds: 1, defCode: 'SNOW250' },
  { id: 'balloon', key: 'Balloon', defName: 'Balloon', icon: 'sticker-balloon.png', defLvl: 50, defCred: 75, defCost: 5, defMin: 60, defCoins: 400, defStars: 0, defTickets: 3, defDiamonds: 2, defCode: 'BALLOON400' },
  { id: 'kite', key: 'Kite', defName: 'Kite', icon: 'sticker-kite.png', defLvl: 100, defCred: 150, defCost: 5, defMin: 60, defCoins: 600, defStars: 5, defTickets: 5, defDiamonds: 3, defCode: 'KITE600' }
];

function populatePassMegaEventsInputs(s) {
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
  const pme = (s && s.passMegaEvents) || {};
  setVal('cfgMegaPrizeTitle', pme.megaTitle || '₹1,000 Gift Card');
  setVal('cfgMegaPrizeAmount', pme.megaAmountInr ?? 1000);
  setVal('cfgMegaPrizeTargetLevel', pme.megaTargetLevel ?? 500);
  setVal('cfgMegaPrizeCost', pme.megaCreditCost ?? 0);
  setVal('cfgMegaPrizeTimerMin', pme.megaDurationMinutes ?? 60);
  setVal('cfgMegaPrizeTaskLink', pme.megaTaskLink !== undefined ? pme.megaTaskLink : 'https://t.me/TaskEarnChannel');
  setVal('cfgMegaPrizeVerifyCode', pme.megaVerifyCode !== undefined ? pme.megaVerifyCode : 'GIFT1000');
  setVal('cfgEvtCreditsPerLevel', pme.creditsPerPassLevel ?? 1);
  setVal('cfgEventCoinsPerCredit', pme.coinsPerCredit ?? 100);
  const evList = Array.isArray(pme.events) ? pme.events : [];
  ADMIN_PASS_EVENT_META.forEach((meta) => {
    const ev = evList.find(x => x && x.id === meta.id) || {};
    setVal(`cfgEvt${meta.key}Name`, ev.shortLabel || ev.name || meta.defName);
    setVal(`cfgEvt${meta.key}Cost`, ev.creditCost ?? meta.defCost);
    setVal(`cfgEvt${meta.key}TimerMin`, ev.durationMinutes ?? meta.defMin);
    setVal(`cfgEvt${meta.key}RewardCoins`, ev.rewardCoins ?? meta.defCoins);
    setVal(`cfgEvt${meta.key}RewardTickets`, ev.rewardTickets ?? meta.defTickets);
    setVal(`cfgEvt${meta.key}RewardDiamonds`, ev.rewardDiamonds ?? meta.defDiamonds);
    setVal(`cfgEvt${meta.key}Link`, ev.taskLink !== undefined ? ev.taskLink : 'https://t.me/TaskEarnChannel');
    setVal(`cfgEvt${meta.key}Code`, ev.verifyCode !== undefined ? ev.verifyCode : meta.defCode);
    setVal(`cfgEvt${meta.key}Level`, ev.targetLevel ?? meta.defLvl);
    setVal(`cfgEvt${meta.key}Credits`, ev.creditReward ?? meta.defCred);
  });
}

function collectPassMegaEventsFromAdminInputs() {
  const num = (id, def, minVal, maxVal) => {
    const n = parseInt(document.getElementById(id)?.value || '', 10);
    const val = isNaN(n) ? def : n;
    return maxVal !== undefined ? Math.max(minVal, Math.min(maxVal, val)) : Math.max(minVal, val);
  };
  const str = (id, def) => (document.getElementById(id)?.value || '').trim() || def;
  const rawStr = (id, def) => {
    const el = document.getElementById(id);
    return el ? String(el.value || '').trim() : def;
  };
  const megaInr = num('cfgMegaPrizeAmount', 1000, 1);
  const megaTitle = str('cfgMegaPrizeTitle', `₹${megaInr.toLocaleString()} Gift Card`);
  const megaLvl = num('cfgMegaPrizeTargetLevel', 500, 1, 500);
  return {
    megaTitle,
    megaAmountInr: megaInr,
    megaTargetLevel: megaLvl,
    megaSubtitle: `Complete Pass Levels 1 to ${megaLvl} to win ${megaTitle}!`,
    megaCreditCost: num('cfgMegaPrizeCost', 0, 0),
    megaDurationMinutes: num('cfgMegaPrizeTimerMin', 60, 1),
    megaTaskLink: rawStr('cfgMegaPrizeTaskLink', 'https://t.me/TaskEarnChannel'),
    megaVerifyCode: rawStr('cfgMegaPrizeVerifyCode', 'GIFT1000'),
    creditsPerPassLevel: num('cfgEvtCreditsPerLevel', 1, 1),
    coinsPerCredit: num('cfgEventCoinsPerCredit', 100, 1),
    events: ADMIN_PASS_EVENT_META.map((meta) => {
      const label = str(`cfgEvt${meta.key}Name`, meta.defName);
      return {
        id: meta.id,
        name: `${label} Event`,
        shortLabel: label,
        icon: meta.icon,
        targetLevel: num(`cfgEvt${meta.key}Level`, meta.defLvl, 1, 500),
        creditReward: num(`cfgEvt${meta.key}Credits`, meta.defCred, 1),
        creditCost: num(`cfgEvt${meta.key}Cost`, meta.defCost, 1),
        durationMinutes: num(`cfgEvt${meta.key}TimerMin`, meta.defMin, 1),
        taskLink: rawStr(`cfgEvt${meta.key}Link`, 'https://t.me/TaskEarnChannel'),
        verifyCode: rawStr(`cfgEvt${meta.key}Code`, meta.defCode),
        rewardCoins: num(`cfgEvt${meta.key}RewardCoins`, meta.defCoins, 0),
        rewardStars: meta.defStars,
        rewardTickets: num(`cfgEvt${meta.key}RewardTickets`, meta.defTickets, 0),
        rewardDiamonds: num(`cfgEvt${meta.key}RewardDiamonds`, meta.defDiamonds, 0),
        enabled: true
      };
    })
  };
}


async function saveAdminMegaEventsConfig() {
  const btn = document.getElementById('btnSaveAdminMegaEvents');
  const statusEl = document.getElementById('adminMegaEventsStatusMsg');
  const passMegaEvents = collectPassMegaEventsFromAdminInputs();
  if (btn) btn.disabled = true;
  try {
    persistAppSettingsLocally({ passMegaEvents });
    let saveRes = { ok: false, offline: true };
    if (window.TapEmpireUtils && typeof window.TapEmpireUtils.saveAppSettingsToCloud === 'function') {
      saveRes = await runCloudSaveWithTimeout(() => window.TapEmpireUtils.saveAppSettingsToCloud({ passMegaEvents }), 2500);
    }
    if (saveRes.error && !saveRes.offline && !saveRes.timedOut) {
      throw saveRes.error;
    }
    const offlineSuffix = (saveRes.offline || saveRes.timedOut) ? ' (saved locally; cloud sync pending)' : '';
    if (statusEl) {
      statusEl.style.display = 'block';
      statusEl.textContent = `✓ Saved "${passMegaEvents.megaTitle}" & 3 Circle Event Gifts!${offlineSuffix}`;
      setTimeout(() => { if (statusEl) statusEl.style.display = 'none'; }, 4000);
    }
    showToast(`✓ Saved Mega Prize & Circle Event Gifts!${offlineSuffix}`, 3000);
  } catch (err) {
    if (statusEl) {
      statusEl.style.display = 'block';
      statusEl.textContent = '✓ Saved locally (cloud sync failed).';
      setTimeout(() => { if (statusEl) statusEl.style.display = 'none'; }, 4000);
    }
    showToast('⚠️ Saved Mega Prize locally; cloud sync failed.');
  } finally {
    if (btn) btn.disabled = false;
  }
}
window.saveAdminMegaEventsConfig = saveAdminMegaEventsConfig;



function loadPassPageSettingsBridge() {
  const s = (window.TapEmpireUtils && typeof window.TapEmpireUtils.getAppSettings === 'function')
    ? window.TapEmpireUtils.getAppSettings()
    : {};
  const activeSeasonVal = Math.max(
    1,
    parseInt(
      (s && s.seasonPass && s.seasonPass.seasonNumber) ||
      localStorage.getItem('task_pass_active_season_id') ||
      '1',
      10
    ) || 1
  );
  const inp = document.getElementById('adminPassSeasonNumberInput');
  if (inp) inp.value = String(activeSeasonVal);
  if (typeof populatePassMegaEventsInputs === 'function') populatePassMegaEventsInputs(s);
  if (typeof renderAdminPassPanel === 'function') renderAdminPassPanel();
}
window.populatePassMegaEventsInputs = populatePassMegaEventsInputs;
window.collectPassMegaEventsFromAdminInputs = collectPassMegaEventsFromAdminInputs;
window.loadAdminAppSettingsUI = loadPassPageSettingsBridge;

document.addEventListener('DOMContentLoaded', () => {
  loadPassPageSettingsBridge();
});
window.addEventListener('settings:changed', loadPassPageSettingsBridge);

let currentPassTierRangeStart = 1;
const PASS_REWARD_EMOJI = { coins: '🪙', tickets: '🎟️', diamonds: '💎', stars: '⭐' };

function getDefaultPassTierConfig(tier) {
  const t = Math.max(1, Math.min(500, parseInt(tier, 10) || 1));
  const bandIndex = Math.floor((t - 1) / 10);
  if (t % 10 === 0) {
    const milestoneIndex = Math.floor(t / 10);
    const passAmount = t >= 500 ? 500 : Math.max(1, Math.round((100 + (milestoneIndex - 1) * 25) / 10));
    const freeAmount = Math.max(1, Math.floor(passAmount / 2));
    return { tier: t, rewardType: 'stars', freeReward: freeAmount, passReward: passAmount, tasksRequired: 1, taskTitle: `Complete ${t === 1 ? '1 Task' : 'Tasks'}`, taskLink: '', verifyCode: '' };
  }
  if (t % 2 === 0) {
    const passAmount = 5 + bandIndex * 5;
    const freeAmount = Math.max(1, Math.floor(passAmount / 2));
    const rewardType = (t % 10 === 4 || t % 10 === 8) ? 'diamonds' : 'tickets';
    return { tier: t, rewardType, freeReward: freeAmount, passReward: passAmount, tasksRequired: 1, taskTitle: '', taskLink: '', verifyCode: '' };
  }
  const passAmount = 100 + bandIndex * 10;
  const freeAmount = Math.round(passAmount / 2);
  return { tier: t, rewardType: 'coins', freeReward: freeAmount, passReward: passAmount, tasksRequired: 1, taskTitle: '', taskLink: '', verifyCode: '' };
}

function getPassLevelsOverrides() {
  const s = (window.TapEmpireUtils && typeof window.TapEmpireUtils.getAppSettings === 'function')
    ? window.TapEmpireUtils.getAppSettings()
    : {};
  return (s && s.passLevels && typeof s.passLevels === 'object') ? s.passLevels : {};
}

function renderPassLevelsGrid(rangeStart = currentPassTierRangeStart) {
  const grid = document.getElementById('passMilestonesPreviewGrid');
  if (!grid) return;
  const start = Math.max(1, Math.min(401, parseInt(rangeStart, 10) || 1));
  const end = Math.min(500, start + 99);
  currentPassTierRangeStart = start;
  const overrides = getPassLevelsOverrides();

  const html = [];
  for (let tier = start; tier <= end; tier++) {
    const ov = overrides[String(tier)];
    const cfg = ov ? { ...getDefaultPassTierConfig(tier), ...ov, tier } : getDefaultPassTierConfig(tier);
    const emoji = PASS_REWARD_EMOJI[cfg.rewardType] || '🪙';
    const isCustom = !!ov;
    const taskCount = Math.max(1, parseInt(cfg.tasksRequired, 10) || 1);
    const taskTxt = cfg.taskTitle ? `${taskCount} Task • ${escapeHtml(cfg.taskTitle)}` : `${taskCount} Task${taskCount > 1 ? 's' : ''}`;
    html.push(`
      <button type="button" class="pass-tier-box${isCustom ? ' is-custom' : ''}" data-pass-tier="${tier}" onclick="openPassTierEditModal(${tier})">
        <div class="pass-tier-box-head">
          <span class="pass-tier-box-lvl">Level ${tier}</span>
          <span class="pass-tier-box-badge">${isCustom ? '✏️ Custom' : 'Edit'}</span>
        </div>
        <div class="pass-tier-box-reward">${emoji} ${Number(cfg.freeReward || 0).toLocaleString()} / ${Number(cfg.passReward || 0).toLocaleString()}</div>
        <div class="pass-tier-box-task">📋 ${taskTxt}</div>
      </button>
    `);
  }
  grid.innerHTML = html.join('');
}

function setPassTierRange(startVal, btnEl) {
  currentPassTierRangeStart = Math.max(1, Math.min(401, parseInt(startVal, 10) || 1));
  const tabs = document.getElementById('passTierRangeTabs');
  if (tabs) {
    tabs.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
  }
  if (btnEl) btnEl.classList.add('active');
  renderPassLevelsGrid(currentPassTierRangeStart);
}

function jumpAndEditPassTier() {
  const inp = document.getElementById('passTierJumpInput');
  const tier = Math.max(1, Math.min(500, parseInt(inp && inp.value, 10) || 1));
  const rangeStart = Math.floor((tier - 1) / 100) * 100 + 1;
  const tabBtn = document.querySelector(`#passTierRangeTabs .filter-pill[data-range="${rangeStart}"]`);
  setPassTierRange(rangeStart, tabBtn);
  openPassTierEditModal(tier);
}

function openPassTierEditModal(tier) {
  const t = Math.max(1, Math.min(500, parseInt(tier, 10) || 1));
  const overrides = getPassLevelsOverrides();
  const cfg = overrides[String(t)] ? { ...getDefaultPassTierConfig(t), ...overrides[String(t)], tier: t } : getDefaultPassTierConfig(t);

  document.getElementById('editPassTierNum').value = String(t);
  document.getElementById('editPassTierNumLabel').textContent = `Level ${t}`;
  document.getElementById('editPassTierRewardType').value = cfg.rewardType || 'coins';
  document.getElementById('editPassTierFreeReward').value = String(cfg.freeReward ?? 0);
  document.getElementById('editPassTierPassReward').value = String(cfg.passReward ?? 0);
  document.getElementById('editPassTierTasksRequired').value = String(Math.max(1, parseInt(cfg.tasksRequired, 10) || 1));
  document.getElementById('editPassTierTaskTitle').value = cfg.taskTitle || '';
  document.getElementById('editPassTierTaskLink').value = cfg.taskLink || '';
  document.getElementById('editPassTierVerifyCode').value = cfg.verifyCode || '';

  const overlay = document.getElementById('adminPassTierEditModalOverlay');
  if (overlay) {
    overlay.style.display = 'flex';
    overlay.classList.add('active');
  }
}

function closePassTierEditModal() {
  const overlay = document.getElementById('adminPassTierEditModalOverlay');
  if (overlay) {
    overlay.classList.remove('active');
    overlay.style.display = 'none';
  }
}

async function handleSavePassTierForm(e) {
  if (e && e.preventDefault) e.preventDefault();
  const tier = Math.max(1, Math.min(500, parseInt(document.getElementById('editPassTierNum')?.value, 10) || 1));
  const rewardType = document.getElementById('editPassTierRewardType')?.value || 'coins';
  const freeReward = Math.max(0, parseInt(document.getElementById('editPassTierFreeReward')?.value || '0', 10) || 0);
  const passReward = Math.max(0, parseInt(document.getElementById('editPassTierPassReward')?.value || '0', 10) || 0);
  const tasksRequired = Math.max(1, parseInt(document.getElementById('editPassTierTasksRequired')?.value || '1', 10) || 1);
  const taskTitle = (document.getElementById('editPassTierTaskTitle')?.value || '').trim();
  const taskLink = (document.getElementById('editPassTierTaskLink')?.value || '').trim();
  const verifyRaw = (document.getElementById('editPassTierVerifyCode')?.value || '').replace(/\s+/g, '');
  const verifyCode = /^[a-zA-Z0-9]{1,32}$/.test(verifyRaw) ? verifyRaw : '';

  const nextLevels = { ...getPassLevelsOverrides() };
  nextLevels[String(tier)] = {
    tier,
    rewardType,
    freeReward,
    passReward,
    tasksRequired,
    taskTitle,
    taskLink,
    verifyCode,
    updatedAt: Date.now()
  };

  persistAppSettingsLocally({ passLevels: nextLevels });
  renderPassLevelsGrid(currentPassTierRangeStart);
  closePassTierEditModal();

  let syncNote = '';
  if (window.TapEmpireUtils && typeof window.TapEmpireUtils.saveAppSettingsToCloud === 'function') {
    const res = await runCloudSaveWithTimeout(() => window.TapEmpireUtils.saveAppSettingsToCloud({ passLevels: nextLevels }), 2500);
    if (res.offline || res.timedOut) syncNote = ' (saved locally; cloud sync pending)';
  }
  showToast(`🎯 Pass Level ${tier} updated!${syncNote}`);
}

async function resetPassTierToDefault() {
  const tier = Math.max(1, Math.min(500, parseInt(document.getElementById('editPassTierNum')?.value, 10) || 1));
  const nextLevels = { ...getPassLevelsOverrides() };
  delete nextLevels[String(tier)];
  persistAppSettingsLocally({ passLevels: nextLevels });
  renderPassLevelsGrid(currentPassTierRangeStart);
  closePassTierEditModal();
  if (window.TapEmpireUtils && typeof window.TapEmpireUtils.saveAppSettingsToCloud === 'function') {
    await runCloudSaveWithTimeout(() => window.TapEmpireUtils.saveAppSettingsToCloud({ passLevels: nextLevels }), 2500);
  }
  showToast(`↩️ Pass Level ${tier} reset to default.`);
}

window.renderPassLevelsGrid = renderPassLevelsGrid;
window.setPassTierRange = setPassTierRange;
window.jumpAndEditPassTier = jumpAndEditPassTier;
window.openPassTierEditModal = openPassTierEditModal;
window.closePassTierEditModal = closePassTierEditModal;
window.handleSavePassTierForm = handleSavePassTierForm;
window.resetPassTierToDefault = resetPassTierToDefault;
