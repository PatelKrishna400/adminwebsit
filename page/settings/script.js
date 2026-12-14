function filterAdminEventSettings(sectionKey = 'all', btnEl) {
  document.querySelectorAll('#adminEventSettingsFilterTabs .filter-pill').forEach((b) => b.classList.remove('active'));
  if (btnEl) {
    btnEl.classList.add('active');
  } else {
    const match = document.querySelector(`#adminEventSettingsFilterTabs [data-sec-tab="${sectionKey}"]`);
    if (match) match.classList.add('active');
  }
  document.querySelectorAll('#adminEventAllSettingsWrap .admin-settings-sec').forEach((sec) => {
    const k = sec.getAttribute('data-sec') || '';
    sec.style.display = (sectionKey === 'all' || k === sectionKey) ? 'block' : 'none';
  });
}

function openAdminSettingsPage() {
  switchAdminSubView('settings');
  if (typeof loadAdminAppSettingsUI === 'function') loadAdminAppSettingsUI();
  filterAdminEventSettings('all');
}

function openAdminSettingsDetailPage(sectionKey = 'all') {
  if (sectionKey === 'wallet') {
    switchAdminSubView('wallet');
  } else {
    switchAdminSubView('settings');
    filterAdminEventSettings(sectionKey || 'all');
  }
  if (typeof loadAdminAppSettingsUI === 'function') loadAdminAppSettingsUI();
}

function backToAdminSettingsHub() {
  filterAdminEventSettings('all');
}

function closeAdminSettingsPage() {
  switchAdminSubView('tasks');
}

window.filterAdminEventSettings = filterAdminEventSettings;
window.openAdminSettingsPage = openAdminSettingsPage;
window.openAdminSettingsDetailPage = openAdminSettingsDetailPage;
window.backToAdminSettingsHub = backToAdminSettingsHub;
window.closeAdminSettingsPage = closeAdminSettingsPage;


function renderAdminVipPlansEditor() {
  const container = document.getElementById('adminVipPlansList');
  if (!container) return;

  if (!_adminVipPlansDraft) {
    const s = (window.TapEmpireUtils && window.TapEmpireUtils.getAppSettings()) || {};
    const plans = Array.isArray(s.vipPlans) && s.vipPlans.length > 0 ? s.vipPlans : [
      { id: 'vip_500', title: 'VIP Silver Pass', costStars: 500, dailyTasksLimit: 5, durationDays: 7, enabled: true, restrictions: '500 Stars for 5 Star Tasks/day (7 Days).' },
      { id: 'vip_1000', title: 'VIP Gold Pass', costStars: 1000, dailyTasksLimit: 10, durationDays: 30, enabled: true, restrictions: '1,000 Stars for 10 Star Tasks/day (30 Days).' },
      { id: 'vip_5000', title: 'VIP Diamond Pass', costStars: 5000, dailyTasksLimit: 30, durationDays: 90, enabled: true, restrictions: '5,000 Stars for 30 Star Tasks/day (90 Days).' }
    ];
    _adminVipPlansDraft = plans.map(p => ({ ...p }));
  }

  container.innerHTML = _adminVipPlansDraft.map((p, idx) => `
    <div style="background:rgba(2,6,23,0.72);border:1px solid rgba(168,85,247,0.35);border-radius:10px;padding:0.55rem;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;gap:6px;">
        <span style="font-size:0.74rem;font-weight:900;color:#fde047;">Plan ${idx + 1}: ${escapeHtml(p.title || 'VIP Pass')}</span>
        <label style="font-size:0.68rem;color:#cbd5e1;display:flex;align-items:center;gap:4px;">
          <input type="checkbox" ${p.enabled !== false ? 'checked' : ''} onchange="updateVipPlanField(${idx}, 'enabled', this.checked)"> Active
        </label>
      </div>
      <div style="display:grid;grid-template-columns:1.2fr 0.9fr 0.8fr 0.8fr;gap:5px;margin-bottom:4px;">
        <div><label style="font-size:0.62rem;color:#94a3b8;">Plan Title</label><input type="text" class="admin-form-input" value="${escapeHtml(p.title || '')}" onchange="updateVipPlanField(${idx}, 'title', this.value)" style="font-size:0.72rem;padding:4px 6px;"></div>
        <div><label style="font-size:0.62rem;color:#94a3b8;">Stars ⭐</label><input type="number" min="1" data-vip-plan-cost="${escapeHtml(p.id)}" class="admin-form-input" value="${Number(p.costStars || 500)}" onchange="updateVipPlanField(${idx}, 'costStars', Number(this.value))" style="font-size:0.72rem;padding:4px 6px;color:#fbbf24;"></div>
        <div><label style="font-size:0.62rem;color:#94a3b8;">Tasks/Day</label><input type="number" min="1" class="admin-form-input" value="${Number(p.dailyTasksLimit || 5)}" onchange="updateVipPlanField(${idx}, 'dailyTasksLimit', Number(this.value))" style="font-size:0.72rem;padding:4px 6px;"></div>
        <div><label style="font-size:0.62rem;color:#94a3b8;">Days</label><input type="number" min="1" class="admin-form-input" value="${Number(p.durationDays || 7)}" onchange="updateVipPlanField(${idx}, 'durationDays', Number(this.value))" style="font-size:0.72rem;padding:4px 6px;"></div>
      </div>
      <input type="text" class="admin-form-input" value="${escapeHtml(p.restrictions || '')}" placeholder="Restrictions / Details note" onchange="updateVipPlanField(${idx}, 'restrictions', this.value)" style="font-size:0.7rem;padding:4px 6px;">
    </div>
  `).join('');
}

