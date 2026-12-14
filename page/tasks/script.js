const ADMIN_CATEGORY_META = {
  common: { icon: '📋', shortName: 'Common', name: 'Common Tasks', editorTitle: 'Common Task Editor', color: '#38bdf8', border: 'rgba(125, 211, 252, 0.72)', bgImg: 'bg-common.png', scrim: 'linear-gradient(95deg, rgba(6, 22, 52, 0.92) 0%, rgba(8, 38, 82, 0.74) 55%, rgba(14, 116, 144, 0.25) 100%)' },
  simple: { icon: '🪙', shortName: 'Coin', name: 'Coin Tasks', editorTitle: 'Coin Task Editor', color: '#60a5fa', border: 'rgba(96, 165, 250, 0.65)', bgImg: 'bg-coin.png', scrim: 'linear-gradient(95deg, rgba(8, 16, 48, 0.92) 0%, rgba(15, 28, 80, 0.74) 55%, rgba(29, 78, 216, 0.25) 100%)' },
  premium: { icon: '⭐', shortName: 'Star', name: 'Star Tasks', editorTitle: 'Star Task Editor', color: '#c084fc', border: 'rgba(192, 132, 252, 0.72)', bgImg: 'bg-star.png', scrim: 'linear-gradient(95deg, rgba(20, 10, 44, 0.92) 0%, rgba(44, 18, 82, 0.74) 55%, rgba(126, 34, 206, 0.25) 100%)' },
  pro: { icon: '💎', shortName: 'Pro', name: 'Pro Tasks', editorTitle: 'Pro Task Editor', color: '#cbd5e1', border: 'rgba(226, 232, 240, 0.65)', bgImg: 'bg-pro.png', scrim: 'linear-gradient(95deg, rgba(15, 23, 42, 0.92) 0%, rgba(30, 41, 59, 0.74) 55%, rgba(100, 116, 139, 0.25) 100%)' },
  ultra: { icon: '⚡', shortName: 'Ultra', name: 'Ultra Tasks', editorTitle: 'Ultra Task Editor', color: '#facc15', border: 'rgba(250, 204, 21, 0.72)', bgImg: 'bg-ultra.png', scrim: 'linear-gradient(95deg, rgba(41, 18, 4, 0.92) 0%, rgba(66, 32, 6, 0.74) 55%, rgba(202, 138, 4, 0.25) 100%)' },
  quiz: { icon: '🧠', shortName: 'Quiz', name: 'Quiz Tasks', editorTitle: 'Quiz Task Editor', color: '#34d399', border: 'rgba(52, 211, 153, 0.68)', bgImg: 'bg-quiz.png', scrim: 'linear-gradient(95deg, rgba(4, 34, 28, 0.92) 0%, rgba(6, 78, 59, 0.74) 55%, rgba(16, 185, 129, 0.25) 100%)' },
  diamond: { icon: '💎', shortName: 'Diamond', name: 'Diamond Tasks', editorTitle: 'Diamond Task Editor', color: '#22d3ee', border: 'rgba(103, 232, 249, 0.72)', bgImg: 'bg-diamond.png', scrim: 'linear-gradient(95deg, rgba(6, 24, 48, 0.92) 0%, rgba(8, 51, 68, 0.74) 55%, rgba(34, 211, 238, 0.25) 100%)' },
  story: { icon: '🎧', shortName: 'Story', name: 'Story Tasks (Audio)', editorTitle: 'Story Task Editor', color: '#818cf8', border: 'rgba(129, 140, 248, 0.72)', bgImg: 'bg-story.png', scrim: 'linear-gradient(95deg, rgba(24, 16, 56, 0.92) 0%, rgba(49, 46, 129, 0.74) 55%, rgba(99, 102, 241, 0.25) 100%)' },
  video: { icon: '🎬', shortName: 'Video', name: 'Video Tasks', editorTitle: 'Video Task Editor', color: '#fb7185', border: 'rgba(251, 113, 133, 0.72)', bgImg: 'bg-video.png', scrim: 'linear-gradient(95deg, rgba(50, 12, 28, 0.92) 0%, rgba(136, 19, 55, 0.74) 55%, rgba(244, 63, 94, 0.25) 100%)' }
};

function renderAdminCategorySwitchTabs(containerId, activeCat, clickFnName) {
  const host = document.getElementById(containerId);
  if (!host) return;
  host.innerHTML = '';
  host.style.display = 'none';
}

function setAdminTaskSubPageMode(mode, themeCat) {
  const mainHeader = document.getElementById('adminDashHeader');
  const topHeaderBar = document.getElementById('adminTopHeaderBar');
  const globalToolbar = document.getElementById('adminGlobalToolbar');
  const summaryCard = document.getElementById('adminHubSummaryCard');
  const adminMenu = document.getElementById('adminMenuBar');
  const belowMenu = document.getElementById('belowMenuBar');
  const hub = document.getElementById('adminTaskCategoryHub');
  const pageView = document.getElementById('adminTaskCategoryPageView');
  const editorView = document.getElementById('adminAllTasksEditorPageView');

  const showEl = (el, disp) => {
    if (!el) return;
    el.classList.remove('admin-subview-hidden');
    if (el.id === 'adminTaskCategoryHub') {
      el.style.removeProperty('display');
    } else {
      el.style.setProperty('display', disp, 'important');
    }
  };
  const hideEl = (el) => {
    if (!el) return;
    el.classList.add('admin-subview-hidden');
    el.style.setProperty('display', 'none', 'important');
  };
  const applyTheme = (el) => {
    if (!el || !themeCat) return;
    ['theme-common', 'theme-simple', 'theme-premium', 'theme-pro', 'theme-ultra', 'theme-quiz', 'theme-diamond', 'theme-story', 'theme-video', 'theme-ultra_pro', 'theme-ultrapro'].forEach(c => el.classList.remove(c));
    el.classList.add(themeCat === 'ultra_pro' ? 'theme-ultrapro' : `theme-${themeCat}`);
  };

  if (mainHeader) mainHeader.style.display = 'none';
  if (globalToolbar) globalToolbar.style.display = 'none';

  if (mode === 'hub') {
    if (topHeaderBar) topHeaderBar.style.display = 'flex';
    if (summaryCard) summaryCard.style.display = 'flex';
    if (adminMenu) adminMenu.style.display = 'flex';
    hideEl(pageView);
    hideEl(editorView);
    showEl(hub, 'flex');
    return;
  }

  if (topHeaderBar) topHeaderBar.style.display = 'none';
  if (summaryCard) summaryCard.style.display = 'none';
  if (adminMenu) adminMenu.style.display = 'flex';
  if (belowMenu) belowMenu.style.display = 'none';
  hideEl(hub);

  if (mode === 'category') {
    hideEl(editorView);
    applyTheme(pageView);
    applyTheme(document.getElementById('adminCategoryTaskModalOverlay'));
    showEl(pageView, 'block');
  } else if (mode === 'editor') {
    hideEl(pageView);
    applyTheme(editorView);
    applyTheme(document.getElementById('adminCategoryTaskModalOverlay'));
    showEl(editorView, 'block');
  }

  try { if (typeof window.scrollTo === 'function') window.scrollTo(0, 0); } catch (e) {}
}

/**
 * Open Dedicated Category Full Page View
 * Hides Hub cleanly (never below Quiz card) and shows full-page category manager
 * @param {'common'|'simple'|'premium'|'pro'|'ultra'|'coin'|'star'|'quiz'} cat
 */
function openAdminTaskCategoryPage(cat) {
  cat = normalizeAdminTaskCategory(cat);

  currentAdminCategoryTab = cat;
  currentAdminTaskCategoryFilter = cat;
  currentAdminLevelFilter = 'all';

  setAdminTaskSubPageMode('category', cat);

  const meta = ADMIN_CATEGORY_META[cat] || ADMIN_CATEGORY_META.common;
  const iconEl = document.getElementById('adminCatPageHeaderIcon');
  const titleEl = document.getElementById('adminCatPageHeaderTitle');
  if (iconEl) iconEl.textContent = meta.icon;
  if (titleEl) {
    titleEl.textContent = meta.name;
    titleEl.style.color = meta.color;
  }
  const topBar = document.getElementById('adminCatPageTopBar');
  const catMetaFull = ADMIN_CATEGORY_META[cat] || ADMIN_CATEGORY_META.common;
  if (topBar) {
    topBar.style.borderColor = meta.border;
    if (catMetaFull && catMetaFull.bgImg) {
      topBar.style.backgroundImage = `${catMetaFull.scrim}, url('../../assets/hub/${catMetaFull.bgImg}')`;
      topBar.style.backgroundSize = 'cover';
      topBar.style.backgroundPosition = 'center';
    }
  }

  renderAdminCategorySwitchTabs('adminPageCategoryTabs', cat, 'openAdminTaskCategoryPage');

  // Down arrow level dropdown removed from all task edit page headings
  const lvlBtn = document.getElementById('btnToggleLevelBreakdown');
  if (lvlBtn) {
    lvlBtn.style.display = 'none';
  }

  toggleLevelBreakdown(false);
  closeCategoryTaskPopup();
  syncInlineCategoryFormUI(cat);
  renderAdminTasksList();
}
window.openAdminTaskCategoryPage = openAdminTaskCategoryPage;

function getInlineCatConfig(cat) {
  const c = normalizeAdminTaskCategory(cat || currentAdminCategoryTab || 'common');
  const map = {
    common: { title: 'Add Common Task', rewLabel: 'Reward Ticket (🎟️)', showReward: true, defRew: 50, showCost: false, costLabel: '', defCost: 0, costCurr: 'tickets' },
    simple: { title: 'Add Coin Task', rewLabel: 'Reward Coin (🪙)', showReward: true, defRew: 150, showCost: true, costLabel: 'Unlock Cost (🎟️ Tickets)', defCost: 100, costCurr: 'tickets' },
    premium: { title: 'Add Star Task', rewLabel: 'Reward Star (⭐)', showReward: true, defRew: 20, showCost: true, costLabel: 'Unlock Cost (💎 Diamonds)', defCost: 1, costCurr: 'diamonds' },
    pro: { title: 'Add Pro Task', rewLabel: 'Reward Star Win (⭐)', showReward: true, defRew: 1000, showCost: true, costLabel: 'Unlock Cost (🪙 Coins)', defCost: 5000, costCurr: 'coins' },
    ultra: { title: 'Add Ultra Task', rewLabel: 'Reward Star (⭐)', showReward: true, defRew: 2000, showCost: true, costLabel: 'Unlock Cost (⭐ Stars)', defCost: 1000, costCurr: 'stars' },
    quiz: { title: 'Add Quiz Questions (JSON)', rewLabel: '', showReward: false, defRew: 0, showCost: false, costLabel: '', defCost: 0, costCurr: 'bronze_coins' },
    diamond: { title: 'Add Diamond Task', rewLabel: 'Reward Diamond (💎)', showReward: true, defRew: 1, showCost: true, costLabel: 'Unlock Cost (🪙 Coins)', defCost: 0, costCurr: 'coins' },
    story: { title: 'Add Story (Audio) Task', rewLabel: 'Reward Silver Coin (🥈)', showReward: true, defRew: 1, showCost: true, costLabel: 'Unlock Cost (🪙 Coins)', defCost: 0, costCurr: 'coins' },
    video: { title: 'Add Video Task', rewLabel: 'Reward Silver Coin (🥈)', showReward: true, defRew: 1, showCost: true, costLabel: 'Unlock Cost (🪙 Coins)', defCost: 0, costCurr: 'coins' }
  };
  return map[c] || map.common;
}

function syncInlineCategoryFormUI(cat) {
  const c = normalizeAdminTaskCategory(cat || currentAdminCategoryTab || 'common');
  const cfg = getInlineCatConfig(c);
  const heading = document.getElementById('inlineCreateFormHeading');
  const rewWrap = document.getElementById('inlineTaskRewardWrap');
  const rewLabel = document.getElementById('inlineTaskRewardLabel');
  const rewInput = document.getElementById('inlineTaskReward');
  const costWrap = document.getElementById('inlineTaskCostWrap');
  const costLabel = document.getElementById('inlineTaskCostLabel');
  const costInput = document.getElementById('inlineTaskCost');
  const quizSec = document.getElementById('inlineQuizJsonSection');
  const popCode = document.getElementById('inlineTaskPopupCode');
  const verCode = document.getElementById('inlineTaskVerifyCode');
  const titleEl = document.getElementById('inlineTaskTitle');
  const urlEl = document.getElementById('inlineTaskUrl');

  const toolbarActions = document.getElementById('inlineCategoryToolbarActions');
  const titleUrlRow = document.getElementById('inlineTaskTitleUrlRow');
  const popCodeWrap = document.getElementById('inlineTaskPopupCodeWrap');
  const verCodeWrap = document.getElementById('inlineTaskVerifyCodeWrap');
  const saveBtnEl = document.getElementById('btnSaveInlineCategoryTask');
  const isQuiz = c === 'quiz';
  if (toolbarActions) toolbarActions.style.display = isQuiz ? 'none' : 'flex';
  if (titleUrlRow) titleUrlRow.style.display = isQuiz ? 'none' : 'grid';
  if (popCodeWrap) popCodeWrap.style.display = isQuiz ? 'none' : 'block';
  if (verCodeWrap) verCodeWrap.style.display = isQuiz ? 'none' : 'block';
  if (saveBtnEl) saveBtnEl.textContent = isQuiz ? '💾 Save Questions ✓' : '💾 Save';

  if (heading) heading.textContent = `➕ ${cfg.title}`;
  if (rewWrap) rewWrap.style.display = (!isQuiz && cfg.showReward !== false) ? 'block' : 'none';
  if (rewLabel) rewLabel.textContent = cfg.rewLabel || 'Reward Win';
  if (rewInput) rewInput.value = String(cfg.defRew);
  if (costWrap) costWrap.style.display = (!isQuiz && cfg.showCost) ? 'block' : 'none';
  if (costLabel) costLabel.textContent = cfg.costLabel;
  if (costInput) costInput.value = String(cfg.defCost);
  if (quizSec) quizSec.style.display = c === 'quiz' ? 'block' : 'none';
  if (titleEl) titleEl.value = c === 'quiz' ? 'Quiz Mission' : 'Webtask';
  if (urlEl) urlEl.value = c === 'video' ? 'https://youtube.com/' : 'https://google.com/';
  if (popCode) popCode.value = generateRandomAlnumCode(6);
  if (verCode) verCode.value = generateRandomAlnumCode(6);
  if (c === 'quiz') {
    updateInlineQuizBankSavedCount();
    const ta = document.getElementById('inlineQuizMcqJson');
    if (ta && !ta.value.trim()) {
      const s = (window.TapEmpireUtils && typeof window.TapEmpireUtils.getAppSettings === 'function')
        ? window.TapEmpireUtils.getAppSettings()
        : null;
      let existingBank = (s && Array.isArray(s.quizBank)) ? s.quizBank : [];
      if (existingBank.length === 0) {
        existingBank = tasksData
          .filter(t => normalizeAdminTaskCategory(t.category, t) === 'quiz')
          .flatMap(t => (Array.isArray(t.mcqQuestions) && t.mcqQuestions.length ? t.mcqQuestions : (Array.isArray(t.questions) ? t.questions : [])));
      }
      if (existingBank.length > 0) {
        const normalized = existingBank.map((item, idx) => normalizeQuizMcqItem(item, idx));
        ta.value = JSON.stringify(normalized, null, 2);
      }
    }
    syncQuizEditorFromTextarea('inline');
  }
}

function updateInlineQuizMcqBadge() {
  updateQuizScopeBadge('inline');
}

function handleInlineQuizJsonUpload(event, appendMode = false) {
  handleQuizScopeJsonUpload('inline', event, appendMode);
}

function loadSampleInlineQuizJson() {
  loadSampleQuizForScope('inline');
}

function handleSaveInlineCategoryTask(e) {
  if (e && e.preventDefault) e.preventDefault();
  const cat = normalizeAdminTaskCategory(currentAdminCategoryTab || 'common');
  if (cat === 'quiz') {
    saveQuizBankFromInlineEditor();
    return;
  }
  const cfg = getInlineCatConfig(cat);
  const title = (document.getElementById('inlineTaskTitle')?.value || '').trim() || 'Webtask';
  const url = (document.getElementById('inlineTaskUrl')?.value || '').trim();
  const popupCode = normalizeTaskSecretCode(document.getElementById('inlineTaskPopupCode')?.value);
  const verifyCode = normalizeTaskSecretCode(document.getElementById('inlineTaskVerifyCode')?.value);
  const rewardVal = Math.max(0, parseInt(document.getElementById('inlineTaskReward')?.value ?? String(cfg.defRew), 10) || 0);
  const costVal = Math.max(0, parseInt(document.getElementById('inlineTaskCost')?.value ?? String(cfg.defCost), 10) || 0);

  let mcqQuestions = [];
  if (cat === 'quiz') {
    const rawMcq = document.getElementById('inlineQuizMcqJson')?.value || '';
    const parsedMcq = parseQuizMcqJson(rawMcq);
    if (rawMcq.trim() && parsedMcq === null) {
      showToast('⚠️ Invalid Quiz MCQ JSON! Please fix JSON format before saving.');
      return;
    }
    mcqQuestions = parsedMcq || [];
  }

  const now = Date.now();
  const newTask = {
    id: `task_${cat}_${now}`,
    title,
    url,
    link: url,
    category: cat,
    openInPopup: true,
    popupLinkMode: 'popup',
    popupCode,
    popupSecretCode: popupCode,
    secretCode: verifyCode,
    verificationCode: verifyCode,
    code: verifyCode,
    unlockCurrency: cfg.costCurr,
    unlockCost: cfg.showCost ? costVal : 0,
    ticketCost: cfg.costCurr === 'tickets' && cfg.showCost ? costVal : 0,
    coinCost: cfg.costCurr === 'coins' && cfg.showCost ? costVal : 0,
    starCost: cfg.costCurr === 'stars' && cfg.showCost ? costVal : 0,
    diamondCost: cfg.costCurr === 'diamonds' && cfg.showCost ? costVal : 0,
    bronzeCost: cfg.costCurr === 'bronze_coins' && cfg.showCost ? costVal : 0,
    rewardTickets: cat === 'common' ? rewardVal : 0,
    ticketReward: cat === 'common' ? rewardVal : 0,
    rewardCoins: cat === 'simple' ? rewardVal : 0,
    reward: cat === 'simple' ? rewardVal : 0,
    coins: cat === 'simple' ? rewardVal : 0,
    rewardStars: ['premium', 'pro', 'ultra'].includes(cat) ? rewardVal : 0,
    rewardBronzeCoins: cat === 'quiz' ? rewardVal : 0,
    bronzeReward: cat === 'quiz' ? rewardVal : 0,
    rewardSilverCoins: (cat === 'story' || cat === 'video') ? rewardVal : 0,
    silverReward: (cat === 'story' || cat === 'video') ? rewardVal : 0,
    rewardDiamonds: cat === 'diamond' ? rewardVal : 0,
    diamondReward: cat === 'diamond' ? rewardVal : 0,
    timer: cat === 'quiz' ? 300 : 0,
    timerSeconds: cat === 'quiz' ? 300 : 0,
    timerDuration: cat === 'quiz' ? 300 : 0,
    countdownSeconds: cat === 'quiz' ? 300 : 0,
    active: true,
    createdAt: now,
    updatedAt: now
  };
  if (cat === 'quiz') {
    newTask.mcqQuestions = mcqQuestions;
    newTask.questions = mcqQuestions;
  }

  tasksData.unshift(newTask);
  const searchEl = document.getElementById('adminTaskSearch');
  if (searchEl) searchEl.value = '';
  currentAdminLevelFilter = 'all';
  saveTasksAndSync();
  syncInlineCategoryFormUI(cat);
  if (cat === 'quiz') {
    clearQuizMcqEditor('inline', true);
  }
  showToast(`✅ Task "${title}" saved & shown below (Popup: ${popupCode}, Verify: ${verifyCode})!`);
}

function saveInlineListTask(taskId) {
  const card = document.querySelector(`[data-inline-task-id="${taskId}"]`);
  const task = tasksData.find(t => String(t.id) === String(taskId));
  if (!card || !task) return;
  const q = (f) => card.querySelector(`[data-inline-field="${f}"]`);
  const nextTitle = (q('title')?.value || '').trim() || task.title || 'Webtask';
  const nextUrl = (q('url')?.value || '').trim() || task.url || task.link || 'https://google.com/';
  const nextPopup = normalizeTaskSecretCode(q('popupCode')?.value || task.popupCode);
  const nextVerify = normalizeTaskSecretCode(q('verifyCode')?.value || task.verificationCode || task.code);
  const nextReward = Math.max(0, parseInt(q('reward')?.value ?? '0', 10) || 0);
  const costInpEl = q('cost');
  const nextCost = costInpEl ? Math.max(0, parseInt(costInpEl.value ?? '0', 10) || 0) : null;
  const cat = normalizeAdminTaskCategory(task.category, task);
  const cfg = getInlineCatConfig(cat);

  task.title = nextTitle;
  task.url = nextUrl;
  task.link = nextUrl;
  task.openInPopup = true;
  task.popupLinkMode = 'popup';
  task.popupCode = nextPopup;
  task.popupSecretCode = nextPopup;
  task.verificationCode = nextVerify;
  task.code = nextVerify;
  task.secretCode = nextVerify;
  task.updatedAt = Date.now();

  if (cat === 'common') {
    task.rewardTickets = nextReward;
    task.ticketReward = nextReward;
  } else if (cat === 'simple') {
    task.rewardCoins = nextReward;
    task.reward = nextReward;
    task.coins = nextReward;
  } else if (cat === 'story' || cat === 'video') {
    task.rewardCoins = 0;
    task.reward = 0;
    task.coins = 0;
    task.rewardSilverCoins = nextReward;
    task.silverReward = nextReward;
  } else if (['premium', 'pro', 'ultra'].includes(cat)) {
    task.rewardStars = nextReward;
  } else if (cat === 'diamond') {
    task.rewardDiamonds = nextReward;
    task.diamondReward = nextReward;
    task.rewardBronzeCoins = 0;
    task.bronzeReward = 0;
  } else if (cat === 'quiz') {
    task.rewardBronzeCoins = nextReward;
    task.bronzeReward = nextReward;
  }

  if (nextCost !== null && cfg.showCost) {
    const cCurr = task.unlockCurrency || cfg.costCurr || 'coins';
    task.unlockCurrency = cCurr;
    task.unlockCost = nextCost;
    task.ticketCost = cCurr === 'tickets' ? nextCost : 0;
    task.coinCost = cCurr === 'coins' ? nextCost : 0;
    task.starCost = cCurr === 'stars' ? nextCost : 0;
    task.diamondCost = cCurr === 'diamonds' ? nextCost : 0;
    task.bronzeCost = cCurr === 'bronze_coins' ? nextCost : 0;
    task.silverCost = cCurr === 'silver_coins' ? nextCost : 0;
  }

  saveTasksAndSync();
  renderAdminTasksList();
  showToast(`💾 Updated "${nextTitle}" & synced to Firebase!`);
}

window.syncInlineCategoryFormUI = syncInlineCategoryFormUI;
window.updateInlineQuizMcqBadge = updateInlineQuizMcqBadge;
window.handleInlineQuizJsonUpload = handleInlineQuizJsonUpload;
window.loadSampleInlineQuizJson = loadSampleInlineQuizJson;
window.handleSaveInlineCategoryTask = handleSaveInlineCategoryTask;
window.saveInlineListTask = saveInlineListTask;

function renderAdminCatProgressBanner(cat, list, targetId = 'adminCatProgressBanner') {
  const banner = document.getElementById(targetId);
  if (!banner) return;
  banner.innerHTML = '';
  banner.style.display = 'none';
}

/**
 * Close Dedicated Category Page View and return to Hub (Restores main heading and bottom admin menu bar)
 */
function closeAdminTaskCategoryPage() {
  setAdminTaskSubPageMode('hub');
  toggleLevelBreakdown(false);
  closeCategoryTaskPopup();
  updateAdminCounters();
}
window.closeAdminTaskCategoryPage = closeAdminTaskCategoryPage;

// -----------------------------------------------------------------------------
// 1B. EVENT TAB SETTINGS NAVIGATION (All App Settings shown directly inside Event)
// -----------------------------------------------------------------------------

function filterAdminTasksCategory(cat) {
  openAdminTaskCategoryPage(cat);
}
window.filterAdminTasksCategory = filterAdminTasksCategory;

// -----------------------------------------------------------------------------
// 2. LEVEL-WISE TASK COUNT DROPDOWN & FILTER
// -----------------------------------------------------------------------------

function toggleLevelBreakdown(forceState) {
  const card = document.getElementById('adminLevelBreakdownCard');
  const btn = document.getElementById('btnToggleLevelBreakdown');
  if (!card) return;

  const isVisible = (card.style.display === 'block');
  const nextState = (typeof forceState === 'boolean') ? forceState : !isVisible;

  card.style.display = nextState ? 'block' : 'none';
  if (btn) {
    if (nextState) btn.classList.add('active');
    else btn.classList.remove('active');
  }
}
window.toggleLevelBreakdown = toggleLevelBreakdown;

function filterByLevel(lvl) {
  currentAdminLevelFilter = (lvl === 'all') ? 'all' : parseInt(lvl, 10);

  // Update active class in dropdown items
  ['filterLvlAll', 'filterLvl1', 'filterLvl2', 'filterLvl3', 'filterLvl4', 'filterLvl5'].forEach(id => {
    document.getElementById(id)?.classList.remove('active');
  });

  if (currentAdminLevelFilter === 'all') {
    document.getElementById('filterLvlAll')?.classList.add('active');
  } else {
    document.getElementById(`filterLvl${currentAdminLevelFilter}`)?.classList.add('active');
  }

  toggleLevelBreakdown(false);
  renderAdminTasksList();
}
window.filterByLevel = filterByLevel;

// -----------------------------------------------------------------------------
// 3. ACTION MENU HANDLERS (ADD, QUICK EDIT, RESTART, DELETE ALL)
// -----------------------------------------------------------------------------

function toggleCategoryQuickEditMode() {
  isCategoryQuickEditActive = !isCategoryQuickEditActive;
  const btn = document.getElementById('btnCategoryQuickEdit');
  if (btn) {
    if (isCategoryQuickEditActive) {
      btn.classList.add('active');
      btn.innerHTML = '<span>✕ Done Editing</span>';
      showToast('✏️ Edit mode active: click "✏️ Edit" on any task below to modify it.');
    } else {
      btn.classList.remove('active');
      btn.innerHTML = '<span>✏️ Edit Tasks</span>';
    }
  }
  renderAdminTasksList();
}
window.toggleCategoryQuickEditMode = toggleCategoryQuickEditMode;

function restartCategoryTasks() {
  const catNames = {
    common: 'Common Tasks',
    simple: 'Coin Tasks',
    premium: 'Star Tasks',
    pro: 'Pro Tasks',
    ultra: 'Ultra Tasks',
    quiz: 'Quiz Tasks',
    diamond: 'Diamond Tasks',
    story: 'Story Tasks (Audio)',
    video: 'Video Tasks',
    ultra_pro: 'Ultra Pro Tasks'
  };
  const name = catNames[currentAdminCategoryTab] || 'Category Tasks';

  if (!confirm(`🔄 Restart all missions in ${name}?\n\nThis will reset completion records and cooldowns for this category so all players can play and complete them again!`)) {
    return;
  }

  // Clear claims & cooldowns for tasks in this category
  try {
    const claimsRaw = localStorage.getItem(CLAIMS_STORAGE_KEY);
    let claims = claimsRaw ? JSON.parse(claimsRaw) : {};
    tasksData.forEach(t => {
      if (normalizeAdminTaskCategory(t.category, t) === currentAdminCategoryTab) {
        delete claims[t.id];
        localStorage.removeItem(`task_opened_${t.id}`);
        localStorage.removeItem(`task_claimed_${t.id}`);
      }
    });
    localStorage.setItem(CLAIMS_STORAGE_KEY, JSON.stringify(claims));
    localStorage.setItem(SYNC_FLAG_KEY, Date.now().toString());
    if (syncChannel) {
      syncChannel.postMessage({ type: 'CLAIMS_UPDATED', timestamp: Date.now() });
    }
  } catch(e) {}

  showToast(`🔄 All ${name} restarted! Cooldowns cleared for all players. ✓`);
}
window.restartCategoryTasks = restartCategoryTasks;

