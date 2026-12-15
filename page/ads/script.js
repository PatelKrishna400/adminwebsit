function renderAdminAdSavedSummary(cfg) {
  const grid = document.getElementById('adminAdSavedSummaryGrid');
  const pill = document.getElementById('adSavedSummaryStatusPill');
  if (!grid || !cfg) return;
  const active = cfg.enabled !== false;
  if (pill) {
    pill.textContent = active ? '🟢 Active' : '🔴 Paused';
    pill.style.background = active ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)';
    pill.style.color = active ? '#34d399' : '#fca5a5';
    pill.style.borderColor = active ? 'rgba(52,211,153,0.45)' : 'rgba(248,113,113,0.45)';
  }
  const safe = (v, fb = 'Not Set') => {
    const s = String(v ?? '').trim();
    return s ? escapeHtml(s) : `<span style="color:#64748b;">${fb}</span>`;
  };
  const updatedStr = cfg.updatedAt ? new Date(Number(cfg.updatedAt)).toLocaleString() : 'Default';
  grid.innerHTML = `
    <div style="background:rgba(15,23,42,0.85);padding:6px 8px;border-radius:8px;border:1px solid rgba(148,163,184,0.2);"><div style="font-size:0.64rem;color:#94a3b8;">Provider</div><div style="font-weight:800;color:#fde047;">${safe(cfg.provider, 'telegram_ads')}</div></div>
    <div style="background:rgba(15,23,42,0.85);padding:6px 8px;border-radius:8px;border:1px solid rgba(148,163,184,0.2);"><div style="font-size:0.64rem;color:#94a3b8;">Rewarded Zone / Block ID</div><div class="font-mono" style="font-weight:800;color:#7dd3fc;">${safe(cfg.rewardedBlockId || cfg.zoneId)}</div></div>
    <div style="background:rgba(15,23,42,0.85);padding:6px 8px;border-radius:8px;border:1px solid rgba(148,163,184,0.2);"><div style="font-size:0.64rem;color:#94a3b8;">Banner Zone ID</div><div class="font-mono" style="font-weight:800;color:#7dd3fc;">${safe(cfg.bannerZoneId)}</div></div>
    <div style="background:rgba(15,23,42,0.85);padding:6px 8px;border-radius:8px;border:1px solid rgba(148,163,184,0.2);"><div style="font-size:0.64rem;color:#94a3b8;">Script / Direct Ad URL</div><div class="font-mono" style="font-weight:700;color:#cbd5e1;word-break:break-all;">${safe(cfg.scriptUrl || cfg.rewardedUrl || cfg.adLink)}</div></div>
    <div style="background:rgba(15,23,42,0.85);padding:6px 8px;border-radius:8px;border:1px solid rgba(148,163,184,0.2);"><div style="font-size:0.64rem;color:#94a3b8;">Daily Limit / Cooldown</div><div style="font-weight:800;color:#fff;">${Number(cfg.dailyAdLimit ?? 20)} Ads / ${Number(cfg.cooldownSeconds ?? 30)}s</div></div>
    <div style="background:rgba(15,23,42,0.85);padding:6px 8px;border-radius:8px;border:1px solid rgba(148,163,184,0.2);"><div style="font-size:0.64rem;color:#94a3b8;">Rewards per Ad</div><div style="font-weight:800;color:#34d399;">🪙 ${Number(cfg.rewardCoinsPerAd ?? 10)} &bull; 🎟️ ${Number(cfg.rewardTicketsPerAd ?? 1)} &bull; +${Number(cfg.commonExtraTasksPerAd ?? 5)} Tasks</div></div>
    <div style="background:rgba(15,23,42,0.85);padding:6px 8px;border-radius:8px;border:1px solid rgba(148,163,184,0.2);"><div style="font-size:0.64rem;color:#94a3b8;">Placements</div><div style="font-weight:800;color:#cbd5e1;">Banner: ${cfg.showBannerOnHome !== false ? 'On' : 'Off'} &bull; Shop: ${cfg.showRewardedInShop !== false ? 'On' : 'Off'}</div></div>
    <div style="background:rgba(15,23,42,0.85);padding:6px 8px;border-radius:8px;border:1px solid rgba(148,163,184,0.2);"><div style="font-size:0.64rem;color:#94a3b8;">Last Saved</div><div style="font-weight:700;color:#94a3b8;">${escapeHtml(updatedStr)}</div></div>
  `;
}

function getStoredAdConfigFallback() {
  try {
    const raw = localStorage.getItem('tap_empire_ad_config') || localStorage.getItem('task_game_ad_config');
    if (raw) return JSON.parse(raw) || {};
  } catch (e) {}
  return {};
}

