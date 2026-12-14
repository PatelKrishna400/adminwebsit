function renderAdminUltraMilestonesEditor() {
  const container = document.getElementById('adminUltraMilestonesList');
  if (!container) return;

  if (!_adminUltraMilestonesDraft) {
    const s = (window.TapEmpireUtils && window.TapEmpireUtils.getAppSettings()) || {};
    const ms = s.walletOffers && Array.isArray(s.walletOffers.ultraMilestones) ? s.walletOffers.ultraMilestones : [];
    _adminUltraMilestonesDraft = ms.map(m => ({ ...m }));
  }

  if (_adminUltraMilestonesDraft.length === 0) {
    container.innerHTML = `<div style="text-align:center;padding:0.75rem;color:#94a3b8;font-size:0.74rem;">No Ultra milestones configured. Click "＋ Add Milestone" above.</div>`;
    return;
  }

  container.innerHTML = _adminUltraMilestonesDraft.map((m, idx) => `
    <div style="background:rgba(2,6,23,0.72);border:1px solid rgba(250,204,21,0.3);border-radius:10px;padding:0.55rem;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;gap:6px;">
        <span style="font-size:0.74rem;font-weight:900;color:#fde047;">Milestone ${idx + 1}</span>
        <div style="display:flex;align-items:center;gap:8px;">
          <label style="font-size:0.68rem;color:#cbd5e1;display:flex;align-items:center;gap:4px;">
            <input type="checkbox" ${m.enabled !== false ? 'checked' : ''} onchange="updateUltraMilestoneField(${idx}, 'enabled', this.checked)"> Active
          </label>
          <button type="button" onclick="deleteAdminUltraMilestone(${idx})" style="padding:2px 6px;border-radius:6px;border:1px solid rgba(239,68,68,0.45);background:rgba(239,68,68,0.15);color:#f87171;font-size:0.66rem;font-weight:800;cursor:pointer;">Delete</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1.5fr 0.8fr;gap:5px;margin-bottom:5px;">
        <div><label style="font-size:0.62rem;color:#94a3b8;">Gift Card Title</label><input type="text" class="admin-form-input" value="${escapeHtml(m.title || '')}" onchange="updateUltraMilestoneField(${idx}, 'title', this.value)" style="font-size:0.72rem;padding:4px 6px;"></div>
        <div><label style="font-size:0.62rem;color:#94a3b8;">Gift Value ₹</label><input type="number" min="1" class="admin-form-input" value="${Number(m.giftAmountInr || 1000)}" onchange="updateUltraMilestoneField(${idx}, 'giftAmountInr', Number(this.value))" style="font-size:0.72rem;padding:4px 6px;color:#34d399;"></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;">
        <div><label style="font-size:0.62rem;color:#94a3b8;">Req Ultra</label><input type="number" min="1" class="admin-form-input" value="${Number(m.requiredUltraTasks || 100)}" onchange="updateUltraMilestoneField(${idx}, 'requiredUltraTasks', Number(this.value))" style="font-size:0.72rem;padding:4px 6px;"></div>
        <div><label style="font-size:0.62rem;color:#94a3b8;">Deduct Credits</label><input type="number" min="0" class="admin-form-input" value="${Number(m.deductUltraTasks !== undefined ? m.deductUltraTasks : (m.requiredUltraTasks || 100))}" onchange="updateUltraMilestoneField(${idx}, 'deductUltraTasks', Number(this.value))" style="font-size:0.72rem;padding:4px 6px;"></div>
        <div><label style="font-size:0.62rem;color:#94a3b8;">Star Cost ⭐</label><input type="number" min="0" class="admin-form-input" value="${Number(m.starCost || 0)}" onchange="updateUltraMilestoneField(${idx}, 'starCost', Number(this.value))" style="font-size:0.72rem;padding:4px 6px;color:#fbbf24;"></div>
      </div>
    </div>
  `).join('');
}

function updateUltraMilestoneField(idx, field, val) {
  if (!_adminUltraMilestonesDraft || !_adminUltraMilestonesDraft[idx]) return;
  _adminUltraMilestonesDraft[idx][field] = val;
}

