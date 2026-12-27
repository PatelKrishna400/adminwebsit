// Withdrawal Requests Page Script
let reqFilter = 'pending';

function setReqFilter(f) {
  reqFilter = f || 'pending';
  renderRequests();
}

function renderRequests() {
  const withdrawals = window.AdminApp.withdrawals || [];
  const totalEl = document.getElementById('reqTotalLabel');
  if (totalEl) totalEl.textContent = String(withdrawals.length);
  const box = document.getElementById('requestsList');
  if (!box) return;
  const activeEl = document.activeElement;
  if (activeEl && activeEl.closest && activeEl.closest('#requestsList') && activeEl.tagName !== 'BUTTON') return;

  const list = reqFilter === 'all' ? withdrawals : withdrawals.filter(w => (w.status || 'pending') === reqFilter);
  if (list.length === 0) {
    box.innerHTML = '<div class="task-row" style="text-align:center;color:#94a3b8;font-size:0.84rem;">No withdrawal requests.</div>';
    return;
  }

  box.innerHTML = list.map(w => {
    const st = w.status || 'pending';
    const amt = w.amount ?? w.rsAmount ?? 0;
    const contact = w.contactInfo || w.userEmail || w.userWhatsapp || w.whatsapp || '';
    const link = w.deliveryLink || w.link || '';
    return `
      <div class="task-row" data-wid="${esc(w.id)}">
        <div class="task-head">
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            <strong>${esc(w.playerName || w.userName || 'Player')}</strong>
            <span class="pill" style="color:#34d399;">₹${esc(amt)}</span>
            <span class="pill">${esc(w.method || w.title || 'Withdraw')}</span>
          </div>
          <span class="pill ${st === 'approved' ? 'on' : (st === 'pending' ? 'vip' : '')}">${esc(st)}</span>
        </div>
        <div class="req-meta">
          Contact: <span style="color:#7dd3fc;">${esc(contact || 'N/A')}</span> &bull; UID: <span style="font-family:monospace;">${esc(w.userId || '')}</span>
        </div>
        <div>
          <label>Delivery Link / Note</label>
          <input data-w="link" value="${esc(link)}" placeholder="https://... or payout note" />
        </div>
        <div class="task-actions">
          <button type="button" class="btn-sm ok" onclick="decideWithdrawal('${esc(w.id)}', 'approved')">✅ Approve</button>
          <button type="button" class="btn-sm del" onclick="decideWithdrawal('${esc(w.id)}', 'rejected')">❌ Reject</button>
          <button type="button" class="btn-sm del" onclick="deleteWithdrawal('${esc(w.id)}')">🗑️ Delete</button>
        </div>
      </div>`;
  }).join('');
}

async function decideWithdrawal(id, status) {
  const row = document.querySelector(`[data-wid="${id}"]`);
  const w = window.AdminApp.withdrawals.find(x => String(x.id) === String(id));
  if (!w) return;
  const linkVal = row ? (row.querySelector('[data-w="link"]')?.value || '').trim() : (w.deliveryLink || '');
  w.status = status;
  w.deliveryLink = linkVal;
  w.link = linkVal;
  w.deliveryStatus = status === 'approved' ? 'Approved' : 'Rejected';
  w.updatedAt = Date.now();
  if (window.Firebase && typeof window.Firebase.updateWithdrawalInCloud === 'function') {
    await window.Firebase.updateWithdrawalInCloud(id, {
      status, deliveryLink: linkVal, link: linkVal, deliveryStatus: w.deliveryStatus
    });
  }
  updateNavBadges();
  renderRequests();
  toast(status === 'approved' ? '✅ Request approved!' : '❌ Request rejected!');
}

async function deleteWithdrawal(id) {
  if (!confirm('Delete this withdrawal request?')) return;
  window.AdminApp.withdrawals = window.AdminApp.withdrawals.filter(x => String(x.id) !== String(id));
  if (window.Firebase && typeof window.Firebase.deleteWithdrawalFromCloud === 'function') {
    await window.Firebase.deleteWithdrawalFromCloud(id);
  }
  updateNavBadges();
  renderRequests();
  toast('🗑️ Request deleted');
}

window.onAdminDataUpdated = renderRequests;
document.addEventListener('DOMContentLoaded', renderRequests);