function deleteAllCategoryTasks() {
  const catNames = {
    common: 'Common Tasks',
    simple: 'Coin Tasks',
    premium: 'Star Tasks',
    pro: 'Pro Tasks',
    ultra: 'Ultra Tasks',
    quiz: 'Quiz Tasks',
    diamond: 'Diamond Tasks',
    story: 'Story Tasks (Audio)',
    video: 'Video Tasks',
    ultra_pro: 'Ultra Pro Tasks'
  };
  const name = catNames[currentAdminCategoryTab] || 'Category Tasks';

  if (!confirm(`⚠️ Are you sure you want to DELETE ALL tasks in ${name}?\n\nThis will permanently remove all tasks in this category.`)) {
    return;
  }

  tasksData = tasksData.filter(t => {
    const cat = String(t && t.category || '').toLowerCase();
    if (currentAdminCategoryTab === 'common') return cat !== 'common';
    if (currentAdminCategoryTab === 'simple') return (cat !== 'simple' && cat !== 'coin') || t.isShopTask;
    if (currentAdminCategoryTab === 'premium') return (cat !== 'premium' && cat !== 'star' && !t.isShopTask && cat !== 'shop_task');
    if (currentAdminCategoryTab === 'pro') return (cat !== 'pro' && cat !== 'elite');
    if (currentAdminCategoryTab === 'ultra') return cat !== 'ultra';
    if (currentAdminCategoryTab === 'quiz') return cat !== 'quiz';
    if (currentAdminCategoryTab === 'diamond') return (cat !== 'diamond' && cat !== 'diamonds');
    if (currentAdminCategoryTab === 'story') return !['story', 'audio', 'story_task', 'audio_task'].includes(cat);
    if (currentAdminCategoryTab === 'video') return !['video', 'video_task'].includes(cat);
    if (currentAdminCategoryTab === 'ultra_pro') return !['ultra_pro', 'ultrapro', 'ultra-pro'].includes(cat);
    return true;
  });

  saveTasksAndSync();
  showToast(`🗑️ All tasks in ${name} have been removed.`);
}
window.deleteAllCategoryTasks = deleteAllCategoryTasks;

// -----------------------------------------------------------------------------
// 4. SLIDE-UP POPUP MODAL CONTROLLER (ADD NEW MISSION & EDIT INDIVIDUAL MISSION)
// -----------------------------------------------------------------------------

/**
 * Open Slide-up modal to ADD a new mission in the active category
 */
let _slideUpCloseTimer = null;

function openAddCategoryTaskPopup() {
  if (_slideUpCloseTimer) { clearTimeout(_slideUpCloseTimer); _slideUpCloseTimer = null; }
  const overlay = document.getElementById('adminCategoryTaskModalOverlay');
  if (!overlay) return;

  const cat = currentAdminCategoryTab || 'common';
  const heading = document.getElementById('slideUpModalHeading');
  const icon = document.getElementById('slideUpModalIcon');

  const metaAdd = {
    common: { icon: '📋', name: 'Add Common Task' },
    simple: { icon: '🪙', name: 'Add Coin Task' },
    premium: { icon: '⭐', name: 'Add Star Task' },
    pro: { icon: '💎', name: 'Add Pro 3-Task Package' },
    ultra: { icon: '⚡', name: 'Add Ultra Task' },
    quiz: { icon: '🧠', name: 'Add Quiz Task' },
    diamond: { icon: '💎', name: 'Add Diamond Task' },
    story: { icon: '🎧', name: 'Add Story Task (Audio)' },
    video: { icon: '🎬', name: 'Add Video Task' },
    ultra_pro: { icon: '👑', name: 'Add Ultra Pro Task' }
  };

  if (heading) heading.textContent = metaAdd[cat]?.name || 'Add Task';
  if (icon) icon.textContent = metaAdd[cat]?.icon || '📋';

  // Hide edit selector row when adding a new task
  const selectorRow = document.getElementById('slideUpEditTaskSelectorRow');
  if (selectorRow) selectorRow.style.display = 'none';

  // Unlock editable cost & reward price inputs in add mode
  const costInputs = ['popupCoinTicketCost', 'popupStarDiamondCost', 'popupProPackageCoinCost', 'popupUltraStarCost', 'popupUltraRewardStars', 'popupQuizDiamondCost', 'popupDiamondUnlockCost', 'popupStoryUnlockCost', 'popupVideoUnlockCost', 'popupUltraProSilverCost', 'taskInputTicketCost'];
  costInputs.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.readOnly = false;
      el.style.opacity = '1';
      el.style.cursor = 'text';
      el.title = '';
    }
  });

  const sharedWrap = document.getElementById('popupSharedPopupLinkWrap');
  if (sharedWrap) sharedWrap.style.display = 'block';
  setSharedPopupLinkSettings(null);

  // Display only matching form inside slide-up modal
  ['popupFormUniversalBulk', 'popupFormCommon', 'popupFormCoin', 'popupFormStar', 'popupFormPro', 'popupFormUltra', 'popupFormQuiz', 'popupFormDiamond', 'popupFormStory', 'popupFormVideo', 'popupFormUltraPro'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });

  const formMap = {
    common: 'popupFormCommon',
    simple: 'popupFormCoin',
    premium: 'popupFormStar',
    pro: 'popupFormPro',
    ultra: 'popupFormUltra',
    quiz: 'popupFormQuiz',
    diamond: 'popupFormDiamond',
    story: 'popupFormStory',
    video: 'popupFormVideo',
    ultra_pro: 'popupFormUltraPro'
  };

  const activeForm = document.getElementById(formMap[cat]);
  if (activeForm) activeForm.style.display = 'block';

  // Reset Form to Clean Default Values for Adding
  const formatLocalDtInput = (ms) => {
    const d = new Date(ms);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  if (cat === 'common') {
    const f = document.getElementById('popupFormCommon');
    if (f) {
      f.reset();
      document.getElementById('popupCommonEditId').value = '';
      document.getElementById('popupCommonTitle').value = 'Webtask';
      document.getElementById('popupCommonRewardTickets').value = '50';
      document.getElementById('popupCommonCode').value = generateRandomAlnumCode(6);
      document.getElementById('btnSavePopupCommon').textContent = 'Save Common Task ✓';
      switchPopupCommonMode('single');
    }
  } else if (cat === 'simple') {
    const f = document.getElementById('popupFormCoin');
    if (f) {
      f.reset();
      document.getElementById('popupCoinEditId').value = '';
      document.getElementById('popupCoinTitle').value = 'Webtask';
      if (document.getElementById('popupCoinUnlockCurrency')) document.getElementById('popupCoinUnlockCurrency').value = 'tickets';
      document.getElementById('popupCoinTicketCost').value = '100';
      document.getElementById('popupCoinRewardCoins').value = '150';
      if (document.getElementById('popupCoinLevel')) document.getElementById('popupCoinLevel').value = '1';
      document.getElementById('popupCoinCode').value = generateRandomAlnumCode(6);
      document.getElementById('btnSavePopupCoin').textContent = 'Save Coin Task ✓';
    }
  } else if (cat === 'premium') {
    const f = document.getElementById('popupFormStar');
    if (f) {
      f.reset();
      document.getElementById('popupStarEditId').value = '';
      document.getElementById('popupStarTitle').value = 'Webtask';
      document.getElementById('popupStarRewardStars').value = '20';
      document.getElementById('popupStarLevel').value = '1';
      const s = (window.TapEmpireUtils && window.TapEmpireUtils.getAppSettings && window.TapEmpireUtils.getAppSettings()) || {};
      const defDia = Math.max(0, parseInt((s.starUnlock && s.starUnlock.diamondCostPerTask) ?? '1', 10) || 0);
      const dCostEl = document.getElementById('popupStarDiamondCost');
      if (dCostEl) dCostEl.value = String(defDia);
      document.getElementById('popupStarCode').value = generateRandomAlnumCode(6);
      document.getElementById('btnSavePopupStar').textContent = 'Save Star Task ✓';
    }
  } else if (cat === 'pro') {
    const f = document.getElementById('popupFormPro');
    if (f) {
      f.reset();
      document.getElementById('popupProEditId').value = '';
      if (document.getElementById('popupProCostCurrency')) document.getElementById('popupProCostCurrency').value = 'coins';
      document.getElementById('popupProPackageCoinCost').value = '5000';
      document.getElementById('popupProRewardStars').value = '1000';
      document.getElementById('popupProTask1Title').value = 'Webtask 1';
      document.getElementById('popupProTask2Title').value = 'Webtask 2';
      document.getElementById('popupProTask3Title').value = 'Webtask 3';
      document.getElementById('popupProTask1Code').value = generateRandomAlnumCode(6);
      document.getElementById('popupProTask2Code').value = generateRandomAlnumCode(6);
      document.getElementById('popupProTask3Code').value = generateRandomAlnumCode(6);
      setProEventDurationHours(24);
      document.getElementById('btnSavePopupPro').textContent = 'Save Pro Package ✓';
    }
  } else if (cat === 'ultra') {
    const f = document.getElementById('popupFormUltra');
    if (f) {
      f.reset();
      document.getElementById('popupUltraEditId').value = '';
      document.getElementById('popupUltraTitle').value = 'Webtask';
      const starCostEl = document.getElementById('popupUltraStarCost');
      const rewardStarsEl = document.getElementById('popupUltraRewardStars');
      if (starCostEl) { starCostEl.value = '1000'; starCostEl.readOnly = false; }
      if (rewardStarsEl) { rewardStarsEl.value = '2000'; rewardStarsEl.readOnly = false; }
      document.getElementById('popupUltraCode').value = generateRandomAlnumCode(6);
      document.getElementById('btnSavePopupUltra').textContent = 'Save Ultra Task ✓';
    }
  } else if (cat === 'quiz') {
    const f = document.getElementById('popupFormQuiz');
    if (f) {
      f.reset();
      document.getElementById('popupQuizEditId').value = '';
      document.getElementById('popupQuizTitle').value = 'Quiz Mission';
      document.getElementById('popupQuizUrl').value = 'https://google.com/';
      document.getElementById('popupQuizCode').value = generateRandomAlnumCode(6);
      const startEl = document.getElementById('popupQuizStartTime');
      if (startEl) startEl.value = formatLocalDtInput(Date.now());
      if (document.getElementById('popupQuizTargetCommon')) document.getElementById('popupQuizTargetCommon').value = '0';
      if (document.getElementById('popupQuizUnlockCurrency')) document.getElementById('popupQuizUnlockCurrency').value = 'bronze_coins';
      if (document.getElementById('popupQuizDiamondCost')) document.getElementById('popupQuizDiamondCost').value = '1';
      if (document.getElementById('popupQuizTimer')) document.getElementById('popupQuizTimer').value = '300';
      clearQuizMcqEditor('popup', true);
      document.getElementById('btnSavePopupQuiz').textContent = 'Save Quiz Task ✓';
    }
  } else if (cat === 'diamond') {
    const f = document.getElementById('popupFormDiamond');
    if (f) {
      f.reset();
      if (document.getElementById('popupDiamondEditId')) document.getElementById('popupDiamondEditId').value = '';
      if (document.getElementById('popupDiamondTitle')) document.getElementById('popupDiamondTitle').value = 'Webtask';
      if (document.getElementById('popupDiamondUrl')) document.getElementById('popupDiamondUrl').value = 'https://google.com/';
      if (document.getElementById('popupDiamondRewardBronze')) document.getElementById('popupDiamondRewardBronze').value = '1';
      if (document.getElementById('popupDiamondRewardBronze')) document.getElementById('popupDiamondRewardBronze').value = '0';
      if (document.getElementById('popupDiamondReward')) document.getElementById('popupDiamondReward').value = '1';
      if (document.getElementById('popupDiamondUnlockCurrency')) document.getElementById('popupDiamondUnlockCurrency').value = 'coins';
      if (document.getElementById('popupDiamondUnlockCost')) document.getElementById('popupDiamondUnlockCost').value = '0';
      if (document.getElementById('popupDiamondCode')) document.getElementById('popupDiamondCode').value = generateRandomAlnumCode(6);
      if (document.getElementById('popupDiamondActive')) document.getElementById('popupDiamondActive').checked = true;
      if (document.getElementById('btnSavePopupDiamond')) document.getElementById('btnSavePopupDiamond').textContent = 'Save Diamond Task ✓';
    }
  } else if (cat === 'story') {
    const f = document.getElementById('popupFormStory');
    if (f) {
      f.reset();
      if (document.getElementById('popupStoryEditId')) document.getElementById('popupStoryEditId').value = '';
      if (document.getElementById('popupStoryTitle')) document.getElementById('popupStoryTitle').value = 'Audio Story Mission';
      if (document.getElementById('popupStoryUrl')) document.getElementById('popupStoryUrl').value = 'https://google.com/';
      if (document.getElementById('popupStoryRewardCoins')) document.getElementById('popupStoryRewardCoins').value = '0';
      if (document.getElementById('popupStoryUnlockCurrency')) document.getElementById('popupStoryUnlockCurrency').value = 'coins';
      if (document.getElementById('popupStoryUnlockCost')) document.getElementById('popupStoryUnlockCost').value = '0';
      if (document.getElementById('popupStoryTimer')) document.getElementById('popupStoryTimer').value = '0';
      if (document.getElementById('popupStoryCode')) document.getElementById('popupStoryCode').value = generateRandomAlnumCode(6);
      if (document.getElementById('popupStoryActive')) document.getElementById('popupStoryActive').checked = true;
      if (document.getElementById('btnSavePopupStory')) document.getElementById('btnSavePopupStory').textContent = 'Save Story Task ✓';
    }
  } else if (cat === 'video') {
    const f = document.getElementById('popupFormVideo');
    if (f) {
      f.reset();
      if (document.getElementById('popupVideoEditId')) document.getElementById('popupVideoEditId').value = '';
      if (document.getElementById('popupVideoTitle')) document.getElementById('popupVideoTitle').value = 'Video Watch Mission';
      if (document.getElementById('popupVideoUrl')) document.getElementById('popupVideoUrl').value = 'https://youtube.com/';
      if (document.getElementById('popupVideoRewardCoins')) document.getElementById('popupVideoRewardCoins').value = '0';
      if (document.getElementById('popupVideoUnlockCurrency')) document.getElementById('popupVideoUnlockCurrency').value = 'coins';
      if (document.getElementById('popupVideoUnlockCost')) document.getElementById('popupVideoUnlockCost').value = '0';
      if (document.getElementById('popupVideoTimer')) document.getElementById('popupVideoTimer').value = '0';
      if (document.getElementById('popupVideoCode')) document.getElementById('popupVideoCode').value = generateRandomAlnumCode(6);
      if (document.getElementById('popupVideoActive')) document.getElementById('popupVideoActive').checked = true;
      if (document.getElementById('btnSavePopupVideo')) document.getElementById('btnSavePopupVideo').textContent = 'Save Video Task ✓';
    }
  } else if (cat === 'ultra_pro') {
    const f = document.getElementById('popupFormUltraPro');
    if (f) {
      f.reset();
      const s = (window.TapEmpireUtils && window.TapEmpireUtils.getAppSettings && window.TapEmpireUtils.getAppSettings()) || {};
      const defSilver = Math.max(0, parseInt((s.storyVideoSilverRule && (s.storyVideoSilverRule.ultraProDefaultSilverCost ?? s.storyVideoSilverRule.ultraProSilverCost)) ?? '5', 10) || 0);
      if (document.getElementById('popupUltraProEditId')) document.getElementById('popupUltraProEditId').value = '';
      if (document.getElementById('popupUltraProTitle')) document.getElementById('popupUltraProTitle').value = 'Ultra Pro Mission';
      if (document.getElementById('popupUltraProUrl')) document.getElementById('popupUltraProUrl').value = 'https://google.com/';
      if (document.getElementById('popupUltraProUnlockCurrency')) document.getElementById('popupUltraProUnlockCurrency').value = 'silver_coins';
      if (document.getElementById('popupUltraProSilverCost')) document.getElementById('popupUltraProSilverCost').value = String(defSilver);
      if (document.getElementById('popupUltraProWalletCredit')) document.getElementById('popupUltraProWalletCredit').value = '1';
      if (document.getElementById('popupUltraProRewardCoins')) document.getElementById('popupUltraProRewardCoins').value = '0';
      if (document.getElementById('popupUltraProRewardStars')) document.getElementById('popupUltraProRewardStars').value = '0';
      if (document.getElementById('popupUltraProCode')) document.getElementById('popupUltraProCode').value = generateRandomAlnumCode(6);
      if (document.getElementById('popupUltraProActive')) document.getElementById('popupUltraProActive').checked = true;
      if (document.getElementById('btnSavePopupUltraPro')) document.getElementById('btnSavePopupUltraPro').textContent = 'Save Ultra Pro Task ✓';
    }
  }

  const card = overlay.querySelector('.admin-slideup-modal-card');
  if (card) card.classList.remove('closing');
  overlay.classList.add('open');
  overlay.style.display = 'flex';
}
window.openAddCategoryTaskPopup = openAddCategoryTaskPopup;

function syncUniversalBulkCategoryUI(catArg) {
  const sel = document.getElementById('bulkMultiCategorySelect');
  const cat = normalizeAdminTaskCategory(catArg || sel?.value || currentAdminCategoryTab || 'common');
  if (sel && sel.value !== cat) sel.value = cat;
  const cfg = getInlineCatConfig(cat);
  const heading = document.getElementById('slideUpModalHeading');
  const icon = document.getElementById('slideUpModalIcon');
  if (heading) heading.textContent = `⚡ Bulk Add (${(ADMIN_CATEGORY_META[cat] && ADMIN_CATEGORY_META[cat].shortName) || cat})`;
  if (icon) icon.textContent = (ADMIN_CATEGORY_META[cat] && ADMIN_CATEGORY_META[cat].icon) || '⚡';
  const catLbl = document.getElementById('bulkMultiCatLabel');
  if (catLbl) catLbl.textContent = (ADMIN_CATEGORY_META[cat] && ADMIN_CATEGORY_META[cat].name) || cat;

  const rewWrap = document.getElementById('bulkMultiRewardWrap');
  const rewLbl = document.getElementById('bulkMultiRewardLabel');
  const rewInp = document.getElementById('bulkMultiReward');
  if (rewWrap) rewWrap.style.display = cfg.showReward !== false ? 'block' : 'none';
  if (rewLbl) rewLbl.textContent = (cfg.rewLabel || 'Reward Win').replace(' *', '');
  if (rewInp) rewInp.value = String(cfg.defRew);

  const costWrap = document.getElementById('bulkMultiCostWrap');
  const costLbl = document.getElementById('bulkMultiCostLabel');
  const costInp = document.getElementById('bulkMultiCost');
  if (costWrap) costWrap.style.display = cfg.showCost ? 'block' : 'none';
  if (costLbl) costLbl.textContent = cfg.costLabel;
  if (costInp) costInp.value = String(cfg.defCost);
  updateUniversalBulkSummary();
}

function openUniversalBulkTaskPopup(catOverride) {
  if (_slideUpCloseTimer) { clearTimeout(_slideUpCloseTimer); _slideUpCloseTimer = null; }
  const overlay = document.getElementById('adminCategoryTaskModalOverlay');
  if (!overlay) return;

  const cat = normalizeAdminTaskCategory(catOverride || currentAdminCategoryTab || 'common');

  const selectorRow = document.getElementById('slideUpEditTaskSelectorRow');
  if (selectorRow) selectorRow.style.display = 'none';
  const sharedWrap = document.getElementById('popupSharedPopupLinkWrap');
  if (sharedWrap) sharedWrap.style.display = 'none';

  ['popupFormCommon', 'popupFormCoin', 'popupFormStar', 'popupFormPro', 'popupFormUltra', 'popupFormQuiz', 'popupFormDiamond', 'popupFormStory', 'popupFormVideo', 'popupFormUltraPro'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });

  const bulkForm = document.getElementById('popupFormUniversalBulk');
  if (bulkForm) {
    bulkForm.reset();
    bulkForm.style.display = 'block';
  }
  syncUniversalBulkCategoryUI(cat);

  const card = overlay.querySelector('.admin-slideup-modal-card');
  if (card) card.classList.remove('closing');
  overlay.classList.add('open');
  overlay.style.display = 'flex';
}

function getBulkLines(id) {
  const val = document.getElementById(id)?.value || '';
  return val.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
}

function autoFillUniversalBulkCodes(targetId) {
  const urls = getBulkLines('bulkMultiUrls');
  const pop = getBulkLines('bulkMultiPopupCodes');
  const ver = getBulkLines('bulkMultiVerifyCodes');
  const customQty = Math.max(0, parseInt(document.getElementById('bulkMultiAutoCount')?.value || '0', 10) || 0);
  const count = customQty > 0 ? customQty : Math.max(urls.length, pop.length, ver.length, 5);
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push(generateRandomAlnumCode(6));
  }
  const ta = document.getElementById(targetId);
  if (ta) ta.value = out.join('\n');
  updateUniversalBulkSummary();
  showToast(`🎲 Generated ${count} 6-digit codes!`);
}

function updateUniversalBulkSummary() {
  const cat = normalizeAdminTaskCategory(document.getElementById('bulkMultiCategorySelect')?.value || currentAdminCategoryTab || 'common');
  const cfg = getInlineCatConfig(cat);
  const urls = getBulkLines('bulkMultiUrls');
  const pop = getBulkLines('bulkMultiPopupCodes');
  const ver = getBulkLines('bulkMultiVerifyCodes');
  const count = Math.max(urls.length, pop.length, ver.length, 1);
  const badge = document.getElementById('badgeBulkMultiUrls');
  if (badge) badge.textContent = `${urls.length} Link${urls.length === 1 ? '' : 's'}`;
  const pBadge = document.getElementById('badgeBulkMultiPopup');
  if (pBadge) pBadge.textContent = `(${pop.length})`;
  const vBadge = document.getElementById('badgeBulkMultiVerify');
  if (vBadge) vBadge.textContent = `(${ver.length})`;
  const summary = document.getElementById('bulkMultiSummaryText');
  if (summary) {
    const rewNote = cfg.showReward === false ? 'No Reward (3+3 Rule)' : cfg.rewLabel.replace('Reward Win ', '');
    summary.textContent = `Ready to add ${count} ${cat.toUpperCase()} task${count === 1 ? '' : 's'} • Reward: ${rewNote}`;
  }
}

function handleSaveUniversalBulkTasks(e) {
  if (e && e.preventDefault) e.preventDefault();
  const cat = normalizeAdminTaskCategory(document.getElementById('bulkMultiCategorySelect')?.value || currentAdminCategoryTab || 'common');
  currentAdminCategoryTab = cat;
  const cfg = getInlineCatConfig(cat);
  const baseTitle = (document.getElementById('bulkMultiBaseTitle')?.value || '').trim() || 'Webtask';
  const rewardVal = cfg.showReward === false ? 0 : Math.max(0, parseInt(document.getElementById('bulkMultiReward')?.value ?? String(cfg.defRew), 10) || 0);
  const costVal = Math.max(0, parseInt(document.getElementById('bulkMultiCost')?.value ?? String(cfg.defCost), 10) || 0);

  const urls = getBulkLines('bulkMultiUrls');
  const popCodes = getBulkLines('bulkMultiPopupCodes');
  const verCodes = getBulkLines('bulkMultiVerifyCodes');
  const total = Math.max(urls.length, popCodes.length, verCodes.length, 1);
  const baseTime = Date.now();

  const createdBulk = [];
  for (let i = 0; i < total; i++) {
    const url = urls[i] || urls[urls.length - 1] || '';
    const popupCode = normalizeTaskSecretCode(popCodes[i]);
    const verifyCode = normalizeTaskSecretCode(verCodes[i]);
    const title = total > 1 ? `${baseTitle} ${i + 1}` : baseTitle;
    const now = baseTime + i;
    const taskObj = {
      id: `task_${cat}_${now}_${i}`,
      title,
      url,
      link: url,
      category: cat,
      openInPopup: true,
      popupLinkMode: 'popup',
      popupCode,
      popupSecretCode: popupCode,
      secretCode: verifyCode,
      verificationCode: verifyCode,
      code: verifyCode,
      unlockCurrency: cfg.costCurr,
      unlockCost: cfg.showCost ? costVal : 0,
      ticketCost: cfg.costCurr === 'tickets' && cfg.showCost ? costVal : 0,
      coinCost: cfg.costCurr === 'coins' && cfg.showCost ? costVal : 0,
      starCost: cfg.costCurr === 'stars' && cfg.showCost ? costVal : 0,
      diamondCost: cfg.costCurr === 'diamonds' && cfg.showCost ? costVal : 0,
      bronzeCost: cfg.costCurr === 'bronze_coins' && cfg.showCost ? costVal : 0,
      rewardTickets: cat === 'common' ? rewardVal : 0,
      ticketReward: cat === 'common' ? rewardVal : 0,
      rewardCoins: cat === 'simple' ? rewardVal : 0,
      reward: cat === 'simple' ? rewardVal : 0,
      coins: cat === 'simple' ? rewardVal : 0,
      rewardStars: ['premium', 'pro', 'ultra'].includes(cat) ? rewardVal : 0,
      rewardBronzeCoins: cat === 'quiz' ? rewardVal : 0,
      bronzeReward: cat === 'quiz' ? rewardVal : 0,
      rewardSilverCoins: (cat === 'story' || cat === 'video') ? rewardVal : 0,
      silverReward: (cat === 'story' || cat === 'video') ? rewardVal : 0,
      rewardDiamonds: cat === 'diamond' ? rewardVal : 0,
      diamondReward: cat === 'diamond' ? rewardVal : 0,
      timer: cat === 'quiz' ? 300 : 0,
      timerSeconds: cat === 'quiz' ? 300 : 0,
      timerDuration: cat === 'quiz' ? 300 : 0,
      countdownSeconds: cat === 'quiz' ? 300 : 0,
      active: true,
      createdAt: now,
      updatedAt: now
    };
    if (cat === 'quiz') {
      taskObj.mcqQuestions = [];
      taskObj.questions = [];
    }
    createdBulk.push(taskObj);
  }
  tasksData.unshift(...createdBulk);
  const searchEl = document.getElementById('adminTaskSearch');
  if (searchEl) searchEl.value = '';
  currentAdminLevelFilter = 'all';

  saveTasksAndSync();
  closeCategoryTaskPopup();
  openAdminTaskCategoryPage(cat);
  showToast(`🚀 Added ${total} ${cfg.title.replace('Add ', '')}(s) with Popup & Verify Codes!`);
}

window.syncUniversalBulkCategoryUI = syncUniversalBulkCategoryUI;
window.openUniversalBulkTaskPopup = openUniversalBulkTaskPopup;
window.autoFillUniversalBulkCodes = autoFillUniversalBulkCodes;
window.updateUniversalBulkSummary = updateUniversalBulkSummary;
window.handleSaveUniversalBulkTasks = handleSaveUniversalBulkTasks;

/**
 * Open Slide-up modal to EDIT an individual task in the active category
 * @param {string} taskId
 */