function addAdminUltraMilestone() {
  if (!_adminUltraMilestonesDraft) _adminUltraMilestonesDraft = [];
  const nextReq = (_adminUltraMilestonesDraft.length + 1) * 3;
  _adminUltraMilestonesDraft.push({
    id: `ultra_ms_${Date.now()}_${_adminUltraMilestonesDraft.length + 1}`,
    title: `₹${(nextReq * 500).toLocaleString()} Amazon Shopping Voucher`,
    requiredUltraTasks: nextReq,
    deductUltraTasks: nextReq,
    giftAmountInr: nextReq * 500,
    starCost: 0,
    enabled: true
  });
  renderAdminUltraMilestonesEditor();
}

function deleteAdminUltraMilestone(idx) {
  if (!_adminUltraMilestonesDraft) return;
  _adminUltraMilestonesDraft.splice(idx, 1);
  renderAdminUltraMilestonesEditor();
}

window.renderAdminUltraMilestonesEditor = renderAdminUltraMilestonesEditor;
window.updateUltraMilestoneField = updateUltraMilestoneField;
window.addAdminUltraMilestone = addAdminUltraMilestone;
window.deleteAdminUltraMilestone = deleteAdminUltraMilestone;



function loadAdminWalletSettingsUI() {
  const s = (window.TapEmpireUtils && typeof window.TapEmpireUtils.getAppSettings === 'function')
    ? window.TapEmpireUtils.getAppSettings()
    : null;
  if (!s) return;
  const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = String(val); };
  const setChk = (id, val) => { const el = document.getElementById(id); if (el) el.checked = !!val; };
  const wdRules = (s.walletWithdrawalRules && typeof s.walletWithdrawalRules === 'object') ? s.walletWithdrawalRules : {};
  setVal('cfgWalletMinStars', wdRules.minWithdrawStars ?? s.minWithdrawStars ?? 100);
  setVal('cfgWalletDailyLimit', wdRules.dailyWithdrawLimit ?? s.dailyWithdrawLimit ?? 3);
  setVal('cfgWalletProcessingNote', wdRules.withdrawProcessingNote || s.withdrawProcessingNote || 'Processing (Up to 10 Days)');
  setChk('cfgWalletWithdrawEnabled', (wdRules.withdrawalsEnabled !== undefined ? wdRules.withdrawalsEnabled : s.withdrawalsEnabled) !== false);
}

async function handleSaveWalletSettings(e) {
  if (e && e.preventDefault) e.preventDefault();
  const minStars = Math.max(0, parseInt(document.getElementById('cfgWalletMinStars')?.value || '100', 10) || 0);
  const dailyLimit = Math.max(1, parseInt(document.getElementById('cfgWalletDailyLimit')?.value || '3', 10) || 1);
  const processingNote = (document.getElementById('cfgWalletProcessingNote')?.value || '').trim() || 'Processing (Up to 10 Days)';
  const withdrawalsEnabled = document.getElementById('cfgWalletWithdrawEnabled')?.checked !== false;

  const patch = {
    minWithdrawStars: minStars,
    dailyWithdrawLimit: dailyLimit,
    withdrawProcessingNote: processingNote,
    withdrawalsEnabled,
    walletWithdrawalRules: {
      minWithdrawStars: minStars,
      dailyWithdrawLimit: dailyLimit,
      withdrawProcessingNote: processingNote,
      withdrawalsEnabled
    }
  };
  persistAppSettingsLocally(patch);
  let res = { ok: false, offline: true };
  if (window.TapEmpireUtils && typeof window.TapEmpireUtils.saveAppSettingsToCloud === 'function') {
    const base = window.TapEmpireUtils.getAppSettings() || {};
    res = await runCloudSaveWithTimeout(() => window.TapEmpireUtils.saveAppSettingsToCloud({ ...base, ...patch }), 2500);
  }
  const syncNote = (res.offline || res.timedOut) ? ' (saved locally; cloud sync pending)' : '';
  showToast('💳 Wallet Withdrawal Settings saved!' + syncNote);
}

window.loadAdminWalletSettingsUI = loadAdminWalletSettingsUI;
window.loadAdminAppSettingsUI = loadAdminWalletSettingsUI;
window.handleSaveAdminAppSettings = handleSaveWalletSettings;
window.handleSaveWalletSettings = handleSaveWalletSettings;

document.addEventListener('DOMContentLoaded', () => {
  loadAdminWalletSettingsUI();
});
window.addEventListener('settings:changed', loadAdminWalletSettingsUI);