function updateVipPlanField(idx, field, val) {
  if (!_adminVipPlansDraft || !_adminVipPlansDraft[idx]) return;
  _adminVipPlansDraft[idx][field] = val;
}
window.renderAdminVipPlansEditor = renderAdminVipPlansEditor;
window.updateVipPlanField = updateVipPlanField;


function loadAdminAppSettingsUI() {
  const s = (window.TapEmpireUtils && typeof window.TapEmpireUtils.getAppSettings === 'function')
    ? window.TapEmpireUtils.getAppSettings()
    : null;
  if (!s) return;

  const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = String(val); };
  const setChk = (id, val) => { const el = document.getElementById(id); if (el) el.checked = !!val; };

  const catLimits = (s.categoryLimits && typeof s.categoryLimits === 'object') ? s.categoryLimits : {};
  setVal('cfgLimitCommon', catLimits.common ?? 10);
  setVal('cfgLimitCoin', catLimits.simple ?? 10);
  setVal('cfgLimitStar', catLimits.star ?? 10);
  setVal('cfgLimitPro', catLimits.pro ?? 3);
  setVal('cfgLimitUltra', catLimits.ultra ?? 5);
  setVal('cfgLimitQuiz', catLimits.quiz ?? 30);
  setVal('cfgLimitDiamond', catLimits.diamond ?? 10);
  setVal('cfgLimitStory', catLimits.story ?? 10);
  setVal('cfgLimitVideo', catLimits.video ?? 10);
  setVal('cfgLimitUltraPro', catLimits.ultra_pro ?? 5);

  setVal('cfgStarDiamondCost', (s.starUnlock && s.starUnlock.diamondCostPerTask) ?? 1);
  setVal('cfgShopFreeCoins', (s.shopConfig && s.shopConfig.freeCoinsAdReward) ?? 10);
  setVal('cfgShopFreeTickets', (s.shopConfig && s.shopConfig.freeTicketsAdReward) ?? 1);

  const svRule = s.storyVideoSilverRule || {};
  setVal('cfgStoryCountReq', svRule.storyCountRequired ?? svRule.storyRequired ?? 3);
  setVal('cfgVideoCountReq', svRule.videoCountRequired ?? svRule.videoRequired ?? 3);
  setVal('cfgSilverReward', svRule.silverCoinsReward ?? svRule.silverReward ?? 5);
  setVal('cfgUltraProSilverCost', svRule.ultraProDefaultSilverCost ?? svRule.ultraProSilverCost ?? 5);

  const qExch = s.quizDiamondExchange || {};
  setVal('cfgQuizDiaCost', qExch.diamondsCost ?? qExch.diamondCost ?? 1);
  setVal('cfgQuizBronzeGain', qExch.bronzeCoinsGain ?? qExch.bronzeGain ?? 1);
  setChk('cfgQuizDiaEnabled', qExch.enabled !== false);
  const activeSeasonVal = Math.max(
    1,
    parseInt(
      (s.seasonPass && s.seasonPass.seasonNumber) ||
      localStorage.getItem('task_pass_active_season_id') ||
      '1',
      10
    ) || 1
  );
  setVal('cfgPassSeasonNumber', activeSeasonVal);
  setVal('adminPassSeasonNumberInput', activeSeasonVal);

  _adminVipPlansDraft = null;
  renderAdminVipPlansEditor();

  const prog = (s.dailyProgression && typeof s.dailyProgression === 'object') ? s.dailyProgression : {};
  setVal('cfgProgFreeDay', prog.freeTasksPerDay ?? 10);
  setVal('cfgProgInc', prog.dailyIncrement ?? 10);
  setVal('cfgProgAdExtra', prog.adExtraTaskCount ?? 20);
  setChk('cfgProgAllowAd', prog.allowAdExtraTasks !== false);

  const proGrp = (s.proGroup && typeof s.proGroup === 'object') ? s.proGroup : {};
  setVal('cfgProGroupCost', proGrp.costAmount ?? 5000);
  setVal('cfgProGroupCurrency', proGrp.costCurrency || 'coins');
  setVal('cfgProTimerMin', proGrp.timerMinutes ?? 1440);

  const wdRules = (s.walletWithdrawalRules && typeof s.walletWithdrawalRules === 'object') ? s.walletWithdrawalRules : {};
  setVal('cfgWalletMinStars', wdRules.minWithdrawStars ?? s.minWithdrawStars ?? 100);
  setVal('cfgWalletDailyLimit', wdRules.dailyWithdrawLimit ?? s.dailyWithdrawLimit ?? 3);
  setVal('cfgWalletProcessingNote', wdRules.withdrawProcessingNote || s.withdrawProcessingNote || 'Processing (Up to 10 Days)');
  setChk('cfgWalletWithdrawEnabled', (wdRules.withdrawalsEnabled !== undefined ? wdRules.withdrawalsEnabled : s.withdrawalsEnabled) !== false);
  setVal('cfgTelegramBotLink', s.telegramBotLink || '');
  if (typeof populatePassMegaEventsInputs === "function") populatePassMegaEventsInputs(s);
}