function openEditCategoryTaskPopup(taskId) {
  const overlay = document.getElementById('adminCategoryTaskModalOverlay');
  if (!overlay) return;

  const task = tasksData.find(t => t.id === taskId);
  if (!task) return;

  let cat = normalizeAdminTaskCategory(task.category || currentAdminCategoryTab, task);
  currentAdminCategoryTab = cat;

  const heading = document.getElementById('slideUpModalHeading');
  const icon = document.getElementById('slideUpModalIcon');

  const metaEdit = {
    common: { icon: '📋', name: `Edit Common Task: ${task.title || 'Webtask'}` },
    simple: { icon: '🪙', name: `Edit Coin Task: ${task.title || 'Webtask'}` },
    premium: { icon: '⭐', name: `Edit Star Task: ${task.title || 'Webtask'}` },
    pro: { icon: '💎', name: `Edit Pro Package: ${task.title || 'Webtask'}` },
    ultra: { icon: '⚡', name: `Edit Ultra Task: ${task.title || 'Webtask'}` },
    quiz: { icon: '🧠', name: `Edit Quiz Task: ${task.title || 'Trivia'}` },
    diamond: { icon: '💎', name: `Edit Diamond Task: ${task.title || 'Webtask'}` },
    story: { icon: '🎧', name: `Edit Story Task (Audio): ${task.title || 'Story'}` },
    video: { icon: '🎬', name: `Edit Video Task: ${task.title || 'Video'}` },
    ultra_pro: { icon: '👑', name: `Edit Ultra Pro Task: ${task.title || 'Ultra Pro'}` }
  };

  if (heading) heading.textContent = metaEdit[cat]?.name || `Edit: ${task.title || 'Task'}`;
  if (icon) icon.textContent = metaEdit[cat]?.icon || '✏️';

  setSharedPopupLinkSettings(null);

  // Display only matching form inside slide-up modal
  ['popupFormCommon', 'popupFormCoin', 'popupFormStar', 'popupFormPro', 'popupFormUltra', 'popupFormQuiz', 'popupFormDiamond', 'popupFormStory', 'popupFormVideo', 'popupFormUltraPro'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });

  const formMap = {
    common: 'popupFormCommon',
    simple: 'popupFormCoin',
    premium: 'popupFormStar',
    pro: 'popupFormPro',
    ultra: 'popupFormUltra',
    quiz: 'popupFormQuiz',
    diamond: 'popupFormDiamond',
    story: 'popupFormStory',
    video: 'popupFormVideo',
    ultra_pro: 'popupFormUltraPro'
  };

  const sharedWrap = document.getElementById('popupSharedPopupLinkWrap');
  if (sharedWrap) sharedWrap.style.display = 'block';
  const bulkEl = document.getElementById('popupFormUniversalBulk');
  if (bulkEl) bulkEl.style.display = 'none';
  setSharedPopupLinkSettings(task);

  const activeForm = document.getElementById(formMap[cat]);
  if (activeForm) activeForm.style.display = 'block';

  // Populate task selector dropdown for easy switching between tasks in this category
  const selectorRow = document.getElementById('slideUpEditTaskSelectorRow');
  const selectorDropdown = document.getElementById('slideUpTaskSelectDropdown');
  if (selectorRow && selectorDropdown) {
    const catTasks = filterTasksForAdminCat(cat);

    if (catTasks.length > 1) {
      selectorRow.style.display = 'block';
      selectorDropdown.innerHTML = catTasks.map(t => 
        `<option value="${t.id}" ${t.id === taskId ? 'selected' : ''}>${escapeHtml(t.title || 'Webtask')}${!['common','pro','ultra','quiz','diamond','story','video','ultra_pro'].includes(cat) ? ` (Level ${t.level || 1})` : ''}</option>`
      ).join('');
    } else {
      selectorRow.style.display = 'none';
    }
  }

  // Load task data into the active category form
  loadTaskIntoSlideUpForm(taskId);

  if (_slideUpCloseTimer) { clearTimeout(_slideUpCloseTimer); _slideUpCloseTimer = null; }
  const card = overlay.querySelector('.admin-slideup-modal-card');
  if (card) card.classList.remove('closing');
  overlay.classList.add('open');
  overlay.style.display = 'flex';
}
window.openEditCategoryTaskPopup = openEditCategoryTaskPopup;

