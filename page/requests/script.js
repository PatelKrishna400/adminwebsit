function filterAdminWithdrawals(filter, btn) {
  currentWdFilter = filter;
  document.querySelectorAll('#adminSubWithdraw .filter-pill').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderAdminWithdrawalsList();
}

function renderAdminWithdrawalsList() {
  const container = document.getElementById('adminWithdrawalsList');
  if (!container) return;

  const pending = withdrawalsData.filter(w => w.status === 'pending');
  const approved = withdrawalsData.filter(w => w.status === 'approved');
  const rejected = withdrawalsData.filter(w => w.status === 'rejected');

  const cntAll = document.getElementById('cntWdAll');
  const cntPend = document.getElementById('cntWdPending');
  const cntApp = document.getElementById('cntWdApproved');
  const cntRej = document.getElementById('cntWdRejected');

  if (cntAll) cntAll.textContent = withdrawalsData.length.toString();
  if (cntPend) cntPend.textContent = pending.length.toString();
  if (cntApp) cntApp.textContent = approved.length.toString();
  if (cntRej) cntRej.textContent = rejected.length.toString();

  updateAdminCounters();

  let list = [...withdrawalsData];
  if (currentWdFilter !== 'all') {
    list = list.filter(w => w.status === currentWdFilter);
  }

  if (list.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 2rem 1rem; color: #94a3b8; font-size: 0.85rem; background: #0a1738; border-radius: 14px;">
        <div style="font-size: 2rem; margin-bottom: 0.4rem;">💸</div>
        No ${currentWdFilter === 'all' ? '' : currentWdFilter} requests found.
      </div>
    `;
    return;
  }

  const deliveryOptions = ['Pending Review', 'Processing (Up to 10 Days)', 'Dispatched', 'Delivered ✅'];

  container.innerHTML = list.map(wd => {
    const isPending = wd.status === 'pending';
    const isApproved = wd.status === 'approved';
    const isRejected = wd.status === 'rejected';
    const statusColor = isPending ? '#fbbf24' : isApproved ? '#34d399' : '#f87171';
    const statusBg = isPending ? 'rgba(251, 191, 36, 0.15)' : isApproved ? 'rgba(52, 211, 153, 0.15)' : 'rgba(248, 113, 113, 0.15)';
    const contactVal = wd.contactInfo || wd.userEmail || wd.userWhatsapp || wd.whatsapp || '';
    const isEmailContact = wd.contactType === 'email' || String(contactVal).includes('@');
    const curDeliveryStatus = wd.deliveryStatus || (isRejected ? 'Rejected' : (isApproved && (wd.deliveryLink || wd.link) ? 'Dispatched' : 'Processing (Up to 10 Days)'));

    return `
      <div class="admin-withdraw-card" data-wd-id="${escapeHtml(wd.id)}" style="background: #0a1738; border: 1px solid rgba(56, 189, 248, 0.18); border-radius: 12px; padding: 0.85rem; margin-bottom: 0.65rem;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap;">
              <span style="display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${typeof getAdminUserAvatarImgHtml === 'function' ? getAdminUserAvatarImgHtml(wd.playerAvatar || 'avatar-1.png', 24) : escapeHtml(wd.playerAvatar || '⚡')}</span>
              <span style="font-size: 0.88rem; font-weight: 800; color: #ffffff;">${escapeHtml(wd.playerName || 'Player')}</span>
              <span style="font-size: 0.62rem; color: #64748b; font-family: monospace;">(${escapeHtml(wd.id)})</span>
            </div>
            <div style="font-size: 0.72rem; color: #94a3b8; margin-top: 0.25rem;">
              <b>🎁 ${escapeHtml(wd.method || 'Amazon Gift Card')}</b>${(wd.voucherCode || wd.details) ? ` • Code/Info: <span style="color:#fde047;font-family:monospace;">${escapeHtml(wd.voucherCode || wd.details)}</span>` : ''}
            </div>
            ${(wd.userEmail || (isEmailContact ? contactVal : '')) ? `
              <div class="admin-wd-contact" style="font-size: 0.74rem; color: #38bdf8; font-weight: 800; margin-top: 0.2rem;">
                📧 Email: <span style="color:#fff;">${escapeHtml(wd.userEmail || contactVal)}</span>
              </div>
            ` : ''}
            ${(wd.userWhatsapp || wd.whatsapp || wd.mobile || (!isEmailContact && contactVal ? contactVal : '')) ? `
              <div class="admin-wd-contact" style="font-size: 0.74rem; color: #34d399; font-weight: 800; margin-top: 0.15rem;">
                📱 Mobile: <span style="color:#fff;">${escapeHtml(wd.userWhatsapp || wd.whatsapp || wd.mobile || contactVal)}</span>
              </div>
            ` : ''}
            <div style="font-size: 0.68rem; color: #fde68a; font-weight: 700; margin-top: 0.2rem;">
              🚚 Delivery Status: <span class="admin-wd-delivery-text">${escapeHtml(curDeliveryStatus)}</span>
            </div>
            ${(wd.deliveryLink || wd.link) ? `<div style="margin-top: 3px;"><a href="${escapeHtml(wd.deliveryLink || wd.link)}" target="_blank" rel="noopener noreferrer" style="color: #34d399; font-size: 0.72rem; font-weight: 800; text-decoration: underline;">🔗 View Link</a></div>` : ''}
            <div style="font-size: 0.65rem; color: #64748b; margin-top: 0.15rem;">${escapeHtml(wd.time || 'Recent')}</div>
          </div>

          <div style="text-align: right;">
            <div style="font-size: 1.05rem; font-weight: 900; color: #38bdf8;">₹${Number(wd.amount || 0).toLocaleString()}</div>
            <span style="font-size: 0.65rem; font-weight: 800; padding: 2px 7px; border-radius: 6px; background: ${statusBg}; color: ${statusColor}; text-transform: uppercase;">
              ${escapeHtml(wd.status)}
            </span>
          </div>
        </div>

        ${isPending ? `
          <div style="display: flex; gap: 0.5rem; margin-top: 0.6rem; padding-top: 0.5rem; border-top: 1px solid rgba(255, 255, 255, 0.05);">
            <button class="btn-card-action success" style="flex: 1; padding: 6px;" onclick="approveWithdrawal('${escapeHtml(wd.id)}')">Approve &amp; Send Link ✓</button>
            <button class="btn-card-action danger" style="padding: 6px 12px;" onclick="rejectWithdrawal('${escapeHtml(wd.id)}')">Reject ✕</button>
          </div>
        ` : ''}

        ${!isRejected ? `
          <div style="display: flex; gap: 0.45rem; align-items: center; margin-top: 0.55rem; padding-top: 0.45rem; border-top: 1px solid rgba(255, 255, 255, 0.05);">
            <select id="wdDeliverySel_${escapeHtml(wd.id)}" class="admin-form-input" style="flex:1; font-size: 0.72rem; padding: 4px 6px;">
              ${deliveryOptions.map(opt => `<option value="${escapeHtml(opt)}" ${curDeliveryStatus === opt ? 'selected' : ''}>${escapeHtml(opt)}</option>`).join('')}
            </select>
            <button type="button" class="btn-ctrl-code" style="font-size: 0.7rem; padding: 5px 10px;" onclick="updateWithdrawalDeliveryStatus('${escapeHtml(wd.id)}')">Update Delivery</button>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');
}

async function approveWithdrawal(wdId) {
  const wd = withdrawalsData.find(w => w.id === wdId);
  if (!wd) return;
  if (wd.status && wd.status !== 'pending') {
    showToast(`Request ${wd.id} is already ${wd.status}.`, 'error');
    return;
  }

  const link = prompt(`🔗 Enter Voucher / Delivery Link for #${wd.id} (optional):\n(e.g. https://example.com/voucher/claim...)`, wd.deliveryLink || wd.link || '');
  if (link === null) return;

  const enteredCode = prompt(`🔐 Enter Admin Approval Security Code (1109) to confirm approval:`);
  if (enteredCode === null) return;

  if (enteredCode.trim() !== '1109') {
    alert('❌ Invalid Approval Code! Must enter code 1109.');
    showToast('Invalid security code! Approval cancelled.', 'error');
    return;
  }

  let cleanLink = link.trim();
  if (cleanLink && !cleanLink.startsWith('http://') && !cleanLink.startsWith('https://')) {
    cleanLink = 'https://' + cleanLink;
  }
  const nextDeliveryStatus = cleanLink ? 'Dispatched' : 'Processing (Up to 10 Days)';

  if (window.Firebase && typeof window.Firebase.processWithdrawalDecisionInCloud === 'function') {
    const res = await window.Firebase.processWithdrawalDecisionInCloud({
      wdId: wd.id,
      decision: 'approved',
      deliveryLink: cleanLink,
      deliveryStatus: nextDeliveryStatus,
      adminUser: localStorage.getItem('player_username') || 'admin'
    });
    if (!res.ok) {
      showToast(res.error || 'Could not approve request.', 'error');
      return;
    }
  } else {
    const cloudWdSaver = (window.Firebase && window.Firebase.saveWithdrawalToCloud) || window.saveWithdrawalToCloud;
    if (typeof cloudWdSaver === 'function') {
      cloudWdSaver({ ...wd, status: 'approved', deliveryStatus: nextDeliveryStatus, approvedAt: Date.now(), deliveryLink: cleanLink, link: cleanLink }).catch(() => {});
    }
  }

  wd.status = 'approved';
  wd.deliveryStatus = nextDeliveryStatus;
  wd.approvedAt = Date.now();
  if (cleanLink) {
    wd.deliveryLink = cleanLink;
    wd.link = cleanLink;
  }

  saveWithdrawalsAndSync();
  showToast(`✅ Request ${wd.id} Approved!`);
}

async function rejectWithdrawal(wdId) {
  const wd = withdrawalsData.find(w => w.id === wdId);
  if (!wd) return;
  if (wd.status && wd.status !== 'pending') {
    showToast(`Request ${wd.id} is already ${wd.status}.`, 'error');
    return;
  }
  if (!confirm(`Reject withdrawal request ${wd.id} for ₹${Number(wd.amount || 0).toLocaleString()}?`)) return;

  if (window.Firebase && typeof window.Firebase.processWithdrawalDecisionInCloud === 'function') {
    const res = await window.Firebase.processWithdrawalDecisionInCloud({
      wdId: wd.id,
      decision: 'rejected',
      deliveryStatus: 'Rejected',
      adminUser: localStorage.getItem('player_username') || 'admin'
    });
    if (!res.ok) {
      showToast(res.error || 'Could not reject request.', 'error');
      return;
    }
  } else {
    const cloudWdSaver = (window.Firebase && window.Firebase.saveWithdrawalToCloud) || window.saveWithdrawalToCloud;
    if (typeof cloudWdSaver === 'function') {
      cloudWdSaver({ ...wd, status: 'rejected', deliveryStatus: 'Rejected' }).catch(() => {});
    }
  }

  wd.status = 'rejected';
  wd.deliveryStatus = 'Rejected';
  saveWithdrawalsAndSync();
  showToast(`Request ${wd.id} Rejected.`);
}

async function updateWithdrawalDeliveryStatus(wdId) {
  const wd = withdrawalsData.find(w => w.id === wdId);
  if (!wd) return;
  const sel = document.getElementById(`wdDeliverySel_${wdId}`);
  const nextStatus = (sel && sel.value) || 'Processing (Up to 10 Days)';
  wd.deliveryStatus = nextStatus;
  wd.deliveryUpdatedAt = Date.now();
  wd.updatedAt = Date.now();
  saveWithdrawalsAndSync();
  showToast(`🚚 Delivery status updated to "${nextStatus}"`);
  if (window.Firebase && typeof window.Firebase.updateWithdrawalDeliveryInCloud === 'function') {
    await window.Firebase.updateWithdrawalDeliveryInCloud({
      wdId: wd.id,
      deliveryStatus: nextStatus,
      adminUser: localStorage.getItem('player_username') || 'admin'
    });
  }
}
window.updateWithdrawalDeliveryStatus = updateWithdrawalDeliveryStatus;


window.filterAdminWithdrawals = filterAdminWithdrawals;
window.approveWithdrawal = approveWithdrawal;
window.rejectWithdrawal = rejectWithdrawal;


document.addEventListener('DOMContentLoaded', () => {
  if (typeof renderAdminWithdrawalsList === 'function') renderAdminWithdrawalsList();
});