async function handleSaveAdminAppSettings(e) {
  if (e && e.preventDefault) e.preventDefault();
  const btn = document.getElementById('btnSaveAdminAppSettings');
  const msgEl = document.getElementById('adminAppSettingsMsg');
  const getNum = (id, def) => {
    const v = parseInt(document.getElementById(id)?.value || '', 10);
    return isNaN(v) ? def : v;
  };

  const otoEndRaw = document.getElementById('cfgOtoEndDateTime')?.value || '';
  const otoEndMs = otoEndRaw ? new Date(otoEndRaw).getTime() : 0;

  const seasonNumberCfg = Math.max(1, getNum('cfgPassSeasonNumber', 1));
  const curPassEvt = (window.TapEmpireUtils && typeof window.TapEmpireUtils.getPassEventState === 'function')
    ? window.TapEmpireUtils.getPassEventState()
    : null;
  const passStartTs = (curPassEvt && curPassEvt.startTime) || (parseInt(localStorage.getItem('season_pass_start_timestamp') || '0', 10) || 0);
  const passEndTs = (curPassEvt && curPassEvt.endTime) || (typeof getStoredSeasonPassEndTime === "function" ? getStoredSeasonPassEndTime() : (Date.now() + 21 * 86400000));
  const passCycleMs = (curPassEvt && curPassEvt.cycleDurationMs) || (21 * 86400000);

  const existingCfg = (window.TapEmpireUtils && typeof window.TapEmpireUtils.getAppSettings === 'function')
    ? (window.TapEmpireUtils.getAppSettings() || {})
    : {};
  const existingWdRules = (existingCfg.walletWithdrawalRules && typeof existingCfg.walletWithdrawalRules === 'object') ? existingCfg.walletWithdrawalRules : {};
  const hasWalletMinEl = !!document.getElementById('cfgWalletMinStars');
  const hasWalletDailyEl = !!document.getElementById('cfgWalletDailyLimit');
  const hasWalletNoteEl = !!document.getElementById('cfgWalletProcessingNote');
  const hasWalletChkEl = !!document.getElementById('cfgWalletWithdrawEnabled');
  const walletMinStars = hasWalletMinEl ? Math.max(0, getNum('cfgWalletMinStars', 100)) : (existingWdRules.minWithdrawStars ?? existingCfg.minWithdrawStars ?? 100);
  const walletDailyLimit = hasWalletDailyEl ? Math.max(1, getNum('cfgWalletDailyLimit', 3)) : (existingWdRules.dailyWithdrawLimit ?? existingCfg.dailyWithdrawLimit ?? 3);
  const walletProcessingNote = hasWalletNoteEl ? ((document.getElementById('cfgWalletProcessingNote')?.value || '').trim() || 'Processing (Up to 10 Days)') : (existingWdRules.withdrawProcessingNote || existingCfg.withdrawProcessingNote || 'Processing (Up to 10 Days)');
  const withdrawalsEnabled = hasWalletChkEl ? (document.getElementById('cfgWalletWithdrawEnabled')?.checked !== false) : ((existingWdRules.withdrawalsEnabled !== undefined ? existingWdRules.withdrawalsEnabled : existingCfg.withdrawalsEnabled) !== false);

  const payload = {
    categoryLimits: {
      common: Math.max(1, getNum('cfgLimitCommon', 10)),
      simple: Math.max(1, getNum('cfgLimitCoin', 10)),
      star: Math.max(1, getNum('cfgLimitStar', 10)),
      pro: Math.max(1, getNum('cfgLimitPro', 3)),
      ultra: Math.max(1, getNum('cfgLimitUltra', 5)),
      quiz: Math.max(1, getNum('cfgLimitQuiz', 30)),
      diamond: Math.max(1, getNum('cfgLimitDiamond', 10)),
      story: Math.max(1, getNum('cfgLimitStory', 10)),
      video: Math.max(1, getNum('cfgLimitVideo', 10)),
      ultra_pro: Math.max(1, getNum('cfgLimitUltraPro', 5))
    },
    starUnlock: {
      diamondCostPerTask: Math.max(0, getNum('cfgStarDiamondCost', 1))
    },
    shopConfig: {
      freeCoinsAdReward: Math.max(1, getNum('cfgShopFreeCoins', 10)),
      freeTicketsAdReward: Math.max(1, getNum('cfgShopFreeTickets', 1))
    },
    storyVideoSilverRule: {
      storyCountRequired: Math.max(1, getNum('cfgStoryCountReq', 3)),
      videoCountRequired: Math.max(1, getNum('cfgVideoCountReq', 3)),
      silverCoinsReward: Math.max(1, getNum('cfgSilverReward', 5)),
      ultraProDefaultSilverCost: Math.max(0, getNum('cfgUltraProSilverCost', 5))
    },
    quizDiamondExchange: {
      diamondsCost: Math.max(1, getNum('cfgQuizDiaCost', 1)),
      bronzeCoinsGain: Math.max(1, getNum('cfgQuizBronzeGain', 1)),
      enabled: document.getElementById('cfgQuizDiaEnabled')?.checked !== false
    },
    seasonPass: {
      seasonNumber: seasonNumberCfg,
      startTime: passStartTs,
      endTime: passEndTs,
      cycleDurationMs: passCycleMs,
      forceSeasonSync: true
    },
    dailyProgression: {
      freeTasksPerDay: Math.max(1, getNum('cfgProgFreeDay', 10)),
      dailyIncrement: Math.max(0, getNum('cfgProgInc', 10)),
      adExtraTaskCount: Math.max(0, getNum('cfgProgAdExtra', 20)),
      allowAdExtraTasks: document.getElementById('cfgProgAllowAd')?.checked !== false,
      customAdExtra: true
    },
    proGroup: {
      costAmount: Math.max(0, getNum('cfgProGroupCost', 5000)),
      costCurrency: document.getElementById('cfgProGroupCurrency')?.value || 'coins',
      timerMinutes: Math.max(1, getNum('cfgProTimerMin', 1440)),
      dailyLimit: Math.max(1, getNum('cfgLimitPro', 3)),
      active: true
    },
    minWithdrawStars: walletMinStars,
    dailyWithdrawLimit: walletDailyLimit,
    withdrawProcessingNote: walletProcessingNote,
    withdrawalsEnabled,
    walletWithdrawalRules: {
      minWithdrawStars: walletMinStars,
      dailyWithdrawLimit: walletDailyLimit,
      withdrawProcessingNote: walletProcessingNote,
      withdrawalsEnabled
    },
    quizBank: Array.isArray(existingCfg.quizBank) ? existingCfg.quizBank : [],
    passLevels: (existingCfg.passLevels && typeof existingCfg.passLevels === 'object') ? existingCfg.passLevels : {},
    telegramBotLink: document.getElementById('cfgTelegramBotLink') ? (document.getElementById('cfgTelegramBotLink').value || '').trim() : (existingCfg.telegramBotLink || ''),
    walletOffers: {
      oneTimeOffer: { enabled: false },
      ultraMilestones: []
    },
    passMegaEvents: (typeof collectPassMegaEventsFromAdminInputs === "function" && document.getElementById("cfgMegaPrizeTitle")) ? collectPassMegaEventsFromAdminInputs() : existingCfg.passMegaEvents
  };

  if (btn) btn.disabled = true;
  try {
    localStorage.setItem('task_pass_active_season_id', String(seasonNumberCfg));
    const passInputEl = document.getElementById('adminPassSeasonNumberInput');
    if (passInputEl) passInputEl.value = String(seasonNumberCfg);
    const titleEl = document.getElementById('passDetailSeasonTitle');
    if (titleEl) titleEl.textContent = `Season ${seasonNumberCfg}: Light the Fuse`;
    persistAppSettingsLocally(payload);
    let settingsSaveRes = { ok: false, offline: true };
    if (window.TapEmpireUtils && typeof window.TapEmpireUtils.saveAppSettingsToCloud === 'function') {
      settingsSaveRes = await runCloudSaveWithTimeout(() => window.TapEmpireUtils.saveAppSettingsToCloud(payload), 2500);
    }
    if (window.TapEmpireUtils && typeof window.TapEmpireUtils.savePassEventToCloud === 'function') {
      await runCloudSaveWithTimeout(() => window.TapEmpireUtils.savePassEventToCloud({
        seasonNumber: seasonNumberCfg,
        startTime: passStartTs,
        endTime: passEndTs,
        cycleDurationMs: passCycleMs,
        lastRestartReason: 'admin_season_edit',
        forceSeasonSync: true
      }, { isTimerRollover: false }), 2500);
    }
    if (settingsSaveRes.error && !settingsSaveRes.offline && !settingsSaveRes.timedOut) {
      throw settingsSaveRes.error;
    }
    const syncNote = (settingsSaveRes.offline || settingsSaveRes.timedOut) ? ' (saved locally; cloud sync pending)' : '';
    if (msgEl) {
      msgEl.style.display = 'block';
      msgEl.style.color = '#34d399';
      msgEl.textContent = `✓ Limits, Star Unlock Rule & Pro settings saved!${syncNote}`;
    }
    showToast(`✓ All App Settings saved!${syncNote}`);
  } catch (err) {
    if (msgEl) {
      msgEl.style.display = 'block';
      msgEl.style.color = '#f87171';
      msgEl.textContent = '❌ Failed to save settings.';
    }
  } finally {
    if (btn) btn.disabled = false;
  }
}