function formatEditorDatetimeLocal(ts) {
  if (!ts) return '';
  const d = new Date(Number(ts) || ts);
  if (isNaN(d.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/**
 * Open Full-Page Multi-Task Editor showing ALL category tabs and ALL task fields
 */
function openAdminAllTasksEditorPage(catArg) {
  const cat = normalizeAdminTaskCategory(catArg || currentAdminCategoryTab || 'common');
  currentAdminCategoryTab = cat;
  currentAdminTaskCategoryFilter = cat;

  setAdminTaskSubPageMode('editor', cat);

  const meta = ADMIN_CATEGORY_META[cat] || ADMIN_CATEGORY_META.common;
  const iconEl = document.getElementById('allTasksEditorHeaderIcon');
  const titleEl = document.getElementById('allTasksEditorHeaderTitle');
  const topBar = document.getElementById('adminAllEditorTopBar');
  if (iconEl) iconEl.textContent = meta.icon;
  if (titleEl) {
    titleEl.textContent = meta.editorTitle || 'Task Editor';
    titleEl.style.color = meta.color;
  }
  if (topBar) topBar.style.borderColor = meta.border;

  renderAdminCategorySwitchTabs('adminEditorCategoryTabs', cat, 'openAdminAllTasksEditorPage');
  syncBatchEditPanelForCategory(cat);

  const listEl = document.getElementById('adminAllTasksEditorList');
  const catTasks = filterTasksForAdminCat(cat);
  renderAdminCatProgressBanner(cat, catTasks, 'adminEditorProgressBanner');
  if (!listEl) return;

  if (catTasks.length === 0) {
    listEl.innerHTML = `
      <div style="text-align:center;padding:2rem 1rem;background:#0a1738;border-radius:14px;border:1px dashed rgba(56,189,248,0.35);color:#94a3b8;">
        <div style="font-size:2rem;margin-bottom:0.4rem;">${meta.icon}</div>
        <div style="font-weight:800;color:#ffffff;margin-bottom:0.25rem;">No ${meta.shortName} Tasks Found</div>
        <div style="font-size:0.75rem;color:#94a3b8;margin-bottom:0.75rem;">Click "⚡ Bulk Add" above to publish new ${meta.shortName} tasks right from this editor.</div>
        <button type="button" class="btn-card-action" onclick="openUniversalBulkTaskPopup()">⚡ Bulk Add ${meta.shortName}</button>
      </div>`;
    updateBulkEditSelectionBadge();
    return;
  }

  const hasProBundles = cat === 'pro' && catTasks.some(t => !!(t.eventPackId || t.groupId || t.isProBundle));
  if (hasProBundles) {
    const proPackMap = new Map();
    catTasks.forEach((t) => {
      const key = t.eventPackId || t.groupId || t.id;
      if (!proPackMap.has(key)) proPackMap.set(key, []);
      proPackMap.get(key).push(t);
    });
    const proPacks = Array.from(proPackMap.entries());
    listEl.innerHTML = proPacks.map(([packKey, packTasks], packIdx) => {
      const lead = packTasks[0] || {};
      const allPaused = packTasks.every(t => t.active === false);
      const isActive = !allPaused;
      const totalStars = packTasks.length >= 3
        ? packTasks.reduce((s, t) => s + Number(t.rewardStars || 0), 0)
        : Number(lead.rewardStars || 1000);
      const costVal = Number(lead.groupCostAmount !== undefined ? lead.groupCostAmount : (lead.unlockCost !== undefined ? lead.unlockCost : (lead.coinCost || 5000)));
      const costCurr = lead.groupCostCurrency || lead.unlockCurrency || 'coins';
      const slotsHtml = [0, 1, 2].map((slotIdx) => {
        const st = packTasks[slotIdx] || {};
        const stTitle = st.title || `Webtask ${slotIdx + 1}`;
        const stUrl = st.url || st.link || (slotIdx === 0 ? 'https://youtube.com/' : slotIdx === 1 ? 'https://telegram.org/' : 'https://google.com/');
        const stCode = normalizeTaskSecretCode(st.verificationCode || st.code || st.secretCode);
        return `
          <div class="admin-pro-pack-slot" data-pack-slot="${slotIdx}" data-slot-task-id="${escapeHtml(st.id || '')}" style="background:rgba(15,23,42,0.7);border:1px solid rgba(203,213,225,0.2);border-radius:10px;padding:0.5rem;margin-bottom:0.4rem;">
            <div style="font-size:0.68rem;font-weight:900;color:#e2e8f0;margin-bottom:0.35rem;">Task ${slotIdx + 1} of 3</div>
            <div style="display:grid;grid-template-columns:1fr 1.25fr 0.95fr;gap:6px;">
              <div>
                <label style="font-size:0.6rem;color:#94a3b8;">Title *</label>
                <input type="text" data-slot-field="title" class="admin-form-input font-bold" value="${escapeHtml(stTitle)}" style="font-size:0.72rem;padding:4px 6px;">
              </div>
              <div>
                <label style="font-size:0.6rem;color:#94a3b8;">Target URL *</label>
                <input type="url" data-slot-field="url" class="admin-form-input font-mono" value="${escapeHtml(stUrl)}" style="font-size:0.7rem;padding:4px 6px;color:#7dd3fc;">
              </div>
              <div>
                <label style="font-size:0.6rem;color:#94a3b8;">🔑 6-Digit Code</label>
                <div style="display:flex;gap:4px;">
                  <input type="text" maxlength="32" data-slot-field="code" class="admin-form-input font-mono font-bold" value="${escapeHtml(stCode)}" style="font-size:0.72rem;padding:4px 6px;color:#fde047;flex:1;min-width:0;">
                  <button type="button" onclick="generatePackSlotCode(this)" title="Randomize Code" class="btn-ctrl-code" style="padding:2px 6px;">🎲</button>
                </div>
              </div>
            </div>
          </div>`;
      }).join('');

      return `
        <div class="admin-pro-pack-editor-row admin-task-card" data-editor-pack-id="${escapeHtml(packKey)}" style="border-left: 4px solid ${isActive ? meta.color : '#64748b'} !important;">
          <div class="admin-task-view-top" style="margin-bottom:0.45rem;align-items:center;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0;">
              <span style="font-size:0.74rem;font-weight:900;color:${meta.color};background:rgba(203,213,225,0.14);border:1px solid ${meta.border};padding:2px 7px;border-radius:999px;">Package #${packIdx + 1}</span>
              <span style="font-size:0.86rem;font-weight:800;color:#ffffff;">3-Task Pro Bundle</span>
              <span class="count-badge" style="background:rgba(250,204,21,0.16);color:#fde047;border:1px solid rgba(250,204,21,0.4);padding:2px 7px;font-size:0.68rem;">⭐ +${totalStars}</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
              <label style="font-size:0.7rem;font-weight:800;color:${isActive ? '#34d399' : '#94a3b8'};display:flex;align-items:center;gap:4px;cursor:pointer;">
                <input type="checkbox" data-pack-field="active" ${isActive ? 'checked' : ''}> Active 🟢
              </label>
              <button type="button" class="btn-card-action danger" onclick="deleteProPackageFromEditor('${escapeHtml(packKey)}')" style="padding:3px 8px;font-size:0.68rem;min-height:26px;">🗑️</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:0.4rem;">
            <div>
              <label style="font-size:0.64rem;color:#94a3b8;">Unlock Currency</label>
              <select data-pack-field="unlockCurrency" class="admin-form-input" style="font-size:0.72rem;padding:4px 6px;">
                <option value="coins" ${costCurr === 'coins' ? 'selected' : ''}>🪙 Coins</option>
                <option value="tickets" ${costCurr === 'tickets' ? 'selected' : ''}>🎟️ Tickets</option>
                <option value="stars" ${costCurr === 'stars' ? 'selected' : ''}>⭐ Stars</option>
                <option value="diamonds" ${costCurr === 'diamonds' ? 'selected' : ''}>💎 Diamonds</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.64rem;color:#94a3b8;">Package Cost</label>
              <input type="number" min="0" data-pack-field="unlockCost" class="admin-form-input font-bold" value="${costVal}" style="font-size:0.75rem;padding:4px 6px;">
            </div>
            <div>
              <label style="font-size:0.64rem;color:#94a3b8;">Total Bounty (⭐)</label>
              <input type="number" min="0" data-pack-field="rewardStars" class="admin-form-input font-bold" value="${totalStars}" style="font-size:0.75rem;padding:4px 6px;color:#fbbf24;">
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:0.5rem;">
            <div>
              <label style="font-size:0.64rem;color:#94a3b8;">Event Start</label>
              <input type="datetime-local" data-pack-field="eventStartTime" class="admin-form-input font-mono" value="${formatEditorDatetimeLocal(lead.eventStartTime || lead.createdAt)}" style="font-size:0.68rem;padding:4px 6px;">
            </div>
            <div>
              <label style="font-size:0.64rem;color:#94a3b8;">Event End</label>
              <input type="datetime-local" data-pack-field="eventEndTime" class="admin-form-input font-mono" value="${formatEditorDatetimeLocal(lead.eventEndTime || (Date.now() + 86400000))}" style="font-size:0.68rem;padding:4px 6px;">
            </div>
          </div>
          ${slotsHtml}
          <div class="admin-task-actions-bar" style="margin-top:0.35rem;">
            <button type="button" class="btn-card-action btn-task-edit-action" onclick="saveProPackageFromEditor('${escapeHtml(packKey)}')" style="font-size:0.74rem;">💾 Save 3-Task Package ✓</button>
          </div>
        </div>`;
    }).join('');
    updateBulkEditSelectionBadge();
    return;
  }

  const rewardLabel = cat === 'common' ? 'Win Tickets 🎟️'
    : (cat === 'simple') ? 'Win Coins 🪙'
    : (cat === 'diamond') ? 'Win Diamonds 💎'
    : (cat === 'pro') ? 'Win Stars ⭐'
    : (cat === 'ultra_pro') ? 'Credits 💳'
    : 'Win Stars ⭐';
  const showLevelSel = ['simple', 'premium'].includes(cat);

  listEl.innerHTML = catTasks.map((t, idx) => {
    const isActive = t.active !== false;
    const _cfg = (window.TapEmpireUtils && window.TapEmpireUtils.getAppSettings && window.TapEmpireUtils.getAppSettings()) || {};
    const rewardVal = cat === 'common' ? (t.rewardTickets ?? t.ticketReward ?? 50)
      : (cat === 'simple') ? (t.rewardCoins ?? t.reward ?? t.coins ?? 150)
      : (cat === 'story' || cat === 'video') ? 0
      : (cat === 'ultra') ? Math.max(0, parseInt(t.rewardStars ?? '2000', 10) || 0)
      : (cat === 'ultra_pro') ? Math.max(1, parseInt(t.walletCredits ?? t.ultraCreditReward ?? '1', 10) || 1)
      : (cat === 'diamond') ? Math.max(0, parseInt(t.rewardDiamonds ?? t.diamondReward ?? '1', 10) || 0)
      : (cat === 'quiz') ? 0
      : (t.rewardStars ?? (cat === 'pro' ? 1000 : 20));
    const codeVal = String(t.verificationCode || t.code || t.secretCode || '').trim() || '123456';
    const timerVal = Number(t.timerDuration ?? t.timerSeconds ?? t.timer ?? (cat === 'quiz' ? (t.countdownSeconds ?? 300) : 0));
    const defSilverCost = Math.max(0, parseInt((_cfg.storyVideoSilverRule && (_cfg.storyVideoSilverRule.ultraProDefaultSilverCost ?? _cfg.storyVideoSilverRule.ultraProSilverCost)) ?? '5', 10) || 0);
    const defStarDiaCost = Math.max(0, parseInt((_cfg.starUnlock && _cfg.starUnlock.diamondCostPerTask) ?? '1', 10) || 0);
    const costVal = cat === 'ultra'
      ? Math.max(0, parseInt(t.starCost ?? t.unlockCost ?? '1000', 10) || 0)
      : cat === 'premium'
        ? Math.max(0, parseInt(t.diamondCost ?? t.unlockCost ?? defStarDiaCost, 10) || 0)
        : Number(t.unlockCost !== undefined ? t.unlockCost : (cat === 'simple' ? (t.ticketCost ?? 100) : (cat === 'ultra_pro' ? defSilverCost : (t.diamondCost || 0))));
    const costCurr = t.unlockCurrency || (cat === 'simple' ? 'tickets' : (cat === 'premium' ? 'diamonds' : (cat === 'ultra' ? 'stars' : (cat === 'ultra_pro' ? 'silver_coins' : (cat === 'quiz' ? 'bronze_coins' : 'coins')))));
    const curLvl = Number(t.level || 1);
    const quizTargetCommon = Math.max(0, parseInt(t.targetCommonTasks ?? t.commonTarget ?? 0, 10) || 0);
    const quizUnlockCurr = t.unlockCurrency || 'bronze_coins';
    const quizDiamondCost = Math.max(0, parseInt(t.unlockCost ?? t.diamondCost ?? t.bronzeCost ?? 1, 10) || 0);

    const rewardBadge = cat === 'common' ? `🎟️ +${rewardVal}`
      : (cat === 'simple') ? `🪙 +${rewardVal}`
      : (cat === 'ultra') ? `⚡ ${costVal} ⭐ → +${rewardVal} ⭐ • ⏱️ 24h`
      : (cat === 'pro') ? `⭐ +${rewardVal}`
      : (cat === 'diamond') ? `💎 +${rewardVal}`
      : (cat === 'story') ? `🎧 Story • 3+3 → 5 🥈`
      : (cat === 'video') ? `🎬 Video • 3+3 → 5 🥈`
      : (cat === 'ultra_pro') ? `👑 +${rewardVal} Wallet Credit • Cost ${costVal} 🥈`
      : (cat === 'quiz') ? `🧠 Pass +1 • Unlock: ${quizDiamondCost} ${quizUnlockCurr === 'diamonds' ? '💎' : (quizUnlockCurr === 'coins' ? '🪙' : '🥉')}`
      : `⭐ +${rewardVal} • Unlock: 💎 ${costVal}`;

    let middleGridHtml = '';
    if (cat === 'ultra') {
      middleGridHtml = `
        <div style="display:grid;grid-template-columns:0.8fr 0.8fr 1.15fr;gap:6px;margin-bottom:0.4rem;">
          <div>
            <label style="font-size:0.64rem;color:#fde047;">Unlock ⭐</label>
            <input type="number" min="0" data-ed-field="unlockCost" class="admin-form-input font-bold" value="${costVal}" style="font-size:0.75rem;padding:4px 6px;color:#fde047;">
          </div>
          <div>
            <label style="font-size:0.64rem;color:#34d399;">Reward ⭐</label>
            <input type="number" min="0" data-ed-field="reward" class="admin-form-input font-bold" value="${rewardVal}" style="font-size:0.75rem;padding:4px 6px;color:#34d399;">
          </div>
          <div>
            <label style="font-size:0.64rem;color:#94a3b8;">2. Verify Code</label>
            <div style="display:flex;gap:4px;">
              <input type="text" maxlength="32" data-ed-field="code" class="admin-form-input font-mono font-bold" value="${escapeHtml(codeVal)}" style="font-size:0.75rem;padding:4px 6px;color:#fde047;flex:1;min-width:0;">
              <button type="button" onclick="generateEditorRowCode(this)" title="Randomize Code" class="btn-ctrl-code" style="padding:2px 6px;">🎲</button>
            </div>
          </div>
        </div>`;
    } else if (cat === 'premium') {
      middleGridHtml = `
        <div style="display:grid;grid-template-columns:0.85fr 0.85fr 1.15fr;gap:6px;margin-bottom:0.4rem;">
          <div>
            <label style="font-size:0.64rem;color:#94a3b8;">${rewardLabel}</label>
            <input type="number" min="0" data-ed-field="reward" class="admin-form-input font-bold" value="${Number(rewardVal)}" style="font-size:0.75rem;padding:4px 6px;color:#fbbf24;">
          </div>
          <div>
            <label style="font-size:0.64rem;color:#22d3ee;">💎 Unlock Cost</label>
            <input type="number" min="0" data-ed-field="diamondCost" class="admin-form-input font-bold" value="${costVal}" style="font-size:0.75rem;padding:4px 6px;color:#67e8f9;">
          </div>
          <div>
            <label style="font-size:0.64rem;color:#94a3b8;">2. Verify Code</label>
            <div style="display:flex;gap:4px;">
              <input type="text" maxlength="32" data-ed-field="code" class="admin-form-input font-mono font-bold" value="${escapeHtml(codeVal)}" style="font-size:0.75rem;padding:4px 6px;color:#fde047;flex:1;min-width:0;">
              <button type="button" onclick="generateEditorRowCode(this)" title="Randomize Code" class="btn-ctrl-code" style="padding:2px 6px;">🎲</button>
            </div>
          </div>
        </div>`;
    } else if (cat === 'diamond') {
      middleGridHtml = `
        <div style="display:grid;grid-template-columns:1fr 1.15fr;gap:6px;margin-bottom:0.4rem;">
          <div>
            <label style="font-size:0.64rem;color:#22d3ee;">Win 💎 Diamonds</label>
            <input type="number" min="0" data-ed-field="reward" class="admin-form-input font-bold" value="${Number(rewardVal)}" style="font-size:0.75rem;padding:4px 6px;color:#22d3ee;">
          </div>
          <div>
            <label style="font-size:0.64rem;color:#94a3b8;">2. Verify Code</label>
            <div style="display:flex;gap:4px;">
              <input type="text" maxlength="32" data-ed-field="code" class="admin-form-input font-mono font-bold" value="${escapeHtml(codeVal)}" style="font-size:0.75rem;padding:4px 6px;color:#fde047;flex:1;min-width:0;">
              <button type="button" onclick="generateEditorRowCode(this)" title="Randomize Code" class="btn-ctrl-code" style="padding:2px 6px;">🎲</button>
            </div>
          </div>
        </div>`;
    } else if (cat === 'story' || cat === 'video') {
      middleGridHtml = `
        <div style="margin-bottom:0.4rem;">
          <label style="font-size:0.64rem;color:#fde047;">2. Verify Code (6-Digit)</label>
          <div style="display:flex;gap:4px;">
            <input type="text" maxlength="32" data-ed-field="code" class="admin-form-input font-mono font-bold" value="${escapeHtml(codeVal)}" style="font-size:0.75rem;padding:4px 6px;color:#fde047;flex:1;min-width:0;">
            <button type="button" onclick="generateEditorRowCode(this)" title="Randomize Code" class="btn-ctrl-code" style="padding:2px 6px;">🎲</button>
          </div>
        </div>`;
    } else if (cat === 'quiz') {
      middleGridHtml = `
        <div style="display:grid;grid-template-columns:0.85fr 1.15fr;gap:6px;margin-bottom:0.4rem;">
          <div>
            <label style="font-size:0.64rem;color:#94a3b8;">Countdown Timer (s)</label>
            <input type="number" min="10" data-ed-field="timer" class="admin-form-input font-mono" value="${timerVal}" style="font-size:0.75rem;padding:4px 6px;">
          </div>
          <div>
            <label style="font-size:0.64rem;color:#94a3b8;">2. Verify Code</label>
            <div style="display:flex;gap:4px;">
              <input type="text" maxlength="32" data-ed-field="code" class="admin-form-input font-mono font-bold" value="${escapeHtml(codeVal)}" style="font-size:0.75rem;padding:4px 6px;color:#fde047;flex:1;min-width:0;">
              <button type="button" onclick="generateEditorRowCode(this)" title="Randomize Code" class="btn-ctrl-code" style="padding:2px 6px;">🎲</button>
            </div>
          </div>
        </div>`;
    } else {
      middleGridHtml = `
        <div style="display:grid;grid-template-columns:1fr 1.15fr;gap:6px;margin-bottom:0.4rem;">
          <div>
            <label style="font-size:0.64rem;color:#94a3b8;">${rewardLabel}</label>
            <input type="number" min="${cat === 'ultra_pro' ? 1 : 0}" data-ed-field="reward" class="admin-form-input font-bold" value="${Number(rewardVal)}" style="font-size:0.75rem;padding:4px 6px;color:${cat === 'ultra_pro' ? '#e879f9' : '#fbbf24'};">
          </div>
          <div>
            <label style="font-size:0.64rem;color:#94a3b8;">2. Verify Code</label>
            <div style="display:flex;gap:4px;">
              <input type="text" maxlength="32" data-ed-field="code" class="admin-form-input font-mono font-bold" value="${escapeHtml(codeVal)}" style="font-size:0.75rem;padding:4px 6px;color:#fde047;flex:1;min-width:0;">
              <button type="button" onclick="generateEditorRowCode(this)" title="Randomize Code" class="btn-ctrl-code" style="padding:2px 6px;">🎲</button>
            </div>
          </div>
        </div>`;
    }

    return `
      <div class="admin-task-editor-row admin-task-card" data-editor-task-id="${escapeHtml(t.id)}" style="border-left: 4px solid ${isActive ? meta.color : '#64748b'} !important;">
        <div class="admin-task-view-top" style="margin-bottom:0.45rem;align-items:center;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0;">
            <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;" title="Select for Batch Edit">
              <input type="checkbox" class="bulk-ed-select" onchange="updateBulkEditSelectionBadge()" style="accent-color:#fde047;width:15px;height:15px;" />
              <span style="font-size:0.74rem;font-weight:900;color:${meta.color};background:rgba(56,189,248,0.14);border:1px solid ${meta.border};padding:2px 7px;border-radius:999px;">#${idx + 1}</span>
            </label>
            <span style="font-size:0.86rem;font-weight:800;color:#ffffff;">${escapeHtml(t.title || 'Webtask')}</span>
            <span class="count-badge" style="background:rgba(250,204,21,0.16);color:#fde047;border:1px solid rgba(250,204,21,0.4);padding:2px 7px;font-size:0.68rem;">${rewardBadge}</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
            <label style="font-size:0.7rem;font-weight:800;color:#bae6fd;display:flex;align-items:center;gap:4px;cursor:pointer;" title="Show link in user popup with verification code">
              <input type="checkbox" data-ed-field="openInPopup" ${t.openInPopup !== false ? 'checked' : ''}> 🪟 Popup
            </label>
            <label style="font-size:0.7rem;font-weight:800;color:${isActive ? '#34d399' : '#94a3b8'};display:flex;align-items:center;gap:4px;cursor:pointer;">
              <input type="checkbox" data-ed-field="active" ${isActive ? 'checked' : ''}> Active 🟢
            </label>
            <button type="button" class="btn-card-action danger" onclick="deleteTaskFromEditor('${escapeHtml(t.id)}')" style="padding:3px 8px;font-size:0.68rem;min-height:26px;">🗑️</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1.25fr;gap:6px;margin-bottom:0.4rem;">
          <div>
            <label style="font-size:0.64rem;color:#94a3b8;">Task Title *</label>
            <input type="text" data-ed-field="title" class="admin-form-input font-bold" value="${escapeHtml(t.title || 'Webtask')}" style="font-size:0.76rem;padding:5px 8px;">
          </div>
          <div>
            <label style="font-size:0.64rem;color:#94a3b8;">Target URL / Link *</label>
            <input type="url" data-ed-field="url" class="admin-form-input font-mono" value="${escapeHtml(t.url || t.link || '')}" style="font-size:0.72rem;padding:5px 8px;color:#7dd3fc;">
          </div>
        </div>
        <div style="margin-bottom:0.4rem;">
          <label style="font-size:0.64rem;color:#7dd3fc;">1. Popup Code (Shown in User Popup)</label>
          <div style="display:flex;gap:4px;">
            <input type="text" maxlength="32" data-ed-field="popupCode" class="admin-form-input font-mono font-bold" value="${escapeHtml(normalizeTaskSecretCode(t.popupCode || t.popupSecretCode || ''))}" style="font-size:0.75rem;padding:4px 6px;color:#7dd3fc;flex:1;min-width:0;">
            <button type="button" onclick="const inp=this.previousElementSibling;if(inp)inp.value=generateRandomAlnumCode(6);" title="Randomize Popup Code" class="btn-ctrl-code" style="padding:2px 6px;">🎲</button>
          </div>
        </div>
        ${middleGridHtml}
        ${showLevelSel ? `
          <div style="margin-bottom:0.4rem;">
            <label style="font-size:0.64rem;color:#94a3b8;">Level (1-5)</label>
            <select data-ed-field="level" class="admin-form-input" style="font-size:0.72rem;padding:4px 6px;">
              ${[1,2,3,4,5].map(l => `<option value="${l}" ${curLvl === l ? 'selected' : ''}>Level ${l}</option>`).join('')}
            </select>
          </div>
        ` : ''}
        ${cat === 'quiz' ? `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:0.4rem;background:rgba(16,185,129,0.1);border:1px solid rgba(52,211,153,0.35);border-radius:8px;padding:5px 8px;">
            <span style="font-size:0.72rem;font-weight:800;color:#6ee7b7;">📄 MCQ JSON: ${Array.isArray(t.mcqQuestions) ? t.mcqQuestions.length : 0} Question(s)</span>
            <button type="button" class="btn-ctrl-code" onclick="openEditTaskModal('${escapeHtml(t.id)}')" style="padding:3px 8px;font-size:0.7rem;">📝 Edit Quiz &amp; JSON</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:0.4rem;">
            <div>
              <label style="font-size:0.64rem;color:#94a3b8;">Unlock Currency</label>
              <select data-ed-field="unlockCurrency" class="admin-form-input" style="font-size:0.72rem;padding:4px 6px;">
                <option value="bronze_coins" ${quizUnlockCurr === 'bronze_coins' ? 'selected' : ''}>🥉 Bronze Coins</option>
                <option value="diamonds" ${quizUnlockCurr === 'diamonds' ? 'selected' : ''}>💎 Diamonds</option>
                <option value="coins" ${quizUnlockCurr === 'coins' ? 'selected' : ''}>🪙 Coins</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.64rem;color:#fb923c;">Unlock Cost</label>
              <input type="number" min="0" data-ed-field="diamondCost" class="admin-form-input font-bold" value="${quizDiamondCost}" style="font-size:0.74rem;padding:4px 6px;color:#fb923c;">
            </div>
            <div>
              <label style="font-size:0.64rem;color:#94a3b8;">Common Req (0=Off)</label>
              <input type="number" min="0" data-ed-field="targetCommonTasks" class="admin-form-input font-bold" value="${quizTargetCommon}" style="font-size:0.74rem;padding:4px 6px;color:#34d399;">
            </div>
          </div>
        ` : ''}
        ${['simple', 'diamond', 'story', 'video', 'ultra_pro'].includes(cat) ? `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:0.45rem;">
            <div>
              <label style="font-size:0.64rem;color:#94a3b8;">Unlock Currency</label>
              <select data-ed-field="unlockCurrency" class="admin-form-input" style="font-size:0.72rem;padding:4px 6px;">
                <option value="coins" ${costCurr === 'coins' ? 'selected' : ''}>🪙 Coins</option>
                <option value="tickets" ${costCurr === 'tickets' ? 'selected' : ''}>🎟️ Tickets</option>
                <option value="stars" ${costCurr === 'stars' ? 'selected' : ''}>⭐ Stars</option>
                <option value="diamonds" ${costCurr === 'diamonds' ? 'selected' : ''}>💎 Diamonds</option>
                <option value="silver_coins" ${costCurr === 'silver_coins' ? 'selected' : ''}>🥈 Silver Coins</option>
                <option value="bronze_coins" ${costCurr === 'bronze_coins' ? 'selected' : ''}>🥉 Bronze Coins</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.64rem;color:#94a3b8;">Unlock Cost (0=Free)</label>
              <input type="number" min="0" data-ed-field="unlockCost" class="admin-form-input font-bold" value="${costVal}" style="font-size:0.75rem;padding:4px 6px;">
            </div>
          </div>
        ` : ''}
        <div class="admin-task-actions-bar" style="margin-top:0.35rem;">
          <button type="button" class="btn-card-action btn-task-edit-action" onclick="saveSingleTaskFromEditor('${escapeHtml(t.id)}')" style="font-size:0.74rem;">💾 Save Task ✓</button>
        </div>
      </div>
    `;
  }).join('');
  updateBulkEditSelectionBadge();
}

function syncBatchEditPanelForCategory(cat) {
  const c = normalizeAdminTaskCategory(cat || currentAdminCategoryTab || 'common');
  const cfg = getInlineCatConfig(c);
  const rewWrap = document.getElementById('bulkEditRewardWrap');
  const rewLbl = document.getElementById('bulkEditRewardLabel');
  const rewInp = document.getElementById('bulkEditReward');
  if (rewWrap) rewWrap.style.display = cfg.showReward !== false ? 'block' : 'none';
  if (rewLbl) rewLbl.textContent = cfg.showReward !== false ? `Batch ${cfg.rewLabel}` : 'Batch Reward';
  if (rewInp) rewInp.value = '';
}

function updateBulkEditSelectionBadge() {
  const badge = document.getElementById('bulkEditSelectedCountBadge');
  if (!badge) return;
  const all = document.querySelectorAll('#adminAllTasksEditorList .bulk-ed-select');
  const checked = document.querySelectorAll('#adminAllTasksEditorList .bulk-ed-select:checked');
  badge.textContent = checked.length > 0 ? `${checked.length} Selected` : `0 Selected (All ${all.length})`;
}

function toggleSelectAllEditorTasks(checked) {
  const boxes = document.querySelectorAll('#adminAllTasksEditorList .bulk-ed-select');
  boxes.forEach(b => { b.checked = !!checked; });
  updateBulkEditSelectionBadge();
}

function autoFillBatchEditCodes(targetId) {
  const rows = Array.from(document.querySelectorAll('#adminAllTasksEditorList [data-editor-task-id]'));
  const selected = rows.filter(r => r.querySelector('.bulk-ed-select')?.checked);
  const targets = selected.length > 0 ? selected : rows;
  const count = Math.max(targets.length, 5);
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push(generateRandomAlnumCode(6));
  }
  const ta = document.getElementById(targetId);
  if (ta) ta.value = out.join('\n');
  showToast(`🎲 Generated ${count} 6-digit codes for Batch Edit!`);
}

function applyBatchEditsToEditorRows(andSave = false) {
  const cat = normalizeAdminTaskCategory(currentAdminCategoryTab || 'common');
  const cfg = getInlineCatConfig(cat);
  const allRows = Array.from(document.querySelectorAll('#adminAllTasksEditorList [data-editor-task-id]'));
  if (allRows.length === 0) {
    showToast('ℹ️ No tasks in this category to edit.');
    return;
  }
  const selectedRows = allRows.filter(r => r.querySelector('.bulk-ed-select')?.checked);
  const targetRows = selectedRows.length > 0 ? selectedRows : allRows;

  const baseTitle = (document.getElementById('bulkEditTitle')?.value || '').trim();
  const rewRaw = (document.getElementById('bulkEditReward')?.value || '').trim();
  const hasBatchReward = cfg.showReward !== false && rewRaw !== '';
  const batchReward = hasBatchReward ? Math.max(0, parseInt(rewRaw, 10) || 0) : null;
  const urls = getBulkLines('bulkEditUrls');
  const popCodes = getBulkLines('bulkEditPopupCodes');
  const verCodes = getBulkLines('bulkEditVerifyCodes');

  targetRows.forEach((rowEl, idx) => {
    if (baseTitle) {
      const tInp = rowEl.querySelector('[data-ed-field="title"]');
      if (tInp) tInp.value = targetRows.length > 1 ? `${baseTitle} ${idx + 1}` : baseTitle;
    }
    if (hasBatchReward) {
      const rInp = rowEl.querySelector('[data-ed-field="reward"]');
      if (rInp) rInp.value = String(batchReward);
    }
    if (urls.length > 0) {
      const uInp = rowEl.querySelector('[data-ed-field="url"]');
      if (uInp) uInp.value = urls[idx] || urls[urls.length - 1];
    }
    if (popCodes.length > 0) {
      const pInp = rowEl.querySelector('[data-ed-field="popupCode"]');
      if (pInp && popCodes[idx]) pInp.value = normalizeTaskSecretCode(popCodes[idx]);
    }
    if (verCodes.length > 0) {
      const vInp = rowEl.querySelector('[data-ed-field="code"]');
      if (vInp && verCodes[idx]) vInp.value = normalizeTaskSecretCode(verCodes[idx]);
    }
  });

  if (andSave) {
    saveAllTasksFromEditor();
  } else {
    showToast(`⚡ Applied batch edits to ${targetRows.length} task(s)! Click "💾 Save All Edited Tasks ✓" to publish.`);
  }
}

window.syncBatchEditPanelForCategory = syncBatchEditPanelForCategory;
window.updateBulkEditSelectionBadge = updateBulkEditSelectionBadge;
window.toggleSelectAllEditorTasks = toggleSelectAllEditorTasks;
window.autoFillBatchEditCodes = autoFillBatchEditCodes;
window.applyBatchEditsToEditorRows = applyBatchEditsToEditorRows;

function generateEditorRowCode(btnEl) {
  const row = btnEl && btnEl.closest ? btnEl.closest('.admin-task-editor-row') : null;
  const inp = row ? row.querySelector('[data-ed-field="code"]') : null;
  if (inp) inp.value = generateRandomAlnumCode(6);
}

function generatePackSlotCode(btnEl) {
  const slot = btnEl && btnEl.closest ? btnEl.closest('.admin-pro-pack-slot') : null;
  const inp = slot ? slot.querySelector('[data-slot-field="code"]') : null;
  if (inp) inp.value = generateRandomAlnumCode(6);
}

function autoFillEditorRandomCodes() {
  const inputs = document.querySelectorAll('#adminAllTasksEditorList [data-ed-field="code"], #adminAllTasksEditorList [data-slot-field="code"]');
  inputs.forEach((inp) => {
    inp.value = generateRandomAlnumCode(6);
  });
  showToast(`🎲 Generated fresh 6-digit codes for ${inputs.length} task(s)! Click Save All ✓ to apply.`);
}

function toggleAllEditorTasksActive(nextActive) {
  const checks = document.querySelectorAll('#adminAllTasksEditorList [data-ed-field="active"], #adminAllTasksEditorList [data-pack-field="active"]');
  checks.forEach((c) => { c.checked = !!nextActive; });
  showToast(nextActive ? '▶️ All tasks marked Active — click Save All ✓ to apply.' : '⏸️ All tasks marked Paused — click Save All ✓ to apply.');
}

function applyProPackEditorRow(packEl, packKey) {
  if (!packEl) return 0;
  const q = (f) => packEl.querySelector(`[data-pack-field="${f}"]`);
  const groupCostCurrency = q('unlockCurrency')?.value || 'coins';
  const groupCostAmount = Math.max(0, parseInt(q('unlockCost')?.value || '5000', 10) || 0);
  const rewardStars = Math.max(0, parseInt(q('rewardStars')?.value || '1000', 10) || 0);
  const active = q('active') ? !!q('active').checked : true;
  const evStartVal = q('eventStartTime')?.value;
  const evEndVal = q('eventEndTime')?.value;
  const eventStartTime = evStartVal ? new Date(evStartVal).getTime() : Date.now();
  const eventEndTime = evEndVal ? new Date(evEndVal).getTime() : Date.now() + 86400000;
  const timerMinutes = Math.max(1, Math.round((eventEndTime - eventStartTime) / 60000) || 1440);
  const canonicalPackId = String(packKey).startsWith('pack_') ? packKey : `pack_${packKey}`;

  const shared = {
    category: 'pro',
    isEventTask: true,
    eventPackId: canonicalPackId,
    groupId: canonicalPackId,
    groupCostCurrency,
    groupCostAmount,
    unlockCurrency: groupCostCurrency,
    unlockCost: groupCostAmount,
    coinCost: groupCostCurrency === 'coins' ? groupCostAmount : 0,
    ticketCost: groupCostCurrency === 'tickets' ? groupCostAmount : 0,
    starCost: groupCostCurrency === 'stars' ? groupCostAmount : 0,
    diamondCost: groupCostCurrency === 'diamonds' ? groupCostAmount : 0,
    eventStartTime,
    eventEndTime,
    timerMinutes,
    active,
    updatedAt: Date.now()
  };

  const starSplits = [Math.round(rewardStars * 0.25), Math.round(rewardStars * 0.25), Math.max(0, rewardStars - 2 * Math.round(rewardStars * 0.25))];
  const slotEls = packEl.querySelectorAll('.admin-pro-pack-slot');
  let touched = 0;

  slotEls.forEach((slotEl, idx) => {
    const slotId = slotEl.getAttribute('data-slot-task-id');
    const title = (slotEl.querySelector('[data-slot-field="title"]')?.value || '').trim() || `Webtask ${idx + 1}`;
    const url = (slotEl.querySelector('[data-slot-field="url"]')?.value || '').trim() || 'https://google.com/';
    const code = normalizeTaskSecretCode(slotEl.querySelector('[data-slot-field="code"]')?.value);
    const slotRewardStars = starSplits[idx] ?? Math.round(rewardStars / 3);

    const existingIdx = slotId ? tasksData.findIndex(t => String(t.id) === String(slotId)) : -1;
    if (existingIdx !== -1) {
      tasksData[existingIdx] = {
        ...tasksData[existingIdx],
        ...shared,
        title,
        url,
        link: url,
        rewardStars: slotRewardStars,
        secretCode: code,
        verificationCode: code,
        code
      };
    } else {
      tasksData.push({
        ...shared,
        id: `task_pro_${Date.now()}_${idx + 1}`,
        title,
        url,
        link: url,
        rewardStars: slotRewardStars,
        rewardCoins: idx === 2 ? 1000 : 500,
        secretCode: code,
        verificationCode: code,
        code,
        createdAt: Date.now() + idx
      });
    }
    touched++;
  });
  return touched;
}

function saveProPackageFromEditor(packKey) {
  const packEl = document.querySelector(`#adminAllTasksEditorList .admin-pro-pack-editor-row[data-editor-pack-id="${packKey}"]`);
  if (!packEl) return;
  applyProPackEditorRow(packEl, packKey);
  saveTasksAndSync();
  openAdminAllTasksEditorPage('pro');
  showToast('✓ Pro 3-Task Package updated!');
}

function deleteProPackageFromEditor(packKey) {
  if (!confirm('Delete this entire Pro 3-Task Package permanently?')) return;
  tasksData = tasksData.filter(t => String(t.eventPackId || t.groupId || t.id) !== String(packKey));
  saveTasksAndSync();
  openAdminAllTasksEditorPage('pro');
  showToast('🗑️ Pro Package deleted.');
}

function applyEditorRowToTask(rowEl, taskObj, cat) {
  if (!rowEl || !taskObj) return;
  const q = (f) => rowEl.querySelector(`[data-ed-field="${f}"]`);
  const nextTitle = (q('title')?.value || '').trim() || taskObj.title || 'Webtask';
  const nextUrl = (q('url')?.value || '').trim();
  const nextCode = (q('code')?.value || '').trim();
  const nextPopupCode = (q('popupCode')?.value || '').trim();
  const rawRew = parseInt(q('reward')?.value ?? '', 10);
  const nextReward = isNaN(rawRew) ? 0 : Math.max(0, rawRew);
  const rawTimer = parseInt(q('timer')?.value ?? '', 10);
  const nextTimer = isNaN(rawTimer) ? 0 : Math.max(0, rawTimer);
  const nextActive = q('active') ? !!q('active').checked : true;
  const nextOpenInPopup = q('openInPopup') ? !!q('openInPopup').checked : (taskObj.openInPopup !== false);

  taskObj.title = nextTitle;
  if (nextUrl) {
    taskObj.url = nextUrl;
    taskObj.link = nextUrl;
  }
  if (/^[a-zA-Z0-9]{1,32}$/.test(nextCode)) {
    taskObj.verificationCode = nextCode;
    taskObj.code = nextCode;
    taskObj.secretCode = nextCode;
  }
  if (/^[a-zA-Z0-9]{1,32}$/.test(nextPopupCode)) {
    taskObj.popupCode = nextPopupCode;
    taskObj.popupSecretCode = nextPopupCode;
  }
  taskObj.openInPopup = nextOpenInPopup;
  taskObj.popupLinkMode = nextOpenInPopup ? 'popup' : 'external';
  taskObj.active = nextActive;
  taskObj.updatedAt = Date.now();

  if (cat === 'common') {
    taskObj.timer = 0;
    taskObj.timerSeconds = 0;
    taskObj.timerDuration = 0;
    taskObj.rewardTickets = nextReward;
    taskObj.ticketReward = nextReward;
  } else if (cat === 'simple') {
    taskObj.timer = 0;
    taskObj.timerSeconds = 0;
    taskObj.timerDuration = 0;
    taskObj.rewardCoins = nextReward;
    taskObj.reward = nextReward;
    taskObj.coins = nextReward;
  } else if (cat === 'premium') {
    const _cfg = (window.TapEmpireUtils && window.TapEmpireUtils.getAppSettings && window.TapEmpireUtils.getAppSettings()) || {};
    const defDiaCost = Math.max(0, parseInt((_cfg.starUnlock && _cfg.starUnlock.diamondCostPerTask) ?? '1', 10) || 0);
    const rawDCost = parseInt(q('diamondCost')?.value ?? String(defDiaCost), 10);
    const dCost = isNaN(rawDCost) ? defDiaCost : Math.max(0, rawDCost);
    taskObj.rewardStars = nextReward;
    taskObj.unlockCurrency = 'diamonds';
    taskObj.unlockCost = dCost;
    taskObj.diamondCost = dCost;
    taskObj.customDiamondCost = true;
    taskObj.ticketCost = 0;
    taskObj.coinCost = 0;
    taskObj.starCost = 0;
    taskObj.bonusCoins = 0;
    taskObj.rewardCoins = 0;
    taskObj.reward = 0;
    taskObj.coins = 0;
    taskObj.timer = 0;
    taskObj.timerSeconds = 0;
    taskObj.timerDuration = 0;
  } else if (cat === 'ultra') {
    const rawUCost = parseInt(q('unlockCost')?.value ?? '1000', 10);
    const uCost = isNaN(rawUCost) ? 1000 : Math.max(0, rawUCost);
    const uRew = Math.max(0, nextReward || 0);
    taskObj.unlockCurrency = 'stars';
    taskObj.unlockCost = uCost;
    taskObj.starCost = uCost;
    taskObj.coinCost = 0;
    taskObj.ticketCost = 0;
    taskObj.diamondCost = 0;
    taskObj.rewardStars = uRew;
    taskObj.rewardCoins = 0;
    taskObj.walletCredits = 0;
    taskObj.ultraCreditReward = 0;
    taskObj.inrReward = 0;
    taskObj.giftCardType = '';
    taskObj.timer = 0;
    taskObj.timerSeconds = 0;
    taskObj.timerDuration = 0;
    taskObj.ultraDurationSeconds = 86400;
  } else if (cat === 'quiz') {
    const qTimer = Math.max(10, nextTimer || 300);
    const tCommon = Math.max(0, parseInt(q('targetCommonTasks')?.value ?? '0', 10) || 0);
    const qCurr = q('unlockCurrency')?.value || 'bronze_coins';
    const qCost = Math.max(0, parseInt(q('diamondCost')?.value ?? '1', 10) || 0);
    taskObj.timer = qTimer;
    taskObj.timerSeconds = qTimer;
    taskObj.timerDuration = qTimer;
    taskObj.countdownSeconds = qTimer;
    taskObj.rewardCoins = 0;
    taskObj.reward = 0;
    taskObj.coins = 0;
    taskObj.rewardBronzeCoins = Math.max(0, nextReward || 0);
    taskObj.bronzeReward = Math.max(0, nextReward || 0);
    taskObj.targetCommonTasks = tCommon;
    taskObj.commonTarget = tCommon;
    taskObj.unlockCurrency = qCurr;
    taskObj.unlockCost = qCost;
    taskObj.bronzeCost = qCurr === 'bronze_coins' ? qCost : 0;
    taskObj.diamondCost = qCurr === 'diamonds' ? qCost : 0;
    taskObj.coinCost = qCurr === 'coins' ? qCost : 0;
    taskObj.ticketCost = 0;
    taskObj.starCost = 0;
  } else if (cat === 'diamond') {
    const dRew = Math.max(0, nextReward || 0);
    taskObj.timer = 0;
    taskObj.timerSeconds = 0;
    taskObj.timerDuration = 0;
    taskObj.rewardBronzeCoins = 0;
    taskObj.bronzeReward = 0;
    taskObj.rewardDiamonds = dRew;
    taskObj.diamondReward = dRew;
    taskObj.rewardCoins = 0;
    taskObj.rewardStars = 0;
    taskObj.rewardTickets = 0;
  } else if (cat === 'story' || cat === 'video') {
    taskObj.rewardCoins = 0;
    taskObj.reward = 0;
    taskObj.coins = 0;
    taskObj.rewardSilverCoins = Math.max(0, nextReward || 0);
    taskObj.silverReward = Math.max(0, nextReward || 0);
    taskObj.rewardStars = 0;
    taskObj.rewardTickets = 0;
  } else if (cat === 'pro') {
    taskObj.rewardStars = Math.max(0, nextReward || 0);
    taskObj.rewardCoins = 0;
    taskObj.rewardTickets = 0;
  } else if (cat === 'ultra_pro') {
    const wCred = Math.max(1, nextReward || 1);
    taskObj.walletCredits = wCred;
    taskObj.ultraCreditReward = wCred;
  }

  const lvlEl = q('level');
  if (lvlEl) {
    taskObj.level = Math.max(1, Math.min(5, parseInt(lvlEl.value || '1', 10) || 1));
  }

  if (['simple', 'diamond', 'story', 'video', 'ultra_pro'].includes(cat)) {
    const costEl = q('unlockCost');
    const currEl = q('unlockCurrency');
    if (costEl && currEl) {
      const cVal = Math.max(0, parseInt(costEl.value || '0', 10) || 0);
      const cCurr = currEl.value || (cat === 'simple' ? 'tickets' : (cat === 'ultra_pro' ? 'silver_coins' : 'coins'));
      taskObj.unlockCost = cVal;
      taskObj.unlockCurrency = cCurr;
      taskObj.ticketCost = cCurr === 'tickets' ? cVal : 0;
      taskObj.coinCost = cCurr === 'coins' ? cVal : 0;
      taskObj.starCost = cCurr === 'stars' ? cVal : 0;
      taskObj.diamondCost = cCurr === 'diamonds' ? cVal : 0;
      taskObj.silverCost = cCurr === 'silver_coins' ? cVal : 0;
      taskObj.bronzeCost = cCurr === 'bronze_coins' ? cVal : 0;
    }
  }
}

function saveSingleTaskFromEditor(taskId) {
  const cat = currentAdminCategoryTab || 'common';
  const rowEl = document.querySelector(`#adminAllTasksEditorList [data-editor-task-id="${taskId}"]`);
  const taskObj = tasksData.find(t => String(t.id) === String(taskId));
  if (!rowEl || !taskObj) return;
  applyEditorRowToTask(rowEl, taskObj, cat);
  saveTasksAndSync();
  showToast(`✓ Updated "${taskObj.title}"!`);
}

function saveAllTasksFromEditor() {
  const cat = currentAdminCategoryTab || 'common';
  let count = 0;
  const hasProBundles = cat === 'pro' && document.querySelectorAll('#adminAllTasksEditorList .admin-pro-pack-editor-row[data-editor-pack-id]').length > 0;
  if (hasProBundles) {
    const packs = document.querySelectorAll('#adminAllTasksEditorList .admin-pro-pack-editor-row[data-editor-pack-id]');
    packs.forEach((packEl) => {
      const packKey = packEl.getAttribute('data-editor-pack-id');
      if (packKey) count += applyProPackEditorRow(packEl, packKey);
    });
  } else {
    const rows = document.querySelectorAll('#adminAllTasksEditorList [data-editor-task-id]');
    rows.forEach((rowEl) => {
      const id = rowEl.getAttribute('data-editor-task-id');
      const taskObj = tasksData.find(t => String(t.id) === String(id));
      if (taskObj) {
        applyEditorRowToTask(rowEl, taskObj, cat);
        count++;
      }
    });
  }
  saveTasksAndSync();
  showToast(`💾 Saved ${count} task(s) & synced to Firebase!`);
  closeAdminAllTasksEditorPage();
}

function deleteTaskFromEditor(taskId) {
  if (!confirm('Delete this task permanently?')) return;
  tasksData = tasksData.filter(t => String(t.id) !== String(taskId));
  saveTasksAndSync();
  openAdminAllTasksEditorPage(currentAdminCategoryTab || 'common');
  showToast('🗑️ Task deleted.');
}

function closeAdminAllTasksEditorPage() {
  openAdminTaskCategoryPage(currentAdminCategoryTab || 'common');
}

function handleAllEditTaskClick() {
  openAdminAllTasksEditorPage(currentAdminCategoryTab || 'common');
}
window.openAdminAllTasksEditorPage = openAdminAllTasksEditorPage;
window.closeAdminAllTasksEditorPage = closeAdminAllTasksEditorPage;
window.saveSingleTaskFromEditor = saveSingleTaskFromEditor;
window.saveAllTasksFromEditor = saveAllTasksFromEditor;
window.deleteTaskFromEditor = deleteTaskFromEditor;
window.saveProPackageFromEditor = saveProPackageFromEditor;
window.deleteProPackageFromEditor = deleteProPackageFromEditor;
window.generatePackSlotCode = generatePackSlotCode;
window.handleAllEditTaskClick = handleAllEditTaskClick;
window.generateEditorRowCode = generateEditorRowCode;
window.autoFillEditorRandomCodes = autoFillEditorRandomCodes;
window.toggleAllEditorTasksActive = toggleAllEditorTasksActive;

/**
 * Load an existing task's data into the matching category form for editing
 * @param {string} taskId
 */
function loadTaskIntoSlideUpForm(taskId) {
  const task = tasksData.find(t => t.id === taskId);
  if (!task) return;

  const cat = normalizeAdminTaskCategory(currentAdminCategoryTab || task.category, task);
  const currentCode = normalizeTaskSecretCode(task.verificationCode || task.code || task.secretCode);
  const currentTimer = task.timerDuration ?? task.timerSeconds ?? task.timer;

  const formatLocalDtVal = (ts) => {
    if (!ts) return '';
    const d = new Date(ts);
    if (isNaN(d.getTime())) return '';
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  };

  if (cat === 'common') {
    switchPopupCommonMode('single');
    document.getElementById('popupCommonEditId').value = task.id;
    document.getElementById('popupCommonTitle').value = task.title || 'Webtask';
    document.getElementById('popupCommonUrl').value = task.url || task.link || '';
    document.getElementById('popupCommonRewardTickets').value = String(task.rewardTickets ?? task.ticketReward ?? 50);
    document.getElementById('popupCommonCode').value = currentCode;
    document.getElementById('popupCommonActive').checked = (task.active !== false);
    document.getElementById('btnSavePopupCommon').textContent = 'Update Common Task ✓';
  } else if (cat === 'simple') {
    document.getElementById('popupCoinEditId').value = task.id;
    if (document.getElementById('popupCoinLevel')) document.getElementById('popupCoinLevel').value = (task.level || 1).toString();
    document.getElementById('popupCoinTitle').value = task.title || 'Webtask';
    document.getElementById('popupCoinUrl').value = task.url || task.link || '';
    const coinCurr = task.unlockCurrency || (Number(task.coinCost || 0) > 0 ? 'coins' : (Number(task.starCost || 0) > 0 ? 'stars' : (Number(task.diamondCost || 0) > 0 ? 'diamonds' : 'tickets')));
    const coinAmt = task.unlockCost !== undefined ? task.unlockCost : (coinCurr === 'coins' ? task.coinCost : (coinCurr === 'stars' ? task.starCost : (coinCurr === 'diamonds' ? task.diamondCost : (task.ticketCost !== undefined ? task.ticketCost : 100))));
    if (document.getElementById('popupCoinUnlockCurrency')) document.getElementById('popupCoinUnlockCurrency').value = coinCurr;
    document.getElementById('popupCoinTicketCost').value = String(coinAmt ?? 0);
    document.getElementById('popupCoinRewardCoins').value = String(task.rewardCoins ?? task.reward ?? task.coins ?? 150);
    document.getElementById('popupCoinCode').value = currentCode;
    document.getElementById('popupCoinActive').checked = (task.active !== false);
    document.getElementById('btnSavePopupCoin').textContent = 'Update Coin Task ✓';
  } else if (cat === 'premium') {
    document.getElementById('popupStarEditId').value = task.id;
    document.getElementById('popupStarLevel').value = (task.level || 1).toString();
    document.getElementById('popupStarTitle').value = task.title || 'Webtask';
    document.getElementById('popupStarUrl').value = task.url || task.link || '';
    document.getElementById('popupStarRewardStars').value = String(task.rewardStars ?? 20);
    const s = (window.TapEmpireUtils && window.TapEmpireUtils.getAppSettings && window.TapEmpireUtils.getAppSettings()) || {};
    const defDia = Math.max(0, parseInt((s.starUnlock && s.starUnlock.diamondCostPerTask) ?? '1', 10) || 0);
    const dCostVal = task.diamondCost !== undefined ? Number(task.diamondCost) : (task.unlockCost !== undefined ? Number(task.unlockCost) : defDia);
    if (document.getElementById('popupStarDiamondCost')) document.getElementById('popupStarDiamondCost').value = String(Math.max(0, dCostVal));
    document.getElementById('popupStarCode').value = currentCode;
    document.getElementById('popupStarActive').checked = (task.active !== false);
    document.getElementById('btnSavePopupStar').textContent = 'Update Star Task ✓';
  } else if (cat === 'pro') {
    document.getElementById('popupProEditId').value = task.id;
    if (document.getElementById('popupProCostCurrency')) document.getElementById('popupProCostCurrency').value = task.groupCostCurrency || task.unlockCurrency || 'coins';
    document.getElementById('popupProPackageCoinCost').value = String(task.groupCostAmount !== undefined ? task.groupCostAmount : (task.coinCost || 5000));
    const packKey = task.eventPackId || task.groupId;
    const packTasks = packKey ? tasksData.filter(t => t.eventPackId === packKey || t.groupId === packKey) : [task];
    const totalPackStars = packTasks.length >= 3
      ? packTasks.reduce((s, pt) => s + Number(pt.rewardStars || 0), 0)
      : Number(task.rewardStars ?? 1000);
    document.getElementById('popupProRewardStars').value = String(totalPackStars || 1000);
    if (document.getElementById('popupProStartTime') && task.eventStartTime) document.getElementById('popupProStartTime').value = formatLocalDtVal(task.eventStartTime);
    if (document.getElementById('popupProEndTime') && task.eventEndTime) document.getElementById('popupProEndTime').value = formatLocalDtVal(task.eventEndTime);

    const t1 = packTasks[0] || task;
    const t2 = packTasks[1] || {};
    const t3 = packTasks[2] || {};

    document.getElementById('popupProTask1Title').value = t1.title || 'Webtask 1';
    document.getElementById('popupProTask1Url').value = t1.url || t1.link || 'https://youtube.com/';
    document.getElementById('popupProTask1Code').value = normalizeTaskSecretCode(t1.verificationCode || t1.code || '583921');

    document.getElementById('popupProTask2Title').value = t2.title || 'Webtask 2';
    document.getElementById('popupProTask2Url').value = t2.url || t2.link || 'https://telegram.org/';
    document.getElementById('popupProTask2Code').value = normalizeTaskSecretCode(t2.verificationCode || t2.code || '749201');

    document.getElementById('popupProTask3Title').value = t3.title || 'Webtask 3';
    document.getElementById('popupProTask3Url').value = t3.url || t3.link || 'https://google.com/';
    document.getElementById('popupProTask3Code').value = normalizeTaskSecretCode(t3.verificationCode || t3.code || '382910');

    document.getElementById('popupProActive').checked = (task.active !== false);
    document.getElementById('btnSavePopupPro').textContent = 'Update Pro Package ✓';
  } else if (cat === 'ultra') {
    document.getElementById('popupUltraEditId').value = task.id;
    document.getElementById('popupUltraTitle').value = task.title || 'Webtask';
    document.getElementById('popupUltraUrl').value = task.url || task.link || '';
    const uCostEl = document.getElementById('popupUltraStarCost');
    const uRewEl = document.getElementById('popupUltraRewardStars');
    if (uCostEl) { uCostEl.value = String(Math.max(0, parseInt(task.starCost ?? task.unlockCost ?? '1000', 10) || 0)); uCostEl.readOnly = false; }
    if (uRewEl) { uRewEl.value = String(Math.max(0, parseInt(task.rewardStars ?? '2000', 10) || 0)); uRewEl.readOnly = false; }
    document.getElementById('popupUltraCode').value = currentCode;
    document.getElementById('popupUltraActive').checked = (task.active !== false);
    document.getElementById('btnSavePopupUltra').textContent = 'Update Ultra Task ✓';
  } else if (cat === 'quiz') {
    document.getElementById('popupQuizEditId').value = task.id;
    document.getElementById('popupQuizTitle').value = task.title || 'Quiz Mission';
    document.getElementById('popupQuizUrl').value = task.url || task.link || 'https://google.com/';
    document.getElementById('popupQuizCode').value = currentCode;
    if (document.getElementById('popupQuizStartTime')) {
      document.getElementById('popupQuizStartTime').value = formatLocalDtVal(task.startDateTime || task.createdAt || Date.now());
    }
    if (document.getElementById('popupQuizTargetCommon')) {
      document.getElementById('popupQuizTargetCommon').value = String(task.targetCommonTasks ?? task.commonTarget ?? 0);
    }
    if (document.getElementById('popupQuizUnlockCurrency')) {
      document.getElementById('popupQuizUnlockCurrency').value = task.unlockCurrency || 'bronze_coins';
    }
    if (document.getElementById('popupQuizDiamondCost')) {
      document.getElementById('popupQuizDiamondCost').value = String(task.unlockCost ?? task.diamondCost ?? task.bronzeCost ?? 1);
    }
    if (document.getElementById('popupQuizTimer')) {
      document.getElementById('popupQuizTimer').value = String(task.countdownSeconds ?? currentTimer ?? 300);
    }
    if (document.getElementById('popupQuizMcqJson')) {
      const rawArr = (Array.isArray(task.mcqQuestions) && task.mcqQuestions.length > 0)
        ? task.mcqQuestions
        : (Array.isArray(task.questions) ? task.questions : []);
      const mcqs = rawArr.map((item, idx) => normalizeQuizMcqItem(item, idx));
      document.getElementById('popupQuizMcqJson').value = mcqs.length > 0 ? JSON.stringify(mcqs, null, 2) : '';
    }
    if (document.getElementById('popupQuizJsonFile')) {
      document.getElementById('popupQuizJsonFile').value = '';
    }
    syncQuizEditorFromTextarea('popup');
    document.getElementById('popupQuizActive').checked = (task.active !== false);
    document.getElementById('btnSavePopupQuiz').textContent = 'Update Quiz Task ✓';
  } else if (cat === 'diamond') {
    if (document.getElementById('popupDiamondEditId')) document.getElementById('popupDiamondEditId').value = task.id;
    if (document.getElementById('popupDiamondTitle')) document.getElementById('popupDiamondTitle').value = task.title || 'Webtask';
    if (document.getElementById('popupDiamondUrl')) document.getElementById('popupDiamondUrl').value = task.url || task.link || '';
    if (document.getElementById('popupDiamondRewardBronze')) document.getElementById('popupDiamondRewardBronze').value = String(Math.max(0, parseInt(task.rewardBronzeCoins ?? task.bronzeReward ?? 1, 10) || 0));
    if (document.getElementById('popupDiamondReward')) document.getElementById('popupDiamondReward').value = String(Math.max(0, parseInt(task.rewardDiamonds ?? task.diamondReward ?? 1, 10) || 0));
    if (document.getElementById('popupDiamondUnlockCurrency')) document.getElementById('popupDiamondUnlockCurrency').value = task.unlockCurrency || 'coins';
    if (document.getElementById('popupDiamondUnlockCost')) document.getElementById('popupDiamondUnlockCost').value = String(Math.max(0, parseInt(task.unlockCost ?? 0, 10) || 0));
    if (document.getElementById('popupDiamondCode')) document.getElementById('popupDiamondCode').value = currentCode;
    if (document.getElementById('popupDiamondActive')) document.getElementById('popupDiamondActive').checked = (task.active !== false);
    if (document.getElementById('btnSavePopupDiamond')) document.getElementById('btnSavePopupDiamond').textContent = 'Update Diamond Task ✓';
  } else if (cat === 'story') {
    if (document.getElementById('popupStoryEditId')) document.getElementById('popupStoryEditId').value = task.id;
    if (document.getElementById('popupStoryTitle')) document.getElementById('popupStoryTitle').value = task.title || 'Audio Story Mission';
    if (document.getElementById('popupStoryUrl')) document.getElementById('popupStoryUrl').value = task.url || task.link || '';
    if (document.getElementById('popupStoryRewardCoins')) document.getElementById('popupStoryRewardCoins').value = String(Math.max(0, parseInt(task.rewardCoins ?? task.reward ?? 50, 10) || 0));
    if (document.getElementById('popupStoryUnlockCurrency')) document.getElementById('popupStoryUnlockCurrency').value = task.unlockCurrency || 'coins';
    if (document.getElementById('popupStoryUnlockCost')) document.getElementById('popupStoryUnlockCost').value = String(Math.max(0, parseInt(task.unlockCost ?? 0, 10) || 0));
    if (document.getElementById('popupStoryTimer')) document.getElementById('popupStoryTimer').value = String(Math.max(0, parseInt(currentTimer ?? 0, 10) || 0));
    if (document.getElementById('popupStoryCode')) document.getElementById('popupStoryCode').value = currentCode;
    if (document.getElementById('popupStoryActive')) document.getElementById('popupStoryActive').checked = (task.active !== false);
    if (document.getElementById('btnSavePopupStory')) document.getElementById('btnSavePopupStory').textContent = 'Update Story Task ✓';
  } else if (cat === 'video') {
    if (document.getElementById('popupVideoEditId')) document.getElementById('popupVideoEditId').value = task.id;
    if (document.getElementById('popupVideoTitle')) document.getElementById('popupVideoTitle').value = task.title || 'Video Watch Mission';
    if (document.getElementById('popupVideoUrl')) document.getElementById('popupVideoUrl').value = task.url || task.link || '';
    if (document.getElementById('popupVideoRewardCoins')) document.getElementById('popupVideoRewardCoins').value = String(Math.max(0, parseInt(task.rewardCoins ?? task.reward ?? 50, 10) || 0));
    if (document.getElementById('popupVideoUnlockCurrency')) document.getElementById('popupVideoUnlockCurrency').value = task.unlockCurrency || 'coins';
    if (document.getElementById('popupVideoUnlockCost')) document.getElementById('popupVideoUnlockCost').value = String(Math.max(0, parseInt(task.unlockCost ?? 0, 10) || 0));
    if (document.getElementById('popupVideoTimer')) document.getElementById('popupVideoTimer').value = String(Math.max(0, parseInt(currentTimer ?? 0, 10) || 0));
    if (document.getElementById('popupVideoCode')) document.getElementById('popupVideoCode').value = currentCode;
    if (document.getElementById('popupVideoActive')) document.getElementById('popupVideoActive').checked = (task.active !== false);
    if (document.getElementById('btnSavePopupVideo')) document.getElementById('btnSavePopupVideo').textContent = 'Update Video Task ✓';
  } else if (cat === 'ultra_pro') {
    const s = (window.TapEmpireUtils && window.TapEmpireUtils.getAppSettings && window.TapEmpireUtils.getAppSettings()) || {};
    const defSilver = Math.max(0, parseInt((s.storyVideoSilverRule && (s.storyVideoSilverRule.ultraProDefaultSilverCost ?? s.storyVideoSilverRule.ultraProSilverCost)) ?? '5', 10) || 0);
    if (document.getElementById('popupUltraProEditId')) document.getElementById('popupUltraProEditId').value = task.id;
    if (document.getElementById('popupUltraProTitle')) document.getElementById('popupUltraProTitle').value = task.title || 'Ultra Pro Mission';
    if (document.getElementById('popupUltraProUrl')) document.getElementById('popupUltraProUrl').value = task.url || task.link || '';
    if (document.getElementById('popupUltraProUnlockCurrency')) document.getElementById('popupUltraProUnlockCurrency').value = task.unlockCurrency || 'silver_coins';
    if (document.getElementById('popupUltraProSilverCost')) document.getElementById('popupUltraProSilverCost').value = String(Math.max(0, parseInt(task.unlockCost ?? task.silverCost ?? defSilver, 10) || 0));
    if (document.getElementById('popupUltraProWalletCredit')) document.getElementById('popupUltraProWalletCredit').value = String(Math.max(1, parseInt(task.walletCredits ?? task.ultraCreditReward ?? 1, 10) || 1));
    if (document.getElementById('popupUltraProRewardCoins')) document.getElementById('popupUltraProRewardCoins').value = String(Math.max(0, parseInt(task.rewardCoins ?? 0, 10) || 0));
    if (document.getElementById('popupUltraProRewardStars')) document.getElementById('popupUltraProRewardStars').value = String(Math.max(0, parseInt(task.rewardStars ?? 0, 10) || 0));
    if (document.getElementById('popupUltraProCode')) document.getElementById('popupUltraProCode').value = currentCode;
    if (document.getElementById('popupUltraProActive')) document.getElementById('popupUltraProActive').checked = (task.active !== false);
    if (document.getElementById('btnSavePopupUltraPro')) document.getElementById('btnSavePopupUltraPro').textContent = 'Update Ultra Pro Task ✓';
  }

  // Ensure editable cost & reward fields remain editable in Edit Mode
  const costInputs = ['popupCoinTicketCost', 'popupStarDiamondCost', 'popupProPackageCoinCost', 'popupUltraStarCost', 'popupUltraRewardStars', 'popupQuizDiamondCost', 'popupDiamondUnlockCost', 'popupStoryUnlockCost', 'popupVideoUnlockCost', 'popupUltraProSilverCost', 'taskInputTicketCost'];
  costInputs.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.readOnly = false;
      el.style.opacity = '1';
      el.style.cursor = 'text';
      el.title = '';
    }
  });

  // Ensure Target Link and 6-Digit Code are explicitly editable per user instruction
  const linkAndCodeInputs = [
    'popupCommonUrl', 'popupCommonCode',
    'popupCoinUrl', 'popupCoinCode',
    'popupStarUrl', 'popupStarCode',
    'popupProTask1Url', 'popupProTask1Code',
    'popupProTask2Url', 'popupProTask2Code',
    'popupProTask3Url', 'popupProTask3Code',
    'popupUltraUrl', 'popupUltraCode',
    'popupQuizUrl', 'popupQuizCode',
    'popupDiamondUrl', 'popupDiamondCode',
    'popupStoryUrl', 'popupStoryCode',
    'popupVideoUrl', 'popupVideoCode',
    'popupUltraProUrl', 'popupUltraProCode',
    'taskInputUrl', 'taskInputSecret'
  ];
  linkAndCodeInputs.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.readOnly = false;
      el.style.opacity = '1';
      el.style.cursor = 'text';
    }
  });
}
window.loadTaskIntoSlideUpForm = loadTaskIntoSlideUpForm;