function loadAdminAdConfigUI(adData) {
  const localCfg = (window.Firebase && typeof window.Firebase.getAdConfigLocal === 'function')
    ? window.Firebase.getAdConfigLocal()
    : getStoredAdConfigFallback();
  const cfg = (adData && typeof adData === 'object') ? { ...localCfg, ...adData } : localCfg;
  const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = v !== false; };
  const setVal = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined && v !== null) el.value = String(v); };

  setChk('cfgAdEnabled', cfg.enabled);
  setChk('cfgAdShowBanner', cfg.showBannerOnHome);
  setChk('cfgAdShowShop', cfg.showRewardedInShop);
  setVal('cfgAdProvider', cfg.provider || 'telegram_ads');
  setVal('cfgAdRewardedBlockId', cfg.rewardedBlockId || cfg.zoneId || '');
  setVal('cfgAdBannerZoneId', cfg.bannerZoneId || '');
  setVal('cfgAdScriptUrl', cfg.scriptUrl || cfg.rewardedUrl || cfg.adLink || '');
  setVal('cfgAdDailyLimit', cfg.dailyAdLimit ?? 20);
  setVal('cfgAdCooldownSec', cfg.cooldownSeconds ?? 30);
  setVal('cfgAdRewardCoins', cfg.rewardCoinsPerAd ?? 10);
  setVal('cfgAdRewardTickets', cfg.rewardTicketsPerAd ?? 1);
  setVal('cfgAdExtraTasks', cfg.commonExtraTasksPerAd ?? 5);

  renderAdminAdSavedSummary(cfg);
}

async function handleSaveAdminAdConfig(e) {
  if (e && e.preventDefault) e.preventDefault();
  const btn = document.getElementById('btnSaveAdminAdConfig');
  const msgEl = document.getElementById('adminAdConfigMsg');
  const getNum = (id, def) => {
    const v = parseInt(document.getElementById(id)?.value || '', 10);
    return isNaN(v) ? def : Math.max(0, v);
  };
  const rewardedBlockId = (document.getElementById('cfgAdRewardedBlockId')?.value || '').trim();
  const scriptUrl = (document.getElementById('cfgAdScriptUrl')?.value || '').trim();
  const payload = {
    enabled: document.getElementById('cfgAdEnabled')?.checked !== false,
    showBannerOnHome: document.getElementById('cfgAdShowBanner')?.checked !== false,
    showRewardedInShop: document.getElementById('cfgAdShowShop')?.checked !== false,
    provider: document.getElementById('cfgAdProvider')?.value || 'telegram_ads',
    rewardedBlockId,
    zoneId: rewardedBlockId,
    bannerZoneId: (document.getElementById('cfgAdBannerZoneId')?.value || '').trim(),
    scriptUrl,
    rewardedUrl: scriptUrl,
    adLink: scriptUrl,
    dailyAdLimit: getNum('cfgAdDailyLimit', 20),
    cooldownSeconds: getNum('cfgAdCooldownSec', 30),
    rewardCoinsPerAd: getNum('cfgAdRewardCoins', 10),
    rewardTicketsPerAd: getNum('cfgAdRewardTickets', 1),
    commonExtraTasksPerAd: getNum('cfgAdExtraTasks', 5),
    updatedAt: Date.now()
  };

  if (btn) btn.disabled = true;
  try {
    localStorage.setItem('tap_empire_ad_config', JSON.stringify(payload));
    localStorage.setItem('task_game_ad_config', JSON.stringify(payload));
    renderAdminAdSavedSummary(payload);
    if (window.Firebase && typeof window.Firebase.saveAdConfigToCloud === 'function') {
      await window.Firebase.saveAdConfigToCloud(payload);
    }
    if (msgEl) {
      msgEl.style.display = 'block';
      msgEl.style.color = '#34d399';
      msgEl.textContent = '✓ Ads Manager config saved & synced to Firebase (system/ad_config)!';
    }
    showToast('📺 Ads Manager saved to Firebase!');
  } catch (err) {
    if (msgEl) {
      msgEl.style.display = 'block';
      msgEl.style.color = '#f87171';
      msgEl.textContent = '❌ Failed to save Ads config.';
    }
  } finally {
    if (btn) btn.disabled = false;
  }
}
window.loadAdminAdConfigUI = loadAdminAdConfigUI;
window.handleSaveAdminAdConfig = handleSaveAdminAdConfig;

document.addEventListener('DOMContentLoaded', () => {
  loadAdminAdConfigUI();
});
window.addEventListener('firebase:ready', () => {
  loadAdminAdConfigUI();
});