function renderAdminEventLevelsEditor() {
  const container = document.getElementById('adminEventLevelsList');
  if (!container) return;

  if (!_adminEventLevelsDraft) {
    const s = (window.TapEmpireUtils && window.TapEmpireUtils.getAppSettings()) || { eventLevels: [] };
    _adminEventLevelsDraft = Array.isArray(s.eventLevels) ? s.eventLevels.map(l => ({ ...l })) : [];
  }

  if (_adminEventLevelsDraft.length === 0) {
    container.innerHTML = `<div style="text-align:center;padding:1rem;color:#94a3b8;font-size:0.78rem;">No event levels configured. Click "＋ Add Level" to create one.</div>`;
    return;
  }

  container.innerHTML = _adminEventLevelsDraft.map((lvl, idx) => `
    <div style="background:rgba(2,6,23,0.75);border:1px solid rgba(56,189,248,0.28);border-radius:10px;padding:0.65rem;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:6px;">
        <span style="font-weight:900;font-size:0.8rem;color:#38bdf8;">Level ${idx + 1}</span>
        <div style="display:flex;align-items:center;gap:8px;">
          <label style="font-size:0.7rem;color:#cbd5e1;display:flex;align-items:center;gap:4px;">
            <input type="checkbox" ${lvl.active !== false ? 'checked' : ''} onchange="updateEventLevelField(${idx}, 'active', this.checked)"> Active
          </label>
          <button type="button" onclick="deleteAdminEventLevel(${idx})" style="padding:2px 7px;border-radius:6px;border:1px solid rgba(239,68,68,0.45);background:rgba(239,68,68,0.15);color:#f87171;font-size:0.68rem;font-weight:800;cursor:pointer;">Delete</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1.2fr 0.9fr 0.9fr;gap:6px;margin-bottom:6px;">
        <div><label style="font-size:0.64rem;color:#94a3b8;">Name</label><input type="text" class="admin-form-input" value="${escapeHtml(lvl.title || ('Level ' + (idx + 1)))}" onchange="updateEventLevelField(${idx}, 'title', this.value)" style="font-size:0.75rem;padding:4px 6px;"></div>
        <div><label style="font-size:0.64rem;color:#94a3b8;">Req Tasks</label><input type="number" min="0" class="admin-form-input" value="${Number(lvl.requirementTasks || 0)}" onchange="updateEventLevelField(${idx}, 'requirementTasks', Number(this.value))" style="font-size:0.75rem;padding:4px 6px;"></div>
        <div><label style="font-size:0.64rem;color:#94a3b8;">Cost Curr</label>
          <select class="admin-form-input" onchange="updateEventLevelField(${idx}, 'unlockCurrency', this.value)" style="font-size:0.72rem;padding:4px;">
            <option value="coins" ${(lvl.unlockCurrency || 'coins') === 'coins' ? 'selected' : ''}>🪙 Coins</option>
            <option value="tickets" ${lvl.unlockCurrency === 'tickets' ? 'selected' : ''}>🎟️ Tickets</option>
            <option value="stars" ${lvl.unlockCurrency === 'stars' ? 'selected' : ''}>⭐ Stars</option>
            <option value="diamonds" ${lvl.unlockCurrency === 'diamonds' ? 'selected' : ''}>💎 Diamonds</option>
          </select>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;">
        <div><label style="font-size:0.64rem;color:#94a3b8;">Unlock Cost</label><input type="number" min="0" class="admin-form-input" value="${Number(lvl.unlockCost || 0)}" onchange="updateEventLevelField(${idx}, 'unlockCost', Number(this.value))" style="font-size:0.75rem;padding:4px 6px;"></div>
        <div><label style="font-size:0.64rem;color:#94a3b8;">Reward 🪙</label><input type="number" min="0" class="admin-form-input" value="${Number(lvl.rewardCoins || 0)}" onchange="updateEventLevelField(${idx}, 'rewardCoins', Number(this.value))" style="font-size:0.75rem;padding:4px 6px;color:#fbbf24;"></div>
        <div><label style="font-size:0.64rem;color:#94a3b8;">Reward ⭐</label><input type="number" min="0" class="admin-form-input" value="${Number(lvl.rewardStars || 0)}" onchange="updateEventLevelField(${idx}, 'rewardStars', Number(this.value))" style="font-size:0.75rem;padding:4px 6px;color:#fde047;"></div>
      </div>
    </div>
  `).join('');
}