function closeCategoryTaskPopup() {
  if (_slideUpCloseTimer) { clearTimeout(_slideUpCloseTimer); _slideUpCloseTimer = null; }
  const overlay = document.getElementById('adminCategoryTaskModalOverlay');
  if (!overlay) return;
  const card = overlay.querySelector('.admin-slideup-modal-card');
  if (card) {
    card.classList.add('closing');
    _slideUpCloseTimer = setTimeout(() => {
      _slideUpCloseTimer = null;
      if (!card.classList.contains('closing')) return;
      overlay.classList.remove('open');
      overlay.style.display = 'none';
      card.classList.remove('closing');
    }, 200);
  } else {
    overlay.classList.remove('open');
    overlay.style.display = 'none';
  }
}
window.closeCategoryTaskPopup = closeCategoryTaskPopup;

function handleSlideUpModalBackdropClick(e) {
  if (e && e.target && e.target.id === 'adminCategoryTaskModalOverlay') {
    closeCategoryTaskPopup();
  }
}
window.handleSlideUpModalBackdropClick = handleSlideUpModalBackdropClick;

function generatePopupSingleCode(targetInputId) {
  const code = generateRandomAlnumCode(6);
  const input = document.getElementById(targetInputId);
  if (input) input.value = code;
  return code;
}
window.generatePopupSingleCode = generatePopupSingleCode;

// -----------------------------------------------------------------------------
// 5. COMMON TASK POPUP LOGIC (MULTIPLE LINKS BULK ADD ONLY IN COMMON)
// -----------------------------------------------------------------------------

function switchPopupCommonMode(mode) {
  const modeInput = document.getElementById('popupCommonCreationMode');
  if (modeInput) modeInput.value = mode;

  const btnSingle = document.getElementById('btnCommonModeSingle');
  const btnBulk = document.getElementById('btnCommonModeBulk');
  const singleUrl = document.getElementById('groupCommonSingleUrl');
  const bulkUrls = document.getElementById('groupCommonBulkUrls');
  const singleCode = document.getElementById('groupCommonSingleCode');
  const bulkCodes = document.getElementById('groupCommonBulkCodes');
  const bulkSummary = document.getElementById('boxCommonBulkSummary');
  const titleLabel = document.getElementById('lblPopupCommonTitle');
  const inputUrl = document.getElementById('popupCommonUrl');
  const inputCode = document.getElementById('popupCommonCode');

  if (mode === 'bulk') {
    btnSingle?.classList.remove('active');
    btnBulk?.classList.add('active');
    if (singleUrl) singleUrl.style.display = 'none';
    if (bulkUrls) bulkUrls.style.display = 'block';
    if (singleCode) singleCode.style.display = 'none';
    if (bulkCodes) bulkCodes.style.display = 'block';
    if (bulkSummary) bulkSummary.style.display = 'block';
    if (titleLabel) titleLabel.textContent = 'Base Task Title for All Tasks *';
    if (inputUrl) inputUrl.required = false;
    if (inputCode) inputCode.required = false;
    updatePopupCommonBulkCounter();
  } else {
    btnSingle?.classList.add('active');
    btnBulk?.classList.remove('active');
    if (singleUrl) singleUrl.style.display = 'block';
    if (bulkUrls) bulkUrls.style.display = 'none';
    if (singleCode) singleCode.style.display = 'block';
    if (bulkCodes) bulkCodes.style.display = 'none';
    if (bulkSummary) bulkSummary.style.display = 'none';
    if (titleLabel) titleLabel.textContent = 'Task Title *';
    if (inputUrl) inputUrl.required = true;
    const saveBtn = document.getElementById('btnSavePopupCommon');
    if (saveBtn) saveBtn.textContent = 'Save Common Task ✓';
  }
}
window.switchPopupCommonMode = switchPopupCommonMode;

function updatePopupCommonBulkCounter() {
  const rawUrls = document.getElementById('popupCommonBulkUrls')?.value || '';
  const urls = rawUrls.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
  const rawCodes = document.getElementById('popupCommonBulkCodes')?.value || '';
  const codes = rawCodes.split(/\r?\n/).map(c => c.trim()).filter(c => c.length > 0);

  const badgeUrls = document.getElementById('badgeCommonBulkUrls');
  if (badgeUrls) badgeUrls.textContent = `${urls.length} Link${urls.length === 1 ? '' : 's'}`;

  const badgeCodes = document.getElementById('badgeCommonBulkCodes');
  if (badgeCodes) badgeCodes.textContent = `${codes.length} Code${codes.length === 1 ? '' : 's'}`;

  const rawTkPreview = parseInt(document.getElementById('popupCommonRewardTickets')?.value ?? '50', 10);
  const rewardTkPreview = isNaN(rawTkPreview) ? 50 : Math.max(0, rawTkPreview);
  const summary = document.getElementById('textCommonBulkSummary');
  if (summary) {
    summary.textContent = urls.length > 0
      ? `Ready to create ${urls.length} Common missions with ${codes.length} verification codes (Win: ${rewardTkPreview} Tickets).`
      : 'Paste links above (one per line) to batch create Common Tasks.';
  }

  const saveBtn = document.getElementById('btnSavePopupCommon');
  if (saveBtn && document.getElementById('popupCommonCreationMode')?.value === 'bulk') {
    saveBtn.textContent = urls.length > 1 ? `Save ${urls.length} Common Tasks ✓` : 'Save Common Task ✓';
  }
}
window.updatePopupCommonBulkCounter = updatePopupCommonBulkCounter;

function autoGeneratePopupCommonBulkCodes() {
  const rawUrls = document.getElementById('popupCommonBulkUrls')?.value || '';
  const urls = rawUrls.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
  if (urls.length === 0) {
    showToast('Please paste target URLs first so codes match each link!');
    return;
  }
  const codes = urls.map(() => generateRandomAlnumCode(6));
  const box = document.getElementById('popupCommonBulkCodes');
  if (box) box.value = codes.join('\n');
  updatePopupCommonBulkCounter();
  showToast(`🎲 Generated ${codes.length} matching 6-digit codes!`);
}
window.autoGeneratePopupCommonBulkCodes = autoGeneratePopupCommonBulkCodes;

function handleSavePopupCommonTask(e) {
  e.preventDefault();
  const editId = document.getElementById('popupCommonEditId')?.value;
  const mode = document.getElementById('popupCommonCreationMode')?.value || 'single';
  const title = document.getElementById('popupCommonTitle')?.value.trim() || 'Webtask';
  const rawRewTk = parseInt(document.getElementById('popupCommonRewardTickets')?.value ?? '50', 10);
  const rewardTickets = isNaN(rawRewTk) ? 50 : Math.max(0, rawRewTk);
  const timer = 0;
  const active = document.getElementById('popupCommonActive')?.checked !== false;

  // 1. Edit existing
  if (editId) {
    const url = (document.getElementById('popupCommonUrl')?.value || '').trim() || 'https://google.com/';
    const secretCode = normalizeTaskSecretCode(document.getElementById('popupCommonCode')?.value);
    const idx = tasksData.findIndex(t => t.id === editId);
    if (idx !== -1) {
      tasksData[idx] = {
        ...tasksData[idx],
        title,
        url,
        link: url,
        category: 'common',
        rewardTickets,
        ticketReward: rewardTickets,
        rewardCoins: 0,
        unlockCost: 0,
        unlockCurrency: 'coins',
        ticketCost: 0,
        timer,
        timerSeconds: timer,
        timerDuration: timer,
        secretCode,
        verificationCode: secretCode,
        code: secretCode,
        active,
        updatedAt: Date.now()
      };
    }
    saveTasksAndSync();
    closeCategoryTaskPopup();
    showToast(`Common Task updated! Verification Code: ${secretCode} ✓`);
    return;
  }

  // 2. Bulk creation
  if (mode === 'bulk') {
    const rawUrls = document.getElementById('popupCommonBulkUrls')?.value || '';
    const urls = rawUrls.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
    if (urls.length === 0) {
      showToast('Please paste at least one target link.');
      return;
    }
    const rawCodes = document.getElementById('popupCommonBulkCodes')?.value || '';
    const codes = rawCodes.split(/\r?\n/).map(c => c.trim()).filter(c => c.length > 0);
    const now = Date.now();

    for (let i = 0; i < urls.length; i++) {
      let url = urls[i];
      if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
      const code = normalizeTaskSecretCode(codes[i]);
      tasksData.push({
        id: `task_common_${now}_${i}_${Math.random().toString(36).substring(2, 6)}`,
        title,
        url,
        link: url,
        category: 'common',
        rewardTickets,
        ticketReward: rewardTickets,
        rewardCoins: 0,
        unlockCost: 0,
        unlockCurrency: 'coins',
        ticketCost: 0,
        timer,
        timerSeconds: timer,
        timerDuration: timer,
        secretCode: code,
        verificationCode: code,
        code,
        active,
        createdAt: now + i,
        updatedAt: now
      });
    }
    saveTasksAndSync();
    closeCategoryTaskPopup();
    showToast(`🎉 ${urls.length} Common Tasks created in bulk! ✓`);
    return;
  }

  // 3. Single creation
  const url = (document.getElementById('popupCommonUrl')?.value || '').trim() || 'https://google.com/';
  const secretCode = normalizeTaskSecretCode(document.getElementById('popupCommonCode')?.value);

  tasksData.push({
    id: `task_common_${Date.now()}`,
    title,
    url,
    link: url,
    category: 'common',
    rewardTickets,
    ticketReward: rewardTickets,
    rewardCoins: 0,
    unlockCost: 0,
    unlockCurrency: 'coins',
    ticketCost: 0,
    timer,
    timerSeconds: timer,
    timerDuration: timer,
    secretCode,
    verificationCode: secretCode,
    code: secretCode,
    active,
    createdAt: Date.now(),
    updatedAt: Date.now()
  });
  saveTasksAndSync();
  closeCategoryTaskPopup();
  showToast(`New Common Task published! Code: ${secretCode} 📋`);
}
window.handleSavePopupCommonTask = handleSavePopupCommonTask;

// -----------------------------------------------------------------------------
// 6. COIN TASK POPUP LOGIC (OPEN COST: 100 TICKETS, WINNING: 150 COINS)
// -----------------------------------------------------------------------------

function handleSavePopupCoinTask(e) {
  e.preventDefault();
  const editId = document.getElementById('popupCoinEditId')?.value;
  const taskLevel = parseInt(document.getElementById('popupCoinLevel')?.value || '1', 10) || 1;
  const title = document.getElementById('popupCoinTitle')?.value.trim() || 'Webtask';
  const url = (document.getElementById('popupCoinUrl')?.value || '').trim() || 'https://google.com/';
  const unlockCurrency = document.getElementById('popupCoinUnlockCurrency')?.value || 'tickets';
  const unlockCost = Math.max(0, parseInt(document.getElementById('popupCoinTicketCost')?.value || '0', 10) || 0);
  const ticketCost = unlockCurrency === 'tickets' ? unlockCost : 0;
  const coinCost = unlockCurrency === 'coins' ? unlockCost : 0;
  const starCost = unlockCurrency === 'stars' ? unlockCost : 0;
  const diamondCost = unlockCurrency === 'diamonds' ? unlockCost : 0;
  const rawRewCoins = parseInt(document.getElementById('popupCoinRewardCoins')?.value ?? '150', 10);
  const rewardCoins = isNaN(rawRewCoins) ? 150 : Math.max(0, rawRewCoins);
  const timer = 0;
  const secretCode = normalizeTaskSecretCode(document.getElementById('popupCoinCode')?.value);
  const active = document.getElementById('popupCoinActive')?.checked !== false;

  const basePayload = {
    title,
    url,
    link: url,
    category: 'simple',
    level: taskLevel,
    unlockCurrency,
    unlockCost,
    ticketCost,
    coinCost,
    starCost,
    diamondCost,
    rewardCoins,
    reward: rewardCoins,
    coins: rewardCoins,
    timer,
    timerSeconds: timer,
    timerDuration: timer,
    secretCode,
    verificationCode: secretCode,
    code: secretCode,
    active,
    updatedAt: Date.now()
  };

  if (editId) {
    const idx = tasksData.findIndex(t => t.id === editId);
    if (idx !== -1) {
      tasksData[idx] = { ...tasksData[idx], ...basePayload };
    }
    saveTasksAndSync();
    closeCategoryTaskPopup();
    showToast(`Coin Task updated! Cost: ${unlockCost} ${unlockCurrency}, Code: ${secretCode} 🪙`);
    return;
  }

  tasksData.push({
    id: `task_coin_${Date.now()}`,
    ...basePayload,
    createdAt: Date.now()
  });

  saveTasksAndSync();
  closeCategoryTaskPopup();
  showToast(`New Coin Task published! (Cost: ${unlockCost} ${unlockCurrency}, Win: ${rewardCoins} 🪙, Code: ${secretCode}) ✓`);
}
window.handleSavePopupCoinTask = handleSavePopupCoinTask;

// -----------------------------------------------------------------------------
// 7. STAR TASK POPUP LOGIC (DIAMOND UNLOCK RULE, WINNING: 20 STARS DEFAULT)
// -----------------------------------------------------------------------------

function handleSavePopupStarTask(e) {
  e.preventDefault();
  const editId = document.getElementById('popupStarEditId')?.value;
  const taskLevel = parseInt(document.getElementById('popupStarLevel')?.value || '1', 10) || 1;
  const title = document.getElementById('popupStarTitle')?.value.trim() || 'Webtask';
  const url = (document.getElementById('popupStarUrl')?.value || '').trim() || 'https://google.com/';
  const rawRewStars = parseInt(document.getElementById('popupStarRewardStars')?.value ?? '20', 10);
  const rewardStars = isNaN(rawRewStars) ? 20 : Math.max(0, rawRewStars);
  const s = (window.TapEmpireUtils && window.TapEmpireUtils.getAppSettings && window.TapEmpireUtils.getAppSettings()) || {};
  const globalDiaCost = Math.max(0, parseInt((s.starUnlock && s.starUnlock.diamondCostPerTask) ?? '1', 10) || 0);
  const rawDCost = parseInt(document.getElementById('popupStarDiamondCost')?.value ?? String(globalDiaCost), 10);
  const diamondCost = isNaN(rawDCost) ? globalDiaCost : Math.max(0, rawDCost);
  const secretCode = normalizeTaskSecretCode(document.getElementById('popupStarCode')?.value);
  const active = document.getElementById('popupStarActive')?.checked !== false;

  const starPayload = {
    title,
    url,
    link: url,
    category: 'premium',
    isShopTask: true,
    level: taskLevel,
    unlockCurrency: 'diamonds',
    unlockCost: diamondCost,
    diamondCost,
    customDiamondCost: diamondCost !== globalDiaCost,
    ticketCost: 0,
    coinCost: 0,
    starCost: 0,
    rewardStars,
    rewardCoins: 0,
    bonusCoins: 0,
    reward: 0,
    coins: 0,
    timer: 0,
    timerSeconds: 0,
    timerDuration: 0,
    secretCode,
    verificationCode: secretCode,
    code: secretCode,
    active,
    updatedAt: Date.now()
  };

  if (editId) {
    const idx = tasksData.findIndex(t => t.id === editId);
    if (idx !== -1) {
      tasksData[idx] = { ...tasksData[idx], ...starPayload };
    }
    saveTasksAndSync();
    closeCategoryTaskPopup();
    showToast(`Star Task updated! Unlock: ${diamondCost} 💎, Code: ${secretCode} ⭐`);
    return;
  }

  tasksData.push({
    id: `task_star_${Date.now()}`,
    ...starPayload,
    createdAt: Date.now()
  });

  saveTasksAndSync();
  closeCategoryTaskPopup();
  showToast(`New Star Task published! (Win: ${rewardStars} ⭐, Unlock: ${diamondCost} 💎) ✓`);
}
window.handleSavePopupStarTask = handleSavePopupStarTask;

