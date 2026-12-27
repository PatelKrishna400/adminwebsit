// Ads Manage Page Script
function loadAdsUI(cfg) {
  if (!cfg) return;
  document.getElementById('adEnabled').checked = cfg.enabled !== false;
  document.getElementById('adBanner').checked = cfg.showBannerOnHome !== false;
  document.getElementById('adProvider').value = cfg.provider || 'monetag';
  document.getElementById('adZone').value = cfg.rewardedBlockId || cfg.zoneId || '11677609';
  document.getElementById('adBannerZone').value = cfg.bannerZoneId || '';
  document.getElementById('adScript').value = cfg.scriptUrl || cfg.sdkUrl || 'https://libtl.com/sdk.js';
  document.getElementById('adLimit').value = cfg.dailyAdLimit ?? 20;
  document.getElementById('adCooldown').value = cfg.cooldownSeconds ?? 30;
  if (cfg.rewardedInterstitialCode) {
    document.getElementById('adInterstitialCode').value = cfg.rewardedInterstitialCode;
  }
  try { localStorage.setItem('tap_empire_ad_config', JSON.stringify(cfg)); } catch (e) {}
}

async function saveAds(e) {
  if (e) e.preventDefault();
  const zone = document.getElementById('adZone').value.trim() || '11677609';
  const script = document.getElementById('adScript').value.trim() || 'https://libtl.com/sdk.js';
  const code = document.getElementById('adInterstitialCode').value.trim();
  const payload = {
    enabled: document.getElementById('adEnabled').checked,
    showBannerOnHome: document.getElementById('adBanner').checked,
    provider: document.getElementById('adProvider').value,
    rewardedBlockId: zone, zoneId: zone,
    bannerZoneId: document.getElementById('adBannerZone').value.trim(),
    scriptUrl: script, sdkUrl: script, rewardedUrl: script, adLink: script,
    rewardedInterstitialCode: code,
    dailyAdLimit: Math.max(0, parseInt(document.getElementById('adLimit').value || '20', 10) || 0),
    cooldownSeconds: Math.max(0, parseInt(document.getElementById('adCooldown').value || '30', 10) || 0),
    updatedAt: Date.now()
  };
  try {
    localStorage.setItem('tap_empire_ad_config', JSON.stringify(payload));
    localStorage.setItem('task_game_ad_config', JSON.stringify(payload));
  } catch (err) {}
  if (window.Firebase && typeof window.Firebase.saveAdConfigToCloud === 'function') {
    await window.Firebase.saveAdConfigToCloud(payload);
  }
  toast('📺 Ads config saved to Firebase!');
}

window.onAdConfigUpdated = loadAdsUI;
document.addEventListener('DOMContentLoaded', () => {
  try {
    const raw = localStorage.getItem('tap_empire_ad_config');
    if (raw) loadAdsUI(JSON.parse(raw));
  } catch (e) {}
});