function updateEventLevelField(idx, field, val) {
  if (!_adminEventLevelsDraft || !_adminEventLevelsDraft[idx]) return;
  _adminEventLevelsDraft[idx][field] = val;
}

function addAdminEventLevel() {
  if (!_adminEventLevelsDraft) _adminEventLevelsDraft = [];
  const nextNum = _adminEventLevelsDraft.length + 1;
  _adminEventLevelsDraft.push({
    level: nextNum,
    title: `Level ${nextNum}`,
    requirementTasks: nextNum * 10,
    rewardCoins: nextNum * 100,
    rewardStars: nextNum * 20,
    unlockCost: 0,
    unlockCurrency: 'coins',
    active: true
  });
  renderAdminEventLevelsEditor();
}

function deleteAdminEventLevel(idx) {
  if (!_adminEventLevelsDraft) return;
  _adminEventLevelsDraft.splice(idx, 1);
  _adminEventLevelsDraft.forEach((l, i) => { l.level = i + 1; });
  renderAdminEventLevelsEditor();
}

async function saveAdminEventLevels() {
  showToast('🔒 Pass track levels are fixed and cannot be modified.');
}

window.addEventLevel = () => {};

window.loadAdminAppSettingsUI = loadAdminAppSettingsUI;
window.handleSaveAdminAppSettings = handleSaveAdminAppSettings;
window.renderAdminEventLevelsEditor = renderAdminEventLevelsEditor;
window.updateEventLevelField = updateEventLevelField;
window.addAdminEventLevel = addAdminEventLevel;
window.deleteAdminEventLevel = deleteAdminEventLevel;
window.saveAdminEventLevels = saveAdminEventLevels;



window.loadAdminAppSettingsUI = loadAdminAppSettingsUI;
window.handleSaveAdminAppSettings = handleSaveAdminAppSettings;

document.addEventListener('DOMContentLoaded', () => {
  loadAdminAppSettingsUI();
  renderAdminEventLevelsEditor();
});
window.addEventListener('settings:changed', () => {
  _adminEventLevelsDraft = null;
  loadAdminAppSettingsUI();
  renderAdminEventLevelsEditor();
});