// -----------------------------------------------------------------------------
// 8. PRO TASK POPUP LOGIC (3-TASK PACKAGE: COST 5000 COINS, WINNING 1000 STARS)
// -----------------------------------------------------------------------------

function setProEventDurationHours(hours) {
  const formatLocalDt = (ms) => {
    const d = new Date(ms);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  };
  const nowMs = Date.now();
  const endMs = nowMs + hours * 3600 * 1000;

  const startInput = document.getElementById('popupProStartTime');
  const endInput = document.getElementById('popupProEndTime');
  if (startInput) startInput.value = formatLocalDt(nowMs);
  if (endInput) endInput.value = formatLocalDt(endMs);

  updateProEventStatusPreview();
}
window.setProEventDurationHours = setProEventDurationHours;

function updateProEventStatusPreview() {
  const startVal = document.getElementById('popupProStartTime')?.value;
  const endVal = document.getElementById('popupProEndTime')?.value;
  const badge = document.getElementById('popupProTimerPreviewBadge');
  const hubTimer = document.getElementById('hubProEventTimerPreview');
  if (!badge) return;

  const now = Date.now();
  const startTime = startVal ? new Date(startVal).getTime() : now;
  const endTime = endVal ? new Date(endVal).getTime() : now + (24 * 3600 * 1000);

  if (startTime > now) {
    const diffHours = Math.ceil((startTime - now) / 3600000);
    badge.textContent = `⏱️ Upcoming in ${diffHours}h`;
    badge.style.color = '#fbbf24';
    if (hubTimer) hubTimer.textContent = `⏱️ Upcoming (${diffHours}h)`;
  } else if (endTime > now) {
    const diffHours = Math.ceil((endTime - now) / 3600000);
    badge.textContent = `⏱️ Active: Ends in ${diffHours}h`;
    badge.style.color = '#34d399';
    if (hubTimer) hubTimer.textContent = `⏱️ Ends in ${diffHours}h`;
  } else {
    badge.textContent = '⏱️ Event Ended';
    badge.style.color = '#ef4444';
    if (hubTimer) hubTimer.textContent = '⏱️ Ended';
  }
}
window.updateProEventStatusPreview = updateProEventStatusPreview;

function handleSavePopupProPackage(e) {
  e.preventDefault();
  const groupCostCurrency = document.getElementById('popupProCostCurrency')?.value || 'coins';
  const groupCostAmount = Math.max(0, parseInt(document.getElementById('popupProPackageCoinCost')?.value || '5000', 10) || 0);
  const rewardStars = Math.max(0, parseInt(document.getElementById('popupProRewardStars')?.value || '1000', 10) || 0);
  const active = document.getElementById('popupProActive')?.checked !== false;

  const startVal = document.getElementById('popupProStartTime')?.value;
  const endVal = document.getElementById('popupProEndTime')?.value;
  const eventStartTime = startVal ? new Date(startVal).getTime() : Date.now();
  const eventEndTime = endVal ? new Date(endVal).getTime() : Date.now() + (24 * 3600 * 1000);
  const timerMinutes = Math.max(1, Math.round((eventEndTime - eventStartTime) / 60000) || 1440);

  const t1Title = document.getElementById('popupProTask1Title')?.value.trim() || 'Webtask 1';
  const t1Url = document.getElementById('popupProTask1Url')?.value.trim() || 'https://youtube.com/';
  const t1Code = document.getElementById('popupProTask1Code')?.value.trim() || '583921';

  const t2Title = document.getElementById('popupProTask2Title')?.value.trim() || 'Webtask 2';
  const t2Url = document.getElementById('popupProTask2Url')?.value.trim() || 'https://telegram.org/';
  const t2Code = document.getElementById('popupProTask2Code')?.value.trim() || '749201';

  const t3Title = document.getElementById('popupProTask3Title')?.value.trim() || 'Webtask 3';
  const t3Url = document.getElementById('popupProTask3Url')?.value.trim() || 'https://google.com/';
  const t3Code = document.getElementById('popupProTask3Code')?.value.trim() || '382910';

  const sharedFields = {
    category: 'pro',
    groupCostCurrency,
    groupCostAmount,
    unlockCurrency: groupCostCurrency,
    unlockCost: groupCostAmount,
    coinCost: groupCostCurrency === 'coins' ? groupCostAmount : 0,
    ticketCost: groupCostCurrency === 'tickets' ? groupCostAmount : 0,
    starCost: groupCostCurrency === 'stars' ? groupCostAmount : 0,
    diamondCost: groupCostCurrency === 'diamonds' ? groupCostAmount : 0,
    eventStartTime,
    eventEndTime,
    timerMinutes,
    active,
    updatedAt: Date.now()
  };

  const editId = document.getElementById('popupProEditId')?.value;
  if (editId) {
    const existing = tasksData.find(t => t.id === editId);
    const isStandalonePro = existing && !existing.eventPackId && !existing.groupId && !existing.isProBundle;
    if (isStandalonePro) {
      const idx = tasksData.findIndex(t => t.id === editId);
      if (idx !== -1) {
        const nextVerify = normalizeTaskSecretCode(t1Code);
        tasksData[idx] = {
          ...tasksData[idx],
          ...sharedFields,
          title: t1Title,
          url: t1Url,
          link: t1Url,
          rewardStars,
          secretCode: nextVerify,
          verificationCode: nextVerify,
          code: nextVerify
        };
      }
      saveTasksAndSync();
      closeCategoryTaskPopup();
      showToast(`🏆 Pro Task updated! +${rewardStars} ⭐ ✓`);
      return;
    }
    const existingPackId = existing?.eventPackId || existing?.groupId || (`pack_${Date.now()}`);
    const packIndices = (existing?.eventPackId || existing?.groupId)
      ? tasksData.map((t, i) => ((t.eventPackId === existingPackId || t.groupId === existingPackId) ? i : -1)).filter(i => i !== -1)
      : [tasksData.findIndex(t => t.id === editId)].filter(i => i !== -1);

    const star1 = Math.round(rewardStars * 0.25);
    const star2 = Math.round(rewardStars * 0.25);
    const star3 = Math.max(0, rewardStars - star1 - star2);
    const defs = [
      { title: t1Title, url: t1Url, code: t1Code, rewardStars: star1, rewardCoins: 500 },
      { title: t2Title, url: t2Url, code: t2Code, rewardStars: star2, rewardCoins: 500 },
      { title: t3Title, url: t3Url, code: t3Code, rewardStars: star3, rewardCoins: 1000 }
    ];
    defs.forEach((d, idx) => {
      if (idx < packIndices.length) {
        const i = packIndices[idx];
        tasksData[i] = { ...tasksData[i], ...sharedFields, isEventTask: true, eventPackId: existingPackId, groupId: existingPackId, title: d.title, url: d.url, link: d.url, rewardStars: d.rewardStars, secretCode: d.code, verificationCode: d.code, code: d.code };
      } else {
        tasksData.push({ ...sharedFields, id: `task_pro_${Date.now()}_${idx + 1}`, title: d.title, url: d.url, link: d.url, isEventTask: true, eventPackId: existingPackId, groupId: existingPackId, rewardStars: d.rewardStars, rewardCoins: d.rewardCoins, secretCode: d.code, verificationCode: d.code, code: d.code, createdAt: Date.now() + idx });
      }
    });
    saveTasksAndSync();
    if (window.TapEmpireUtils && typeof window.TapEmpireUtils.saveAppSettingsToCloud === 'function') {
      window.TapEmpireUtils.saveAppSettingsToCloud({ proGroup: { costAmount: groupCostAmount, costCurrency: groupCostCurrency, timerMinutes, active } }).catch(() => {});
    }
    closeCategoryTaskPopup();
    showToast(`🏆 Pro 3-Task Package updated! Cost: ${groupCostAmount.toLocaleString()} ${groupCostCurrency} ✓`);
    return;
  }

  const packId = 'pack_' + Date.now();
  const sub1 = { ...sharedFields, id: `task_pro_${Date.now()}_1`, title: t1Title, url: t1Url, link: t1Url, isEventTask: true, eventPackId: packId, groupId: packId, rewardStars: Math.round(rewardStars * 0.25), rewardCoins: 500, secretCode: t1Code, verificationCode: t1Code, code: t1Code, createdAt: Date.now() };
  const sub2 = { ...sharedFields, id: `task_pro_${Date.now()}_2`, title: t2Title, url: t2Url, link: t2Url, isEventTask: true, eventPackId: packId, groupId: packId, rewardStars: Math.round(rewardStars * 0.25), rewardCoins: 500, secretCode: t2Code, verificationCode: t2Code, code: t2Code, createdAt: Date.now() + 1 };
  const sub3 = { ...sharedFields, id: `task_pro_${Date.now()}_3`, title: t3Title, url: t3Url, link: t3Url, isEventTask: true, eventPackId: packId, groupId: packId, rewardStars: Math.round(rewardStars * 0.5), rewardCoins: 1000, secretCode: t3Code, verificationCode: t3Code, code: t3Code, createdAt: Date.now() + 2 };

  tasksData.unshift(sub1, sub2, sub3);
  saveTasksAndSync();
  if (window.TapEmpireUtils && typeof window.TapEmpireUtils.saveAppSettingsToCloud === 'function') {
    window.TapEmpireUtils.saveAppSettingsToCloud({ proGroup: { costAmount: groupCostAmount, costCurrency: groupCostCurrency, timerMinutes, active } }).catch(() => {});
  }
  closeCategoryTaskPopup();
  showToast(`🏆 Pro 3-Task Group published! Cost: ${groupCostAmount.toLocaleString()} ${groupCostCurrency} ✓`);
}
window.handleSavePopupProPackage = handleSavePopupProPackage;

// -----------------------------------------------------------------------------
// 9. ULTRA TASK POPUP LOGIC (FIXED 1,000 STAR UNLOCK • 2,000 STAR REWARD • 24H)
// -----------------------------------------------------------------------------

function handleUltraPriceCalc() {}
window.handleUltraPriceCalc = handleUltraPriceCalc;

function handleSavePopupUltraTask(e) {
  e.preventDefault();
  const editId = document.getElementById('popupUltraEditId')?.value;
  const title = document.getElementById('popupUltraTitle')?.value.trim() || 'Webtask';
  const url = (document.getElementById('popupUltraUrl')?.value || '').trim() || 'https://google.com/';
  const rawCost = parseInt(document.getElementById('popupUltraStarCost')?.value ?? '1000', 10);
  const starCost = isNaN(rawCost) ? 1000 : Math.max(0, rawCost);
  const rawRew = parseInt(document.getElementById('popupUltraRewardStars')?.value ?? '2000', 10);
  const rewardStars = isNaN(rawRew) ? 2000 : Math.max(0, rawRew);
  const secretCode = normalizeTaskSecretCode(document.getElementById('popupUltraCode')?.value);
  const active = document.getElementById('popupUltraActive')?.checked !== false;

  const ultraPayload = {
    title,
    url,
    link: url,
    category: 'ultra',
    unlockCurrency: 'stars',
    unlockCost: starCost,
    starCost,
    coinCost: 0,
    ticketCost: 0,
    diamondCost: 0,
    walletCredits: 0,
    ultraCreditReward: 0,
    inrReward: 0,
    giftCardType: '',
    rewardCoins: 0,
    rewardStars,
    timer: 0,
    timerSeconds: 0,
    timerDuration: 0,
    ultraDurationSeconds: 86400,
    secretCode,
    verificationCode: secretCode,
    code: secretCode,
    active,
    updatedAt: Date.now()
  };

  if (editId) {
    const idx = tasksData.findIndex(t => t.id === editId);
    if (idx !== -1) {
      tasksData[idx] = { ...tasksData[idx], ...ultraPayload };
    }
    saveTasksAndSync();
    closeCategoryTaskPopup();
    showToast(`Ultra Task updated! Unlock: ${starCost} ⭐ → +${rewardStars} ⭐ (24h), Code: ${secretCode} ⚡`);
    return;
  }

  tasksData.push({
    id: `task_ultra_${Date.now()}`,
    ...ultraPayload,
    createdAt: Date.now()
  });

  saveTasksAndSync();
  closeCategoryTaskPopup();
  showToast(`New Ultra Task published! (${starCost} ⭐ → +${rewardStars} ⭐, Code: ${secretCode}) ⚡`);
}
window.handleSavePopupUltraTask = handleSavePopupUltraTask;

// -----------------------------------------------------------------------------
// 9b. QUIZ TASK POPUP LOGIC (UNLOCK WITH BRONZE COINS • +1 PASS LEVEL)
// -----------------------------------------------------------------------------

function handleSavePopupQuizTask(e) {
  e.preventDefault();
  const editId = document.getElementById('popupQuizEditId')?.value;
  const title = document.getElementById('popupQuizTitle')?.value.trim() || 'Quiz Mission';
  const url = (document.getElementById('popupQuizUrl')?.value || '').trim() || 'https://google.com/';
  const secretCode = normalizeTaskSecretCode(document.getElementById('popupQuizCode')?.value);
  const startRaw = document.getElementById('popupQuizStartTime')?.value || '';
  const startMs = startRaw ? new Date(startRaw).getTime() : Date.now();
  const targetCommonTasks = Math.max(0, parseInt(document.getElementById('popupQuizTargetCommon')?.value ?? '0', 10) || 0);
  const unlockCurrency = document.getElementById('popupQuizUnlockCurrency')?.value || 'bronze_coins';
  const unlockCost = Math.max(0, parseInt(document.getElementById('popupQuizDiamondCost')?.value ?? '1', 10) || 0);
  const timerSec = Math.max(10, parseInt(document.getElementById('popupQuizTimer')?.value || '300', 10) || 300);
  const active = document.getElementById('popupQuizActive')?.checked !== false;
  const rawMcqText = document.getElementById('popupQuizMcqJson')?.value || '';
  const parsedMcq = parseQuizMcqJson(rawMcqText);
  if (rawMcqText.trim() && parsedMcq === null) {
    showToast('⚠️ Invalid Quiz MCQ JSON format! Please check your JSON.');
    return;
  }
  const mcqQuestions = parsedMcq || [];

  const quizPayload = {
    title,
    url,
    link: url,
    category: 'quiz',
    startDateTime: startMs,
    rewardCoins: 0,
    reward: 0,
    coins: 0,
    rewardStars: 0,
    rewardTickets: 0,
    targetCommonTasks,
    commonTarget: targetCommonTasks,
    unlockCurrency,
    unlockCost,
    bronzeCost: unlockCurrency === 'bronze_coins' ? unlockCost : 0,
    diamondCost: unlockCurrency === 'diamonds' ? unlockCost : 0,
    coinCost: unlockCurrency === 'coins' ? unlockCost : 0,
    ticketCost: 0,
    starCost: 0,
    timer: timerSec,
    timerSeconds: timerSec,
    timerDuration: timerSec,
    countdownSeconds: timerSec,
    secretCode,
    verificationCode: secretCode,
    code: secretCode,
    mcqQuestions,
    questions: mcqQuestions,
    active,
    updatedAt: Date.now()
  };

  if (editId) {
    const idx = tasksData.findIndex(t => t.id === editId);
    if (idx !== -1) {
      tasksData[idx] = { ...tasksData[idx], ...quizPayload };
    }
    saveTasksAndSync();
    closeCategoryTaskPopup();
    showToast(`🧠 Quiz Task updated! Unlock: ${unlockCost} ${unlockCurrency}`);
    return;
  }

  tasksData.push({
    id: `task_quiz_${Date.now()}`,
    ...quizPayload,
    createdAt: Date.now()
  });

  saveTasksAndSync();
  closeCategoryTaskPopup();
  showToast(`🎉 New Quiz Task published! (Unlock: ${unlockCost} ${unlockCurrency}) 🧠`);
}
window.handleSavePopupQuizTask = handleSavePopupQuizTask;

// -----------------------------------------------------------------------------
// 9c. DIAMOND TASK POPUP LOGIC (WIN BRONZE COINS + DIAMONDS)
// -----------------------------------------------------------------------------

function handleSavePopupDiamondTask(e) {
  e.preventDefault();
  const editId = document.getElementById('popupDiamondEditId')?.value;
  const title = document.getElementById('popupDiamondTitle')?.value.trim() || 'Webtask';
  const url = (document.getElementById('popupDiamondUrl')?.value || '').trim() || 'https://google.com/';
  const rewardBronzeCoins = 0;
  const rewardDiamonds = Math.max(0, parseInt(document.getElementById('popupDiamondReward')?.value ?? '1', 10) || 0);
  const unlockCurrency = document.getElementById('popupDiamondUnlockCurrency')?.value || 'coins';
  const unlockCost = Math.max(0, parseInt(document.getElementById('popupDiamondUnlockCost')?.value || '0', 10) || 0);
  const timer = 0;
  const secretCode = normalizeTaskSecretCode(document.getElementById('popupDiamondCode')?.value);
  const active = document.getElementById('popupDiamondActive')?.checked !== false;

  const diamondPayload = {
    title,
    url,
    link: url,
    category: 'diamond',
    unlockCost,
    unlockCurrency,
    coinCost: unlockCurrency === 'coins' ? unlockCost : 0,
    ticketCost: unlockCurrency === 'tickets' ? unlockCost : 0,
    starCost: unlockCurrency === 'stars' ? unlockCost : 0,
    diamondCost: unlockCurrency === 'diamonds' ? unlockCost : 0,
    rewardBronzeCoins,
    bronzeReward: rewardBronzeCoins,
    rewardDiamonds,
    diamondReward: rewardDiamonds,
    rewardCoins: 0,
    rewardStars: 0,
    rewardTickets: 0,
    timer,
    timerSeconds: timer,
    timerDuration: timer,
    secretCode,
    verificationCode: secretCode,
    code: secretCode,
    active,
    updatedAt: Date.now()
  };

  if (editId) {
    const idx = tasksData.findIndex(t => t.id === editId);
    if (idx !== -1) {
      tasksData[idx] = { ...tasksData[idx], ...diamondPayload };
    }
    saveTasksAndSync();
    closeCategoryTaskPopup();
    showToast(`💎 Diamond Task updated! +${rewardDiamonds} 💎 • Code: ${secretCode}`);
    return;
  }

  tasksData.push({
    id: `task_diamond_${Date.now()}`,
    ...diamondPayload,
    createdAt: Date.now()
  });

  saveTasksAndSync();
  closeCategoryTaskPopup();
  showToast(`💎 New Diamond Task published! (+${rewardDiamonds} 💎 • Code: ${secretCode})`);
}
window.handleSavePopupDiamondTask = handleSavePopupDiamondTask;

// -----------------------------------------------------------------------------
// 9d. STORY (AUDIO), VIDEO & ULTRA PRO TASK POPUP HANDLERS
// -----------------------------------------------------------------------------

function handleSavePopupStoryTask(e) {
  e.preventDefault();
  const editId = document.getElementById('popupStoryEditId')?.value;
  const title = document.getElementById('popupStoryTitle')?.value.trim() || 'Audio Story Mission';
  const url = (document.getElementById('popupStoryUrl')?.value || '').trim() || 'https://google.com/';
  const rewardCoins = 0;
  const unlockCurrency = document.getElementById('popupStoryUnlockCurrency')?.value || 'coins';
  const unlockCost = Math.max(0, parseInt(document.getElementById('popupStoryUnlockCost')?.value || '0', 10) || 0);
  const timer = Math.max(0, parseInt(document.getElementById('popupStoryTimer')?.value || '0', 10) || 0);
  const secretCode = normalizeTaskSecretCode(document.getElementById('popupStoryCode')?.value);
  const active = document.getElementById('popupStoryActive')?.checked !== false;

  const payload = {
    title, url, link: url, category: 'story',
    unlockCost, unlockCurrency,
    coinCost: unlockCurrency === 'coins' ? unlockCost : 0,
    ticketCost: unlockCurrency === 'tickets' ? unlockCost : 0,
    starCost: unlockCurrency === 'stars' ? unlockCost : 0,
    diamondCost: unlockCurrency === 'diamonds' ? unlockCost : 0,
    rewardCoins: 0, reward: 0, coins: 0,
    rewardStars: 0, rewardTickets: 0,
    timer, timerSeconds: timer, timerDuration: timer,
    secretCode, verificationCode: secretCode, code: secretCode,
    active, updatedAt: Date.now()
  };

  if (editId) {
    const idx = tasksData.findIndex(t => t.id === editId);
    if (idx !== -1) tasksData[idx] = { ...tasksData[idx], ...payload };
    saveTasksAndSync();
    closeCategoryTaskPopup();
    showToast(`🎧 Story Task updated! • Code: ${secretCode}`);
    return;
  }

  tasksData.push({ id: `task_story_${Date.now()}`, ...payload, createdAt: Date.now() });
  saveTasksAndSync();
  closeCategoryTaskPopup();
  showToast(`🎧 New Story Task published! (3+3 → Silver Coin)`);
}
window.handleSavePopupStoryTask = handleSavePopupStoryTask;

function handleSavePopupVideoTask(e) {
  e.preventDefault();
  const editId = document.getElementById('popupVideoEditId')?.value;
  const title = document.getElementById('popupVideoTitle')?.value.trim() || 'Video Watch Mission';
  const url = (document.getElementById('popupVideoUrl')?.value || '').trim() || 'https://youtube.com/';
  const rewardCoins = 0;
  const unlockCurrency = document.getElementById('popupVideoUnlockCurrency')?.value || 'coins';
  const unlockCost = Math.max(0, parseInt(document.getElementById('popupVideoUnlockCost')?.value || '0', 10) || 0);
  const timer = Math.max(0, parseInt(document.getElementById('popupVideoTimer')?.value || '0', 10) || 0);
  const secretCode = normalizeTaskSecretCode(document.getElementById('popupVideoCode')?.value);
  const active = document.getElementById('popupVideoActive')?.checked !== false;

  const payload = {
    title, url, link: url, category: 'video',
    unlockCost, unlockCurrency,
    coinCost: unlockCurrency === 'coins' ? unlockCost : 0,
    ticketCost: unlockCurrency === 'tickets' ? unlockCost : 0,
    starCost: unlockCurrency === 'stars' ? unlockCost : 0,
    diamondCost: unlockCurrency === 'diamonds' ? unlockCost : 0,
    rewardCoins: 0, reward: 0, coins: 0,
    rewardStars: 0, rewardTickets: 0,
    timer, timerSeconds: timer, timerDuration: timer,
    secretCode, verificationCode: secretCode, code: secretCode,
    active, updatedAt: Date.now()
  };

  if (editId) {
    const idx = tasksData.findIndex(t => t.id === editId);
    if (idx !== -1) tasksData[idx] = { ...tasksData[idx], ...payload };
    saveTasksAndSync();
    closeCategoryTaskPopup();
    showToast(`🎬 Video Task updated! • Code: ${secretCode}`);
    return;
  }

  tasksData.push({ id: `task_video_${Date.now()}`, ...payload, createdAt: Date.now() });
  saveTasksAndSync();
  closeCategoryTaskPopup();
  showToast(`🎬 New Video Task published! (3+3 → Silver Coin)`);
}
window.handleSavePopupVideoTask = handleSavePopupVideoTask;

function handleSavePopupUltraProTask(e) {
  e.preventDefault();
  const editId = document.getElementById('popupUltraProEditId')?.value;
  const title = document.getElementById('popupUltraProTitle')?.value.trim() || 'Ultra Pro Mission';
  const url = (document.getElementById('popupUltraProUrl')?.value || '').trim() || 'https://google.com/';
  const unlockCurrency = document.getElementById('popupUltraProUnlockCurrency')?.value || 'silver_coins';
  const unlockCost = Math.max(0, parseInt(document.getElementById('popupUltraProSilverCost')?.value ?? '5', 10) || 0);
  const walletCredits = Math.max(1, parseInt(document.getElementById('popupUltraProWalletCredit')?.value || '1', 10) || 1);
  const rewardCoins = Math.max(0, parseInt(document.getElementById('popupUltraProRewardCoins')?.value || '0', 10) || 0);
  const rewardStars = Math.max(0, parseInt(document.getElementById('popupUltraProRewardStars')?.value || '0', 10) || 0);
  const secretCode = normalizeTaskSecretCode(document.getElementById('popupUltraProCode')?.value);
  const active = document.getElementById('popupUltraProActive')?.checked !== false;

  const payload = {
    title, url, link: url, category: 'ultra_pro',
    unlockCurrency, unlockCost,
    silverCost: unlockCurrency === 'silver_coins' ? unlockCost : 0,
    starCost: unlockCurrency === 'stars' ? unlockCost : 0,
    diamondCost: unlockCurrency === 'diamonds' ? unlockCost : 0,
    coinCost: unlockCurrency === 'coins' ? unlockCost : 0,
    ticketCost: 0,
    walletCredits, ultraCreditReward: walletCredits,
    rewardCoins, rewardStars, rewardTickets: 0,
    timer: 0, timerSeconds: 0, timerDuration: 0,
    secretCode, verificationCode: secretCode, code: secretCode,
    active, updatedAt: Date.now()
  };

  if (editId) {
    const idx = tasksData.findIndex(t => t.id === editId);
    if (idx !== -1) tasksData[idx] = { ...tasksData[idx], ...payload };
    saveTasksAndSync();
    closeCategoryTaskPopup();
    showToast(`👑 Ultra Pro Task updated! Cost: ${unlockCost} ${unlockCurrency} • +${walletCredits} Credit`);
    return;
  }

  tasksData.push({ id: `task_ultrapro_${Date.now()}`, ...payload, createdAt: Date.now() });
  saveTasksAndSync();
  closeCategoryTaskPopup();
  showToast(`👑 New Ultra Pro Task published! (+${walletCredits} Wallet Credit, Code: ${secretCode})`);
}
window.handleSavePopupUltraProTask = handleSavePopupUltraProTask;

// -----------------------------------------------------------------------------
// 10. EDITING & RENDERING TASKS LIST
// -----------------------------------------------------------------------------

function openEditTaskModal(taskId) {
  const task = tasksData.find(t => t.id === taskId);
  if (!task) return;

  const cat = normalizeAdminTaskCategory(task.category, task);
  currentAdminCategoryTab = cat;
  openAdminTaskCategoryPage(cat);
  openEditCategoryTaskPopup(taskId);
}
window.openEditTaskModal = openEditTaskModal;

function openCreateTaskModal() {
  openAddCategoryTaskPopup();
}
window.openCreateTaskModal = openCreateTaskModal;

