function loadAdminAdConfigUI(adData) {
  const cfg = adData || (window.Firebase && typeof window.Firebase.getAdConfigLocal === 'function' ? window.Firebase.getAdConfigLocal() : {});
  const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = v !== false; };
  const setVal = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined && v !== null) el.value = String(v); };

  setChk('cfgAdEnabled', cfg.enabled);
  setChk('cfgAdShowBanner', cfg.showBannerOnHome);
  setChk('cfgAdShowShop', cfg.showRewardedInShop);
  setVal('cfgAdProvider', cfg.provider || 'telegram_ads');
  setVal('cfgAdRewardedBlockId', cfg.rewardedBlockId || '');
  setVal('cfgAdBannerZoneId', cfg.bannerZoneId || '');
  setVal('cfgAdScriptUrl', cfg.scriptUrl || '');
  setVal('cfgAdDailyLimit', cfg.dailyAdLimit ?? 20);
  setVal('cfgAdCooldownSec', cfg.cooldownSeconds ?? 30);
  setVal('cfgAdRewardCoins', cfg.rewardCoinsPerAd ?? 10);
  setVal('cfgAdRewardTickets', cfg.rewardTicketsPerAd ?? 1);
  setVal('cfgAdExtraTasks', cfg.commonExtraTasksPerAd ?? 5);
}

async function handleSaveAdminAdConfig(e) {
  if (e && e.preventDefault) e.preventDefault();
  const btn = document.getElementById('btnSaveAdminAdConfig');
  const msgEl = document.getElementById('adminAdConfigMsg');
  const getNum = (id, def) => {
    const v = parseInt(document.getElementById(id)?.value || '', 10);
    return isNaN(v) ? def : Math.max(0, v);
  };
  const payload = {
    enabled: document.getElementById('cfgAdEnabled')?.checked !== false,
    showBannerOnHome: document.getElementById('cfgAdShowBanner')?.checked !== false,
    showRewardedInShop: document.getElementById('cfgAdShowShop')?.checked !== false,
    provider: document.getElementById('cfgAdProvider')?.value || 'telegram_ads',
    rewardedBlockId: (document.getElementById('cfgAdRewardedBlockId')?.value || '').trim(),
    bannerZoneId: (document.getElementById('cfgAdBannerZoneId')?.value || '').trim(),
    scriptUrl: (document.getElementById('cfgAdScriptUrl')?.value || '').trim(),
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