function renderAdminTasksList() {
  const container = document.getElementById('adminTasksList');
  if (!container) return;

  const searchVal = (document.getElementById('adminTaskSearch')?.value || '').toLowerCase().trim();
  let list = filterTasksForAdminCat(currentAdminCategoryTab);

  // Filter by level if selected (Star/Coin only)
  if (currentAdminLevelFilter !== 'all' && !['common', 'pro', 'ultra', 'quiz', 'diamond', 'story', 'video', 'ultra_pro'].includes(currentAdminCategoryTab)) {
    list = list.filter(t => Number(t.level || 1) === currentAdminLevelFilter);
  }

  // Search filter
  if (searchVal) {
    list = list.filter(t => t.title && t.title.toLowerCase().includes(searchVal));
  }

  updateAdminCounters();
  const catHeaderCount = document.getElementById('adminCatPageHeaderCount');
  if (catHeaderCount) {
    if (currentAdminCategoryTab === 'quiz') {
      catHeaderCount.textContent = 'Quiz JSON';
    } else {
      const rawCatCount = filterTasksForAdminCat(currentAdminCategoryTab || 'common').length;
      catHeaderCount.textContent = `${rawCatCount} Task${rawCatCount === 1 ? '' : 's'}`;
    }
  }
  renderAdminCatProgressBanner(currentAdminCategoryTab || 'common', list);

  if (currentAdminCategoryTab === 'quiz') {
    const s = (window.TapEmpireUtils && typeof window.TapEmpireUtils.getAppSettings === 'function')
      ? window.TapEmpireUtils.getAppSettings()
      : {};
    const bank = Array.isArray(s && s.quizBank) ? s.quizBank : [];
    const filteredBank = searchVal
      ? bank.map((q, idx) => ({ q, idx })).filter(x => String((x.q && (x.q.q || x.q.question)) || '').toLowerCase().includes(searchVal))
      : bank.map((q, idx) => ({ q, idx }));
    if (filteredBank.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 1.5rem 1rem; color: #94a3b8; font-size: 0.84rem; background: #0a1738; border-radius: 14px; border: 1px dashed rgba(52, 211, 153, 0.3);">
          <div style="font-size: 1.9rem; margin-bottom: 0.35rem;">🧠</div>
          <div style="font-weight: 800; color: #ffffff; margin-bottom: 0.2rem;">${searchVal ? 'No questions match search' : 'No Quiz Questions Added Yet'}</div>
          <div style="font-size: 0.75rem; color: #64748b;">Paste or upload a JSON file above and click Save Questions ✓.</div>
        </div>`;
      return;
    }
    container.style.display = 'flex';
    container.innerHTML = filteredBank.map(({ q, idx }) => {
      const item = normalizeQuizMcqItem(q, idx);
      const opts = Array.isArray(item.opts) ? item.opts : [];
      const ansIdx = Number(item.ans || 0);
      return `
        <div class="admin-task-card" data-quiz-bank-idx="${idx}" style="border-left: 4px solid #10b981 !important;">
          <div class="admin-task-view-top" style="align-items: flex-start; gap: 8px;">
            <h4 class="admin-task-view-title" style="margin: 0; flex: 1;">${escapeHtml(item.q || '')}</h4>
            <button type="button" class="btn-card-action danger" onclick="deleteQuizBankQuestion(${idx})" title="Delete Question">🗑️ Delete</button>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 5px; margin-top: 0.45rem;">
            ${opts.map((opt, oi) => `
              <div style="padding: 4px 8px; border-radius: 8px; font-size: 0.72rem; font-weight: ${oi === ansIdx ? '900' : '700'}; background: ${oi === ansIdx ? 'rgba(16, 185, 129, 0.2)' : 'rgba(15, 23, 42, 0.65)'}; border: 1px solid ${oi === ansIdx ? 'rgba(52, 211, 153, 0.55)' : 'rgba(148, 163, 184, 0.2)'}; color: ${oi === ansIdx ? '#6ee7b7' : '#cbd5e1'};">
                ${oi === ansIdx ? '✓ ' : ''}${escapeHtml(opt)}
              </div>`).join('')}
          </div>
        </div>`;
    }).join('');
    return;
  }

  if (list.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 1.5rem 1rem; color: #94a3b8; font-size: 0.84rem; background: #0a1738; border-radius: 14px; border: 1px dashed rgba(56, 189, 248, 0.25);">
        <div style="font-size: 1.9rem; margin-bottom: 0.35rem;">📋</div>
        <div style="font-weight: 800; color: #ffffff; margin-bottom: 0.2rem;">${searchVal ? 'No tasks match search' : 'No Tasks in this Category Yet'}</div>
        <div style="font-size: 0.75rem; color: #64748b;">Use the form above to add a task with Popup Code, Verify Code &amp; Reward Win.</div>
      </div>
    `;
    return;
  }

  container.style.display = 'flex';
  const currIconMap = { coins: '🪙', tickets: '🎟️', stars: '⭐', diamonds: '💎', bronze_coins: '🥉', silver_coins: '🥈' };

  const hasProBundles = currentAdminCategoryTab === 'pro' && list.some(t => !!(t.eventPackId || t.groupId || t.isProBundle));
  if (hasProBundles) {
    const packMap = new Map();
    list.forEach(t => {
      const k = t.eventPackId || t.groupId || t.id;
      if (!packMap.has(k)) packMap.set(k, []);
      packMap.get(k).push(t);
    });
    container.innerHTML = Array.from(packMap.entries()).map(([packKey, packTasks], packIdx) => {
      const lead = packTasks[0] || {};
      const isActive = packTasks.some(t => t.active !== false);
      const totalStars = packTasks.length >= 3
        ? packTasks.reduce((s, t) => s + Number(t.rewardStars || 0), 0)
        : Number(lead.rewardStars || 1000);
      const pCost = lead.groupCostAmount !== undefined ? Number(lead.groupCostAmount) : Number(lead.unlockCost !== undefined ? lead.unlockCost : (lead.coinCost || 5000));
      const pCurr = lead.groupCostCurrency || lead.unlockCurrency || 'coins';
      const costLabel = `${pCost.toLocaleString()} ${currIconMap[pCurr] || '🪙'}`;
      const subRows = packTasks.map((st, idx) => {
        const stCode = normalizeTaskSecretCode(st.verificationCode || st.code || st.secretCode);
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 8px;background:rgba(15,23,42,0.55);border:1px solid rgba(52,211,153,0.18);border-radius:8px;margin-top:4px;font-size:0.72rem;">
            <span style="color:#ffffff;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${idx + 1}. ${escapeHtml(st.title || `Webtask ${idx + 1}`)}</span>
            <span class="font-mono" style="color:#7dd3fc;font-size:0.65rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">${escapeHtml(st.url || st.link || '')}</span>
            <span class="font-mono" style="color:#facc15;font-weight:800;white-space:nowrap;">🔑 ${escapeHtml(stCode)}</span>
          </div>`;
      }).join('');
      return `
        <div class="admin-task-card ${isCategoryQuickEditActive ? 'quick-edit-highlight' : ''}" style="border-left: 4px solid ${isActive ? '#34d399' : '#64748b'} !important;">
          <div class="admin-task-view-top" style="align-items: center;">
            <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap; min-width: 0; flex: 1;">
              <h4 class="admin-task-view-title" style="margin: 0;">💎 Pro Package #${packIdx + 1} (${packTasks.length} Tasks)</h4>
              <span style="color: #fbbf24; font-weight: 900; font-size: 0.72rem; background: rgba(250, 204, 21, 0.14); border: 1px solid rgba(250, 204, 21, 0.35); padding: 2px 8px; border-radius: 999px; white-space: nowrap;">⭐ +${totalStars.toLocaleString()} Stars</span>
              <span class="count-badge" style="background: rgba(168, 85, 247, 0.2); color: #c084fc; font-size: 0.66rem; padding: 2px 7px;">Cost: ${costLabel}</span>
            </div>
            <span style="font-size: 0.65rem; font-weight: 800; padding: 3px 8px; border-radius: 999px; white-space: nowrap; background: ${isActive ? 'rgba(52, 211, 153, 0.16)' : 'rgba(148, 163, 184, 0.15)'}; border: 1px solid ${isActive ? 'rgba(52, 211, 153, 0.4)' : 'rgba(148, 163, 184, 0.3)'}; color: ${isActive ? '#34d399' : '#94a3b8'};">
              ${isActive ? 'Active 🟢' : 'Paused ⚪'}
            </span>
          </div>
          ${subRows}
          <div class="admin-task-actions-bar" style="margin-top:0.5rem;">
            <button type="button" class="btn-card-action btn-task-edit-action" onclick="openEditTaskModal('${lead.id}')" title="Edit this 3-task package">✏️ Edit Package</button>
            <button type="button" class="btn-card-action" onclick="toggleProPackageActive('${escapeHtml(packKey)}')" title="Toggle package status">${isActive ? '⏸️ Pause' : '▶️ Play'}</button>
            <button type="button" class="btn-card-action danger" onclick="deleteProPackage('${escapeHtml(packKey)}')" title="Delete package">🗑️ Delete</button>
          </div>
        </div>`;
    }).join('');
    return;
  }

  container.innerHTML = list.map(task => {
    const isActive = task.active !== false;
    const taskCode = task.verificationCode || task.code || task.secretCode || '';

    let catBadge = '📋 Common Task';
    let borderColor = '#38bdf8';
    let rewardLabel = `🎟️ +${task.rewardTickets ?? 50} Tickets`;
    let costLabel = '';
    const normCat = normalizeAdminTaskCategory(task.category, task);
    const showLevel = !['common', 'pro', 'ultra', 'quiz', 'diamond', 'story', 'video', 'ultra_pro'].includes(normCat);

    if (normCat === 'quiz') {
      catBadge = '🧠 Quiz Task';
      borderColor = '#10b981';
      const qRew = Math.max(0, parseInt(task.rewardBronzeCoins ?? task.bronzeReward ?? 1, 10) || 0);
      rewardLabel = `🥉 +${qRew} Bronze`;
      const qCurr = task.unlockCurrency || 'bronze_coins';
      const qCst = Math.max(0, parseInt(task.unlockCost ?? task.diamondCost ?? task.bronzeCost ?? 1, 10) || 0);
      costLabel = `Unlock: ${qCst} ${currIconMap[qCurr] || '🥉 Bronze'}`;
    } else if (normCat === 'ultra') {
      catBadge = '⚡ Ultra Task';
      borderColor = '#d946ef';
      const uRew = Math.max(0, parseInt(task.rewardStars ?? 2000, 10) || 0);
      const uCost = Math.max(0, parseInt(task.starCost ?? task.unlockCost ?? 1000, 10) || 0);
      rewardLabel = `⭐ +${uRew.toLocaleString()} Stars • ⏱️ 24h`;
      costLabel = `Unlock: ${uCost.toLocaleString()} ⭐ Stars`;
    } else if (normCat === 'ultra_pro') {
      catBadge = '👑 Ultra Pro';
      borderColor = '#e879f9';
      const wCred = Math.max(1, parseInt(task.walletCredits ?? task.ultraCreditReward ?? 1, 10) || 1);
      const uCost = Math.max(0, parseInt(task.unlockCost ?? task.silverCost ?? 5, 10) || 0);
      const uCurr = task.unlockCurrency || 'silver_coins';
      rewardLabel = `👑 +${wCred} Wallet Credit`;
      costLabel = uCost > 0 ? `Unlock: ${uCost} ${currIconMap[uCurr] || '🥈'}` : 'Free Entry';
    } else if (normCat === 'story') {
      catBadge = '🎧 Story Task';
      borderColor = '#818cf8';
      const sRew = Math.max(0, parseInt(task.rewardSilverCoins ?? task.silverReward ?? 1, 10) || 0);
      const sCost = Math.max(0, parseInt(task.unlockCost ?? 0, 10) || 0);
      rewardLabel = `🥈 +${sRew} Silver`;
      costLabel = sCost > 0 ? `Cost: ${sCost} ${currIconMap[task.unlockCurrency || 'coins'] || '🪙 Coins'}` : 'Free Audio';
    } else if (normCat === 'video') {
      catBadge = '🎬 Video Task';
      borderColor = '#fb7185';
      const vRew = Math.max(0, parseInt(task.rewardSilverCoins ?? task.silverReward ?? 1, 10) || 0);
      const vCost = Math.max(0, parseInt(task.unlockCost ?? 0, 10) || 0);
      rewardLabel = `🥈 +${vRew} Silver`;
      costLabel = vCost > 0 ? `Cost: ${vCost} ${currIconMap[task.unlockCurrency || 'coins'] || '🪙 Coins'}` : 'Free Video';
    } else if (normCat === 'diamond') {
      catBadge = '💎 Diamond Task';
      borderColor = '#22d3ee';
      const dRew = Math.max(0, parseInt(task.rewardDiamonds ?? task.diamondReward ?? 1, 10) || 0);
      const dCost = Math.max(0, parseInt(task.unlockCost ?? 0, 10) || 0);
      rewardLabel = `💎 +${dRew} Diamonds`;
      costLabel = dCost > 0 ? `Cost: ${dCost} ${currIconMap[task.unlockCurrency || 'coins'] || '🪙 Coins'}` : 'Free Entry';
    } else if (normCat === 'pro') {
      catBadge = '💎 Pro Task';
      borderColor = '#34d399';
      rewardLabel = `⭐ +${task.rewardStars || 1000} Stars`;
      const pCost = task.groupCostAmount !== undefined ? Number(task.groupCostAmount) : Number(task.coinCost || 5000);
      costLabel = `Cost: ${pCost} ${currIconMap[task.groupCostCurrency || task.unlockCurrency || 'coins'] || '🪙 Coins'}`;
    } else if (normCat === 'premium') {
      catBadge = '⭐ Star Task';
      borderColor = '#a855f7';
      rewardLabel = `⭐ +${task.rewardStars ?? 20} Stars`;
      const _cfgS = (window.TapEmpireUtils && window.TapEmpireUtils.getAppSettings && window.TapEmpireUtils.getAppSettings()) || {};
      const _diaDef = Math.max(0, parseInt((_cfgS.starUnlock && _cfgS.starUnlock.diamondCostPerTask) ?? '1', 10) || 0);
      const sCost = task.diamondCost !== undefined ? Number(task.diamondCost) : (task.unlockCost !== undefined ? Number(task.unlockCost) : _diaDef);
      costLabel = `Unlock: ${sCost} 💎 Diamonds`;
    } else if (normCat === 'simple') {
      catBadge = '🪙 Coin Task';
      borderColor = '#fbbf24';
      rewardLabel = `🪙 +${task.rewardCoins ?? 150} Coins`;
      const cCost = task.unlockCost !== undefined ? Number(task.unlockCost) : Number(task.ticketCost !== undefined ? task.ticketCost : 100);
      costLabel = `Cost: ${cCost} ${currIconMap[task.unlockCurrency || 'tickets'] || '🎟️ Tickets'}`;
    }

    const popupCodeVal = normalizeTaskSecretCode(task.popupCode || task.popupSecretCode || taskCode);
    const verifyCodeVal = normalizeTaskSecretCode(taskCode);
    const inlineRewardVal = normCat === 'common'
      ? Math.max(0, parseInt(task.rewardTickets ?? 50, 10) || 0)
      : (normCat === 'simple'
        ? Math.max(0, parseInt(task.rewardCoins ?? task.reward ?? 50, 10) || 0)
        : (['premium', 'pro', 'ultra'].includes(normCat)
          ? Math.max(0, parseInt(task.rewardStars ?? 20, 10) || 0)
          : (normCat === 'diamond'
            ? Math.max(0, parseInt(task.rewardDiamonds ?? task.diamondReward ?? 1, 10) || 0)
            : (normCat === 'quiz'
              ? Math.max(0, parseInt(task.rewardBronzeCoins ?? task.bronzeReward ?? 1, 10) || 0)
              : (['story', 'video'].includes(normCat)
                ? Math.max(0, parseInt(task.rewardSilverCoins ?? task.silverReward ?? 1, 10) || 0)
                : 0)))));
    const showInlineRewardInput = true;
    const inlineRewardLabelTxt = normCat === 'common' ? 'Reward Ticket (🎟️)'
      : (normCat === 'simple' ? 'Reward Coin (🪙)'
      : (normCat === 'diamond' ? 'Reward Diamond (💎)'
      : (normCat === 'pro' ? 'Reward Star Win (⭐)'
      : (normCat === 'quiz' ? 'Reward Bronze Coin (🥉)'
      : (['story', 'video'].includes(normCat) ? 'Reward Silver Coin (🥈)'
      : 'Reward Star (⭐)')))));
    const inlineCfg = getInlineCatConfig(normCat);
    const inlineCostVal = Math.max(0, parseInt(
      task.unlockCost !== undefined ? task.unlockCost
        : (normCat === 'simple' ? (task.ticketCost ?? 100)
          : (normCat === 'premium' ? (task.diamondCost ?? 1)
            : (normCat === 'ultra' ? (task.starCost ?? 1000)
              : (normCat === 'quiz' ? (task.bronzeCost ?? 1) : 0)))), 10) || 0);
    const rawMcqArr = (Array.isArray(task.mcqQuestions) && task.mcqQuestions.length > 0)
      ? task.mcqQuestions
      : (Array.isArray(task.questions) ? task.questions : []);
    const mcqArr = rawMcqArr.map((item, idx) => normalizeQuizMcqItem(item, idx));
    const mcqPreviewHtml = (normCat === 'quiz') ? `
      <div style="margin-top: 0.5rem; background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(52, 211, 153, 0.3); border-radius: 10px; padding: 0.5rem 0.65rem;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
          <span style="font-size:0.72rem;font-weight:800;color:#6ee7b7;">🧠 Quiz MCQs (${mcqArr.length} Question${mcqArr.length === 1 ? '' : 's'})</span>
          <button type="button" class="btn-ctrl-code" onclick="openEditTaskModal('${task.id}')" style="font-size:0.66rem;padding:2px 7px;">✏️ Edit MCQs / JSON</button>
        </div>
        ${mcqArr.length > 0 ? mcqArr.slice(0, 5).map((q, qi) => `
          <div style="font-size:0.7rem;color:#e2e8f0;padding:3px 0;border-top:1px solid rgba(52,211,153,0.15);">
            <b>Q${qi + 1}:</b> ${escapeHtml(q.q || q.question || '')}
            <span style="color:#34d399;font-size:0.66rem;">(Ans: ${escapeHtml((q.opts && q.opts[q.ans]) || ('#' + ((q.ans || 0) + 1)))})</span>
          </div>
        `).join('') + (mcqArr.length > 5 ? `<div style="font-size:0.66rem;color:#94a3b8;margin-top:2px;">+ ${mcqArr.length - 5} more question(s)</div>` : '') : `<div style="font-size:0.68rem;color:#94a3b8;">No MCQs added yet. Click "✏️ Edit MCQs / JSON" or paste/upload JSON above.</div>`}
      </div>
    ` : '';

    return `
      <div class="admin-task-card ${isCategoryQuickEditActive ? 'quick-edit-highlight' : ''}" data-inline-task-id="${escapeHtml(task.id)}" style="border-left: 4px solid ${isActive ? borderColor : '#64748b'} !important;">
        <div class="admin-task-view-top" style="align-items: center;">
          <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap; min-width: 0; flex: 1;">
            <h4 class="admin-task-view-title" style="margin: 0;">${escapeHtml(task.title || 'Webtask')}</h4>
            <span style="color: #fbbf24; font-weight: 900; font-size: 0.72rem; background: rgba(250, 204, 21, 0.14); border: 1px solid rgba(250, 204, 21, 0.35); padding: 2px 8px; border-radius: 999px; white-space: nowrap;">${rewardLabel}</span>
            ${costLabel ? `<span class="count-badge" style="background: rgba(168, 85, 247, 0.2); color: #c084fc; font-size: 0.66rem; padding: 2px 7px;">${costLabel}</span>` : ''}
            ${showLevel ? `<span class="count-badge" style="background: rgba(250, 204, 21, 0.15); color: #facc15; font-size: 0.66rem; padding: 2px 7px;">⭐ Lvl ${task.level || 1}</span>` : ''}
          </div>
          <span style="font-size: 0.65rem; font-weight: 800; padding: 3px 8px; border-radius: 999px; white-space: nowrap; background: ${isActive ? 'rgba(52, 211, 153, 0.16)' : 'rgba(148, 163, 184, 0.15)'}; border: 1px solid ${isActive ? 'rgba(52, 211, 153, 0.4)' : 'rgba(148, 163, 184, 0.3)'}; color: ${isActive ? '#34d399' : '#94a3b8'};">
            ${isActive ? 'Active 🟢' : 'Paused ⚪'}
          </span>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 6px; margin-top: 0.5rem;">
          <div>
            <label style="font-size: 0.62rem; color: #94a3b8; font-weight: 800;">Task Title</label>
            <input type="text" data-inline-field="title" class="admin-form-input font-bold" value="${escapeHtml(task.title || 'Webtask')}" style="font-size: 0.75rem; padding: 5px 8px;" />
          </div>
          <div>
            <label style="font-size: 0.62rem; color: #94a3b8; font-weight: 800;">Target URL</label>
            <input type="url" data-inline-field="url" class="admin-form-input font-mono" value="${escapeHtml(task.url || task.link || '')}" style="font-size: 0.72rem; padding: 5px 8px; color: #7dd3fc;" />
          </div>
          <div>
            <label style="font-size: 0.62rem; color: #7dd3fc; font-weight: 800;">1. Popup Code</label>
            <input type="text" maxlength="32" data-inline-field="popupCode" class="admin-form-input font-mono font-bold" value="${escapeHtml(popupCodeVal)}" style="font-size: 0.75rem; padding: 5px 8px; color: #7dd3fc;" />
          </div>
          <div>
            <label style="font-size: 0.62rem; color: #fde047; font-weight: 800;">2. Verify Code</label>
            <input type="text" maxlength="32" data-inline-field="verifyCode" class="admin-form-input font-mono font-bold" value="${escapeHtml(verifyCodeVal)}" style="font-size: 0.75rem; padding: 5px 8px; color: #fde047;" />
          </div>
          ${showInlineRewardInput ? `
          <div>
            <label style="font-size: 0.62rem; color: #34d399; font-weight: 800;">${inlineRewardLabelTxt}</label>
            <input type="number" min="0" data-inline-field="reward" class="admin-form-input font-bold" value="${inlineRewardVal}" style="font-size: 0.75rem; padding: 5px 8px; color: #34d399;" />
          </div>` : ''}
          ${inlineCfg.showCost ? `
          <div>
            <label style="font-size: 0.62rem; color: #c084fc; font-weight: 800;">${inlineCfg.costLabel}</label>
            <input type="number" min="0" data-inline-field="cost" class="admin-form-input font-bold" value="${inlineCostVal}" style="font-size: 0.75rem; padding: 5px 8px; color: #c084fc;" />
          </div>` : ''}
        </div>

        ${mcqPreviewHtml}

        <div class="admin-task-view-footer" style="margin-top: 0.5rem; padding-top: 0.45rem; gap: 0.45rem;">
          <div class="admin-task-actions-bar" style="width: 100%; justify-content: flex-end;">
            <button type="button" class="btn-card-action success" onclick="saveInlineListTask('${task.id}')" title="Save edits directly">💾 Save</button>
            <button type="button" class="btn-card-action btn-task-edit-action" onclick="openEditTaskModal('${task.id}')" title="Open full popup editor">✏️ Edit</button>
            <button type="button" class="btn-card-action" onclick="toggleTaskActive('${task.id}')" title="Toggle active status">${isActive ? '⏸️ Pause' : '▶️ Play'}</button>
            <button type="button" class="btn-card-action danger" onclick="deleteAdminTask('${task.id}')" title="Delete Mission">🗑️ Delete</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}
window.renderAdminTasksList = renderAdminTasksList;

function handleAdminTaskSearch(val) {
  renderAdminTasksList();
}
window.handleAdminTaskSearch = handleAdminTaskSearch;

// Legacy modal helpers maintained for test backward compatibility
function closeAdminTaskModal() {
  closeCategoryTaskPopup();
}
window.closeAdminTaskModal = closeAdminTaskModal;

function handleTaskModalBackdropClick(e) {
  closeCategoryTaskPopup();
}
window.handleTaskModalBackdropClick = handleTaskModalBackdropClick;

function generateRandomTaskCode() {
  return generateRandomAlnumCode(6);
}
window.generateRandomTaskCode = generateRandomTaskCode;

function switchAdminTaskMode(mode) {
  switchPopupCommonMode(mode);
}
window.switchAdminTaskMode = switchAdminTaskMode;

function updateBulkTaskCounter() {
  updatePopupCommonBulkCounter();
}
window.updateBulkTaskCounter = updateBulkTaskCounter;

function generateRandomSingleCode() {
  return generateRandomAlnumCode(6);
}
window.generateRandomSingleCode = generateRandomSingleCode;

function autoGenerateAllBulkCodes() {
  autoGeneratePopupCommonBulkCodes();
}
window.autoGenerateAllBulkCodes = autoGenerateAllBulkCodes;

function handleAdminTaskCategoryChange(val) {
  openAdminTaskCategoryPage(val);
}
window.handleAdminTaskCategoryChange = handleAdminTaskCategoryChange;

function handleSaveAdminTaskForm(e) {
  e.preventDefault();
  handleSavePopupCommonTask(e);
}
window.handleSaveAdminTaskForm = handleSaveAdminTaskForm;

function toggleTaskActive(taskId) {
  const task = tasksData.find(t => t.id === taskId);
  if (!task) return;
  task.active = (task.active === false);
  saveTasksAndSync();
  showToast(`Mission ${task.active ? 'activated' : 'paused'}.`);
}

function toggleProPackageActive(packKey) {
  const packTasks = tasksData.filter(t => String(t.eventPackId || t.groupId || t.id) === String(packKey));
  if (packTasks.length === 0) return;
  const anyActive = packTasks.some(t => t.active !== false);
  const nextActive = !anyActive;
  packTasks.forEach(t => { t.active = nextActive; t.updatedAt = Date.now(); });
  saveTasksAndSync();
  showToast(`Pro 3-Task Package ${nextActive ? 'activated' : 'paused'}.`);
}
window.toggleProPackageActive = toggleProPackageActive;

function deleteProPackage(packKey) {
  if (!confirm('Are you sure you want to delete this entire Pro 3-Task Package?')) return;
  tasksData = tasksData.filter(t => String(t.eventPackId || t.groupId || t.id) !== String(packKey));
  saveTasksAndSync();
  showToast('Pro Package deleted.');
}
window.deleteProPackage = deleteProPackage;

function deleteAdminTask(taskId) {
  if (!confirm('Are you sure you want to delete this mission?')) return;
  tasksData = tasksData.filter(t => t.id !== taskId);
  saveTasksAndSync();
  showToast('Mission deleted.');
}

function resetPlayerCooldowns() {
  localStorage.removeItem(CLAIMS_STORAGE_KEY);
  localStorage.setItem(SYNC_FLAG_KEY, Date.now().toString());
  if (syncChannel) {
    syncChannel.postMessage({ type: 'CLAIMS_UPDATED', timestamp: Date.now() });
  }
  showToast('🔄 All player mission cooldowns reset! ✓');
}

// Zero demo tasks: always empty until Admin creates real tasks
const CANONICAL_BASIC_DEFAULT_TASKS = [];

function restoreAndRenewAllTasks() {
  if (!confirm("Are you sure you want to restore all basic missions and renew all tasks for all players?\n\nThis will reset all completion records so that both completed and non-completed tasks are refreshed back to active and visible in the app!")) {
    return;
  }

  // 1. Reset all completed task tracking across all storage keys
  localStorage.setItem('task_game_completed_tasks', '{}');
  localStorage.setItem('task_completed_tasks', '{}');
  localStorage.removeItem(CLAIMS_STORAGE_KEY);
  localStorage.removeItem('task_game_claims');
  localStorage.setItem('completed_tasks_count', '0');
  localStorage.setItem('task_game_total_tasks_completed', '0');
  localStorage.setItem('task_pass_total_completed', '0');

  // Reset all balances (coins, stars, tickets) to 0
  localStorage.setItem('task_game_coins', '0');
  localStorage.setItem('user_coins', '0');
  localStorage.setItem('task_game_stars', '0');
  localStorage.setItem('user_stars', '0');
  localStorage.setItem('task_user_tickets', '0');
  localStorage.setItem('user_tickets', '0');
  localStorage.setItem('task_game_tickets', '0');
  if (typeof updateAllDomBalances === 'function') {
    updateAllDomBalances(0, 0, 0);
  }

  // Clear any temporary task open/claim state
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const k = localStorage.key(i);
    if (k && (k.startsWith('task_opened_') || k.startsWith('task_claimed_'))) {
      localStorage.removeItem(k);
    }
  }

  // 2. Renew player claims without injecting any demo tasks
  tasksData = [];
  localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasksData));
  localStorage.setItem('admin_tasks', JSON.stringify(tasksData));

  // 3. Set sync flags
  localStorage.setItem(SYNC_FLAG_KEY, Date.now().toString());
  localStorage.setItem('task_restore_flag', Date.now().toString());

  // 4. Broadcast to other open windows / tabs
  if (syncChannel) {
    syncChannel.postMessage({ type: 'TASKS_RESTORED', timestamp: Date.now() });
    syncChannel.postMessage({ type: 'TASKS_UPDATED', timestamp: Date.now() });
    syncChannel.postMessage({ type: 'CLAIMS_UPDATED', timestamp: Date.now() });
    syncChannel.postMessage({ type: 'BALANCES_UPDATED', coins: 0, stars: 0, tickets: 0, timestamp: Date.now() });
  }
  try {
    const bc = new BroadcastChannel('nova_task_sync');
    bc.postMessage({ type: 'TASKS_RESTORED', timestamp: Date.now() });
    bc.postMessage({ type: 'TASKS_UPDATED', timestamp: Date.now() });
    bc.postMessage({ type: 'BALANCES_UPDATED', coins: 0, stars: 0, tickets: 0, timestamp: Date.now() });
    bc.close();
  } catch(e) {}

  // 5. Cloud sync if Firebase is present
  if (window.Firebase && typeof window.Firebase.saveTasksToCloud === 'function') {
    window.Firebase.saveTasksToCloud(tasksData);
  }

  // 6. Refresh admin UI
  renderAdminTasksList();
  showToast('🔄 All missions restored to basic state and renewed for all players! ✓');
}
window.restoreAndRenewAllTasks = restoreAndRenewAllTasks;

function refreshOpenAdminTaskViewsLive() {
  updateAdminCounters();
  renderAdminTasksList();

  const editorView = document.getElementById('adminAllTasksEditorPageView');
  const isEditorOpen = editorView && editorView.style.display !== 'none' && !editorView.classList.contains('admin-subview-hidden');
  if (isEditorOpen) {
    const activeEl = typeof document !== 'undefined' ? document.activeElement : null;
    const isTypingInEditor = !!(activeEl && typeof activeEl.closest === 'function' && activeEl.closest('#adminAllTasksEditorList'));
    if (!isTypingInEditor) {
      openAdminAllTasksEditorPage(currentAdminCategoryTab || 'common');
    }
  }

  // If slide-up popup is currently editing a task that was deleted in Firebase, close popup cleanly
  const modalOverlay = document.getElementById('adminCategoryTaskModalOverlay');
  if (modalOverlay && modalOverlay.style.display !== 'none') {
    const editIds = ['popupCommonEditId', 'popupCoinEditId', 'popupStarEditId', 'popupProEditId', 'popupUltraEditId', 'popupQuizEditId', 'popupDiamondEditId', 'popupStoryEditId', 'popupVideoEditId', 'popupUltraProEditId'];
    for (const eid of editIds) {
      const inp = document.getElementById(eid);
      const val = inp ? String(inp.value || '').trim() : '';
      if (val && !tasksData.some(t => t && String(t.id) === val)) {
        closeCategoryTaskPopup();
        showToast('🗑️ Task was deleted in Firebase — popup closed.');
        break;
      }
    }
  }
}
window.refreshOpenAdminTaskViewsLive = refreshOpenAdminTaskViewsLive;
window.renderAdminTasks = () => {
  loadAllAdminData();
  refreshOpenAdminTaskViewsLive();
};

function getSharedPopupLinkSettings() {
  const cb = document.getElementById('popupSharedOpenInPopup');
  const codeEl = document.getElementById('popupSharedPopupCode');
  const msgEl = document.getElementById('popupSharedPopupMessage');
  const openInPopup = cb ? !!cb.checked : true;
  const popupCode = normalizeTaskSecretCode(codeEl ? codeEl.value : '');
  const popupMessage = msgEl ? msgEl.value.trim() : '';
  return {
    openInPopup,
    popupLinkMode: openInPopup ? 'popup' : 'external',
    popupCode,
    popupSecretCode: popupCode,
    popupMessage
  };
}

function setSharedPopupLinkSettings(task) {
  const cb = document.getElementById('popupSharedOpenInPopup');
  const codeEl = document.getElementById('popupSharedPopupCode');
  const msgEl = document.getElementById('popupSharedPopupMessage');
  if (cb) cb.checked = task ? (task.openInPopup !== false) : true;
  if (codeEl) {
    codeEl.value = task && (task.popupCode || task.popupSecretCode)
      ? normalizeTaskSecretCode(task.popupCode || task.popupSecretCode)
      : generateRandomAlnumCode(6);
  }
  if (msgEl) msgEl.value = task && task.popupMessage ? String(task.popupMessage) : '';
}

const _quizDraftByScope = { inline: [], popup: [] };

function getQuizScopeEls(scope) {
  if (scope === 'inline') {
    return {
      taId: 'inlineQuizMcqJson',
      badgeId: 'inlineQuizMcqCountBadge',
      editorId: 'inlineQuizVisualEditor',
      fileId: 'inlineQuizJsonFile'
    };
  }
  return {
    taId: 'popupQuizMcqJson',
    badgeId: 'popupQuizMcqCountBadge',
    editorId: 'popupQuizVisualEditor',
    fileId: 'popupQuizJsonFile'
  };
}

function normalizeQuizMcqItem(item, idx = 0) {
  const src = (item && typeof item === 'object') ? item : {};
  const qText = String(src.question ?? src.q ?? src.title ?? src.prompt ?? src.text ?? `Question ${idx + 1}`).trim() || `Question ${idx + 1}`;
  let rawOpts = src.options ?? src.opts ?? src.choices ?? src.answers;
  if (!Array.isArray(rawOpts)) {
    rawOpts = [
      src.optionA ?? src.a ?? src.A,
      src.optionB ?? src.b ?? src.B,
      src.optionC ?? src.c ?? src.C,
      src.optionD ?? src.d ?? src.D
    ].filter(v => v !== undefined && v !== null);
  }
  let opts = rawOpts.map(o => String(o ?? '').trim()).filter((_, i) => i < 6);
  if (opts.length < 2) {
    const padDefaults = ['Option A', 'Option B', 'Option C', 'Option D'];
    while (opts.length < 4) opts.push(padDefaults[opts.length] || `Option ${opts.length + 1}`);
  }

  let corr = 0;
  const rawAns = src.correctIndex ?? src.ans ?? src.answerIndex ?? src.answer ?? src.correct;
  if (typeof rawAns === 'number' && Number.isFinite(rawAns)) {
    corr = Math.trunc(rawAns);
  } else if (typeof rawAns === 'string') {
    const trimmed = rawAns.trim();
    if (/^\d+$/.test(trimmed)) {
      corr = parseInt(trimmed, 10);
    } else if (/^[a-fA-F]$/.test(trimmed)) {
      corr = trimmed.toUpperCase().charCodeAt(0) - 65;
    } else {
      const matchIdx = opts.findIndex(o => o.toLowerCase() === trimmed.toLowerCase());
      if (matchIdx !== -1) corr = matchIdx;
    }
  }
  if (corr < 0 || corr >= opts.length) corr = 0;

  return {
    q: qText,
    opts,
    ans: corr,
    question: qText,
    options: opts,
    correctIndex: corr
  };
}

function parseQuizMcqJson(rawText) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) return [];
  try {
    const parsed = JSON.parse(trimmed);
    let arr = null;
    if (Array.isArray(parsed)) {
      arr = parsed;
    } else if (parsed && typeof parsed === 'object') {
      const candidate = parsed.questions || parsed.quizBank || parsed.mcqs || parsed.items || parsed.quiz || parsed.data;
      if (Array.isArray(candidate)) {
        arr = candidate;
      } else if (parsed.question || parsed.q || parsed.options || parsed.opts) {
        arr = [parsed];
      }
    }
    if (!arr) return null;
    return arr.map((item, idx) => normalizeQuizMcqItem(item, idx));
  } catch (e) {
    return null;
  }
}

function updateQuizScopeBadge(scope, overrideList = null) {
  const { taId, badgeId } = getQuizScopeEls(scope);
  const badge = document.getElementById(badgeId);
  if (!badge) return;
  if (Array.isArray(overrideList)) {
    badge.textContent = `${overrideList.length} MCQs`;
    badge.style.background = 'rgba(16, 185, 129, 0.25)';
    badge.style.color = '#a7f3d0';
    return;
  }
  const ta = document.getElementById(taId);
  if (!ta) return;
  const raw = ta.value.trim();
  if (!raw) {
    badge.textContent = '0 MCQs';
    badge.style.background = 'rgba(16, 185, 129, 0.25)';
    badge.style.color = '#a7f3d0';
    return;
  }
  const parsed = parseQuizMcqJson(raw);
  if (parsed === null) {
    badge.textContent = '⚠️ Invalid JSON';
    badge.style.background = 'rgba(239, 68, 68, 0.25)';
    badge.style.color = '#fca5a5';
  } else {
    badge.textContent = `${parsed.length} MCQs`;
    badge.style.background = 'rgba(16, 185, 129, 0.25)';
    badge.style.color = '#a7f3d0';
  }
}

function renderQuizMcqVisualEditor(scope) {
  const { editorId } = getQuizScopeEls(scope);
  const host = document.getElementById(editorId);
  if (!host) return;
  const list = Array.isArray(_quizDraftByScope[scope]) ? _quizDraftByScope[scope] : [];
  if (list.length === 0) {
    host.innerHTML = `<div style="font-size:0.7rem;color:#94a3b8;text-align:center;padding:0.45rem;border:1px dashed rgba(52,211,153,0.28);border-radius:8px;">Paste JSON above, upload a <code>.json</code> file, or click <b>➕ Add Q</b> to add &amp; edit MCQ questions visually.</div>`;
    return;
  }

  host.innerHTML = list.map((item, idx) => {
    const opts = Array.isArray(item.opts) ? item.opts : ['Option A', 'Option B', 'Option C', 'Option D'];
    const displayCount = Math.max(4, Math.min(6, opts.length));
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    const selectOpts = Array.from({ length: displayCount }, (_, oi) =>
      `<option value="${oi}" ${item.ans === oi ? 'selected' : ''}>Ans: ${letters[oi]}</option>`
    ).join('');

    const optInputs = Array.from({ length: displayCount }, (_, oi) => {
      const isCorrect = item.ans === oi;
      const optVal = opts[oi] !== undefined ? opts[oi] : '';
      return `
        <div style="display:flex;align-items:center;gap:4px;">
          <span style="min-width:18px;text-align:center;font-size:0.65rem;font-weight:900;color:${isCorrect ? '#34d399' : '#94a3b8'};">${letters[oi]}</span>
          <input type="text" class="admin-form-input" data-quiz-opt="${scope}-${idx}-${oi}" value="${escapeHtml(optVal)}" placeholder="Option ${letters[oi]}" oninput="updateQuizMcqDraftOpt('${scope}', ${idx}, ${oi}, this.value)" style="font-size:0.72rem;padding:4px 7px;border-color:${isCorrect ? 'rgba(52,211,153,0.75)' : ''};background:${isCorrect ? 'rgba(16,185,129,0.12)' : ''};" />
        </div>
      `;
    }).join('');

    return `
      <div style="background:rgba(15,23,42,0.75);border:1px solid rgba(52,211,153,0.32);border-radius:9px;padding:0.5rem;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px;flex-wrap:wrap;">
          <span style="font-size:0.7rem;font-weight:900;color:#6ee7b7;">Q${idx + 1}</span>
          <div style="display:flex;align-items:center;gap:6px;">
            <select class="admin-form-input" onchange="updateQuizMcqDraftAns('${scope}', ${idx}, this.value)" style="font-size:0.68rem;padding:2px 6px;width:auto;min-width:78px;color:#34d399;font-weight:800;">
              ${selectOpts}
            </select>
            <button type="button" onclick="deleteQuizMcqRow('${scope}', ${idx})" class="btn-ctrl-code" style="font-size:0.65rem;padding:2px 6px;color:#fca5a5;border-color:rgba(248,113,113,0.4);">🗑️ Delete</button>
          </div>
        </div>
        <input type="text" class="admin-form-input font-bold" value="${escapeHtml(item.q || '')}" placeholder="Enter question..." oninput="updateQuizMcqDraftField('${scope}', ${idx}, this.value)" style="font-size:0.75rem;padding:5px 8px;margin-bottom:6px;" />
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:5px;">
          ${optInputs}
        </div>
      </div>
    `;
  }).join('');
}

function syncTextareaFromQuizDraft(scope) {
  const { taId } = getQuizScopeEls(scope);
  const ta = document.getElementById(taId);
  const clean = (_quizDraftByScope[scope] || []).map((item, idx) => normalizeQuizMcqItem(item, idx));
  _quizDraftByScope[scope] = clean;
  if (ta) {
    ta.value = clean.length > 0 ? JSON.stringify(clean, null, 2) : '';
  }
  updateQuizScopeBadge(scope, clean);
}

function syncQuizEditorFromTextarea(scope) {
  const { taId, editorId } = getQuizScopeEls(scope);
  const ta = document.getElementById(taId);
  if (!ta) return;
  const raw = ta.value.trim();
  if (!raw) {
    _quizDraftByScope[scope] = [];
    updateQuizScopeBadge(scope, []);
    renderQuizMcqVisualEditor(scope);
    return;
  }
  const parsed = parseQuizMcqJson(raw);
  updateQuizScopeBadge(scope);
  if (parsed === null) {
    const host = document.getElementById(editorId);
    if (host) {
      host.innerHTML = `<div style="font-size:0.7rem;color:#fca5a5;padding:0.45rem;border:1px solid rgba(248,113,113,0.45);border-radius:8px;background:rgba(239,68,68,0.1);">⚠️ Invalid JSON format — fix the JSON syntax above to edit questions visually.</div>`;
    }
    return;
  }
  _quizDraftByScope[scope] = parsed;
  renderQuizMcqVisualEditor(scope);
}

function shuffleQuizQuestionOptions(item) {
  if (!item || typeof item !== 'object') return item;
  const opts = Array.isArray(item.opts) ? item.opts.slice() : (Array.isArray(item.options) ? item.options.slice() : []);
  if (opts.length < 2) return item;
  const rawAns = Math.max(0, Math.min(opts.length - 1, parseInt(item.ans ?? item.correctIndex ?? 0, 10) || 0));
  const tagged = opts.map((text, idx) => ({ text, isCorrect: idx === rawAns }));
  for (let i = tagged.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = tagged[i];
    tagged[i] = tagged[j];
    tagged[j] = tmp;
  }
  const newOpts = tagged.map(x => x.text);
  const newAns = Math.max(0, tagged.findIndex(x => x.isCorrect));
  return {
    ...item,
    opts: newOpts,
    options: newOpts.slice(),
    ans: newAns,
    correctIndex: newAns
  };
}

function randomizeQuizDraftOptions(scope = 'inline', silent = false) {
  const { taId } = getQuizScopeEls(scope);
  const ta = document.getElementById(taId);
  let list = Array.isArray(_quizDraftByScope[scope]) && _quizDraftByScope[scope].length
    ? _quizDraftByScope[scope]
    : (parseQuizMcqJson(ta ? ta.value : '') || []);
  if (!list.length) {
    if (!silent) showToast('⚠️ Add or paste MCQ questions first.');
    return;
  }
  const shuffled = list.map((item, idx) => shuffleQuizQuestionOptions(normalizeQuizMcqItem(item, idx)));
  _quizDraftByScope[scope] = shuffled;
  if (ta) ta.value = JSON.stringify(shuffled, null, 2);
  updateQuizScopeBadge(scope, shuffled);
  renderQuizMcqVisualEditor(scope);
  if (!silent) showToast('🔀 Options shuffled! Correct answers randomized across A/B/C/D.');
}
window.randomizeQuizDraftOptions = randomizeQuizDraftOptions;

function onQuizJsonTextareaInput(scope) {
  syncQuizEditorFromTextarea(scope);
  const list = Array.isArray(_quizDraftByScope[scope]) ? _quizDraftByScope[scope] : [];
  if (list.length > 1 && list.every(q => (q.ans || 0) === 0)) {
    randomizeQuizDraftOptions(scope, true);
  }
}

function updateQuizMcqDraftField(scope, idx, value) {
  const list = _quizDraftByScope[scope];
  if (!list || !list[idx]) return;
  list[idx].q = value;
  list[idx].question = value;
  syncTextareaFromQuizDraft(scope);
}

function updateQuizMcqDraftOpt(scope, idx, optIdx, value) {
  const list = _quizDraftByScope[scope];
  if (!list || !list[idx]) return;
  if (!Array.isArray(list[idx].opts)) list[idx].opts = ['Option A', 'Option B', 'Option C', 'Option D'];
  while (list[idx].opts.length <= optIdx) list[idx].opts.push('');
  list[idx].opts[optIdx] = value;
  list[idx].options = list[idx].opts;
  syncTextareaFromQuizDraft(scope);
}

function updateQuizMcqDraftAns(scope, idx, val) {
  const list = _quizDraftByScope[scope];
  if (!list || !list[idx]) return;
  const parsed = Math.max(0, parseInt(val, 10) || 0);
  list[idx].ans = parsed;
  list[idx].correctIndex = parsed;
  syncTextareaFromQuizDraft(scope);
  renderQuizMcqVisualEditor(scope);
}

function addQuizMcqRow(scope) {
  if (!Array.isArray(_quizDraftByScope[scope])) _quizDraftByScope[scope] = [];
  const nextNum = _quizDraftByScope[scope].length + 1;
  _quizDraftByScope[scope].push(normalizeQuizMcqItem({
    q: `Question ${nextNum}`,
    opts: ['Option A', 'Option B', 'Option C', 'Option D'],
    ans: 0
  }, nextNum - 1));
  syncTextareaFromQuizDraft(scope);
  renderQuizMcqVisualEditor(scope);
}

function deleteQuizMcqRow(scope, idx) {
  if (!Array.isArray(_quizDraftByScope[scope])) return;
  _quizDraftByScope[scope].splice(idx, 1);
  syncTextareaFromQuizDraft(scope);
  renderQuizMcqVisualEditor(scope);
}

function clearQuizMcqEditor(scope, silent = false) {
  const { taId, fileId } = getQuizScopeEls(scope);
  _quizDraftByScope[scope] = [];
  const ta = document.getElementById(taId);
  const file = document.getElementById(fileId);
  if (ta) ta.value = '';
  if (file) file.value = '';
  updateQuizScopeBadge(scope, []);
  renderQuizMcqVisualEditor(scope);
  if (!silent) showToast('🗑️ Quiz MCQ editor cleared.');
}

function handleQuizScopeJsonUpload(scope, event, appendMode = false) {
  const inputEl = event?.target;
  const file = inputEl?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const content = String(ev?.target?.result || '');
    const parsed = parseQuizMcqJson(content);
    const { taId } = getQuizScopeEls(scope);
    const ta = document.getElementById(taId);
    if (parsed === null) {
      showToast('⚠️ Uploaded file is not valid MCQ JSON!');
      return;
    }
    const existing = appendMode
      ? (parseQuizMcqJson(ta ? ta.value : '') || _quizDraftByScope[scope] || [])
      : [];
    const normalizedNew = parsed.map((item, idx) => normalizeQuizMcqItem(item, idx));
    const finalNew = (normalizedNew.length > 1 && normalizedNew.every(q => (q.ans || 0) === 0))
      ? normalizedNew.map(q => shuffleQuizQuestionOptions(q))
      : normalizedNew;
    const combined = [...existing, ...finalNew].map((item, idx) => normalizeQuizMcqItem(item, idx));
    _quizDraftByScope[scope] = combined;
    if (ta) ta.value = JSON.stringify(combined, null, 2);
    updateQuizScopeBadge(scope, combined);
    renderQuizMcqVisualEditor(scope);
    if (inputEl) inputEl.value = '';
    showToast(appendMode
      ? `➕ Added ${parsed.length} MCQ(s) from ${file.name} (Total: ${combined.length})! Edit below.`
      : `📄 Loaded ${combined.length} MCQ question(s) from ${file.name}! You can edit them below.`);
  };
  reader.readAsText(file);
}

function loadSampleQuizForScope(scope) {
  const sample = [
    normalizeQuizMcqItem({
      q: 'Which planet is known as the Red Planet?',
      opts: ['Earth', 'Mars', 'Jupiter', 'Venus'],
      ans: 1
    }, 0),
    normalizeQuizMcqItem({
      q: 'What is 15 + 25?',
      opts: ['30', '35', '40', '45'],
      ans: 2
    }, 1)
  ];
  const { taId } = getQuizScopeEls(scope);
  const ta = document.getElementById(taId);
  _quizDraftByScope[scope] = sample;
  if (ta) ta.value = JSON.stringify(sample, null, 2);
  updateQuizScopeBadge(scope, sample);
  renderQuizMcqVisualEditor(scope);
  showToast('✨ Sample MCQ JSON loaded! Edit any question below.');
}

function updateInlineQuizBankSavedCount() {
  const el = document.getElementById('inlineQuizBankSavedCount');
  if (!el) return;
  const s = (window.TapEmpireUtils && typeof window.TapEmpireUtils.getAppSettings === 'function')
    ? window.TapEmpireUtils.getAppSettings()
    : null;
  const bank = (s && Array.isArray(s.quizBank)) ? s.quizBank : [];
  el.textContent = String(bank.length);
}

function loadSavedQuizBankToEditor() {
  const s = (window.TapEmpireUtils && typeof window.TapEmpireUtils.getAppSettings === 'function')
    ? window.TapEmpireUtils.getAppSettings()
    : null;
  let bank = (s && Array.isArray(s.quizBank)) ? s.quizBank : [];
  if (bank.length === 0) {
    bank = tasksData
      .filter(t => normalizeAdminTaskCategory(t.category, t) === 'quiz')
      .flatMap(t => (Array.isArray(t.mcqQuestions) && t.mcqQuestions.length ? t.mcqQuestions : (Array.isArray(t.questions) ? t.questions : [])));
  }
  if (bank.length === 0) {
    showToast('ℹ️ No saved Quiz Bank questions yet. Paste JSON, upload .json, or click ➕ Add Q.');
    return;
  }
  const normalized = bank.map((item, idx) => normalizeQuizMcqItem(item, idx));
  _quizDraftByScope.inline = normalized;
  const ta = document.getElementById('inlineQuizMcqJson');
  if (ta) ta.value = JSON.stringify(normalized, null, 2);
  updateQuizScopeBadge('inline', normalized);
  renderQuizMcqVisualEditor('inline');
  showToast(`📥 Loaded ${normalized.length} saved Quiz question(s) for editing!`);
}

async function saveQuizBankFromInlineEditor() {
  const raw = document.getElementById('inlineQuizMcqJson')?.value || '';
  const parsed = parseQuizMcqJson(raw);
  if (raw.trim() && parsed === null) {
    showToast('⚠️ Invalid JSON! Fix syntax before saving.');
    return;
  }
  const cleanBank = (parsed || []).map((item, idx) => normalizeQuizMcqItem(item, idx));
  if (typeof persistAppSettingsLocally === 'function') {
    persistAppSettingsLocally({ quizBank: cleanBank });
  }
  updateInlineQuizBankSavedCount();
  renderAdminTasksList();
  let syncNote = '';
  if (window.TapEmpireUtils && typeof window.TapEmpireUtils.saveAppSettingsToCloud === 'function') {
    const res = await runCloudSaveWithTimeout(() => window.TapEmpireUtils.saveAppSettingsToCloud({ quizBank: cleanBank }), 3500);
    if (!res || !res.ok) syncNote = ' (saved locally; cloud sync pending)';
  }
  showToast(`✅ Saved Quiz questions to live Quiz Bank!${syncNote}`);
}

async function deleteQuizBankQuestion(idx) {
  const s = (window.TapEmpireUtils && typeof window.TapEmpireUtils.getAppSettings === 'function')
    ? window.TapEmpireUtils.getAppSettings()
    : {};
  const bank = Array.isArray(s && s.quizBank) ? s.quizBank.slice() : [];
  if (idx < 0 || idx >= bank.length) return;
  bank.splice(idx, 1);
  if (typeof persistAppSettingsLocally === 'function') {
    persistAppSettingsLocally({ quizBank: bank });
  }
  const ta = document.getElementById('inlineQuizMcqJson');
  if (ta) ta.value = bank.length > 0 ? JSON.stringify(bank, null, 2) : '';
  syncQuizEditorFromTextarea('inline');
  renderAdminTasksList();
  if (window.TapEmpireUtils && typeof window.TapEmpireUtils.saveAppSettingsToCloud === 'function') {
    await runCloudSaveWithTimeout(() => window.TapEmpireUtils.saveAppSettingsToCloud({ quizBank: bank }), 2500);
  }
  showToast('🗑️ Quiz question removed!');
}
window.deleteQuizBankQuestion = deleteQuizBankQuestion;

function updateQuizMcqCountBadge() {
  updateQuizScopeBadge('popup');
}

function handleQuizMcqJsonUpload(event, appendMode = false) {
  handleQuizScopeJsonUpload('popup', event, appendMode);
}

function loadSampleQuizMcqJson() {
  loadSampleQuizForScope('popup');
}

window.normalizeQuizMcqItem = normalizeQuizMcqItem;
window.parseQuizMcqJson = parseQuizMcqJson;
window.updateQuizMcqCountBadge = updateQuizMcqCountBadge;
window.handleQuizMcqJsonUpload = handleQuizMcqJsonUpload;
window.loadSampleQuizMcqJson = loadSampleQuizMcqJson;
window.onQuizJsonTextareaInput = onQuizJsonTextareaInput;
window.updateQuizMcqDraftField = updateQuizMcqDraftField;
window.updateQuizMcqDraftOpt = updateQuizMcqDraftOpt;
window.updateQuizMcqDraftAns = updateQuizMcqDraftAns;
window.addQuizMcqRow = addQuizMcqRow;
window.deleteQuizMcqRow = deleteQuizMcqRow;
window.clearQuizMcqEditor = clearQuizMcqEditor;
window.loadSavedQuizBankToEditor = loadSavedQuizBankToEditor;
window.saveQuizBankFromInlineEditor = saveQuizBankFromInlineEditor;


window.openCreateTaskModal = openCreateTaskModal;
window.openEditTaskModal = openEditTaskModal;
window.closeAdminTaskModal = closeAdminTaskModal;
window.handleTaskModalBackdropClick = handleTaskModalBackdropClick;
window.generateRandomTaskCode = generateRandomTaskCode;
window.handleSaveAdminTaskForm = handleSaveAdminTaskForm;
window.toggleTaskActive = toggleTaskActive;
window.deleteAdminTask = deleteAdminTask;
window.resetPlayerCooldowns = resetPlayerCooldowns;
window.handleAdminTaskSearch = handleAdminTaskSearch;

window.updateProfilePackageTotalPrice = function() {
  const p1 = parseInt(document.getElementById('profileEventTask1Price')?.value || '500', 10) || 0;
  const p2 = parseInt(document.getElementById('profileEventTask2Price')?.value || '250', 10) || 0;
  const p3 = parseInt(document.getElementById('profileEventTask3Price')?.value || '250', 10) || 0;
  const total = p1 + p2 + p3;
  const label = document.getElementById('profilePackageTotalBountyLabel');
  if (label) label.textContent = total.toLocaleString() + ' Coins';
};

window.handleAdminTaskCategoryChange = function(val) {
  const norm = String(val || '').toLowerCase();
  const builder = document.getElementById('profileEventPackBuilder');
  const levelGroup = document.getElementById('profileTaskLevelGroup');
  const hideLevel = ['common', 'pro', 'ultra', 'quiz', 'diamond', 'story', 'video', 'ultra_pro'].includes(norm);

  if (norm === 'event') {
    if (builder) builder.style.display = 'block';
    if (levelGroup) levelGroup.style.display = 'none';
  } else {
    if (builder) builder.style.display = 'none';
    if (levelGroup) levelGroup.style.display = hideLevel ? 'none' : 'block';
  }
};


document.addEventListener('DOMContentLoaded', () => {
  const catSel = document.getElementById('taskInputCategory');
  const lvlGrp = document.getElementById('profileTaskLevelGroup');
  if (catSel && lvlGrp) {
    const syncLvlVisibility = () => {
      const v = String(catSel.value || '').toLowerCase();
      lvlGrp.style.display = ['common', 'pro', 'ultra', 'quiz', 'diamond', 'story', 'video', 'ultra_pro'].includes(v) ? 'none' : '';
    };
    catSel.addEventListener('change', syncLvlVisibility);
    syncLvlVisibility();
  }
  try {
    const catParam = new URLSearchParams(window.location.search).get('cat');
    if (catParam && typeof openAdminTaskCategoryPage === 'function') {
      setTimeout(() => openAdminTaskCategoryPage(catParam), 40);
    }
  } catch (e) {}
});
window.addEventListener('settings:changed', () => {
  if (typeof updateInlineQuizBankSavedCount === 'function') updateInlineQuizBankSavedCount();
});
