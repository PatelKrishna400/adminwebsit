function closeHelpModal() {
  // Maintained for backward compatibility
}

function handleHelpModalBackdropClick(event) {
  // Maintained for backward compatibility
}

function submitHelpSupportTicket() {
  const input = document.getElementById('helpTicketMessage');
  const statusMsg = document.getElementById('helpTicketStatusMsg');
  if (!input || !input.value.trim()) {
    showToast('⚠️ Please write your question or issue description.');
    if (input) input.focus();
    return;
  }

  const ticketId = 'NV-' + Math.floor(1000 + Math.random() * 9000);
  const userMsg = input.value.trim();
  
  // Store ticket locally
  let storedTickets = [];
  try {
    const raw = localStorage.getItem('user_support_tickets');
    if (raw) storedTickets = JSON.parse(raw);
    if (!Array.isArray(storedTickets)) storedTickets = [];
  } catch(e) {
    storedTickets = [];
  }
  storedTickets.unshift({
    id: ticketId,
    message: userMsg,
    date: new Date().toISOString(),
    status: 'In Review'
  });
  try {
    localStorage.setItem('user_support_tickets', JSON.stringify(storedTickets));
  } catch(e) {}

  input.value = '';
  if (statusMsg) {
    statusMsg.innerHTML = '✅ Ticket <b>#' + ticketId + '</b> created! Our team replies within 24 hours.';
    statusMsg.style.display = 'block';
  }
  showToast('Ticket #' + ticketId + ' submitted successfully! 🚀');
  if (typeof ProfileAudio !== 'undefined' && ProfileAudio && typeof ProfileAudio.playSuccess === 'function') {
    ProfileAudio.playSuccess();
  }
}

// ============================================================================
// COMMUNITY & COMMITS MODAL CONTROLLER
// ============================================================================
function openCommunityModal() {
  const modal = document.getElementById('communityModalOverlay');
  if (!modal) return;
  modal.classList.add('active');
  modal.style.display = 'flex';
  if (typeof ProfileAudio !== 'undefined' && ProfileAudio && typeof ProfileAudio.playTabSwitch === 'function') {
    ProfileAudio.playTabSwitch();
  }
}

function closeCommunityModal() {
  const modal = document.getElementById('communityModalOverlay');
  if (!modal) return;
  modal.classList.remove('active');
  modal.style.display = 'none';
}

function handleCommunityModalBackdropClick(event) {
  if (event && (event.target.id === 'communityModalOverlay' || event.target.classList.contains('profile-modal-overlay'))) {
    closeCommunityModal();
  }
}

function handleJoinCommunityPlatform(platform) {
  const key = 'community_joined_' + platform;
  const alreadyJoined = localStorage.getItem(key);

  if (platform === 'channel') {
    window.open('https://t.me/TaskCommunityOfficial', '_blank');
  } else if (platform === 'group') {
    window.open('https://t.me/NovaChatGlobal', '_blank');
  } else if (platform === 'discord') {
    window.open('https://discord.gg/novatasks', '_blank');
  }

  if (!alreadyJoined && (platform === 'channel' || platform === 'group')) {
    localStorage.setItem(key, 'true');
    const bonusCoins = 25;
    const currentCoins = parseInt(localStorage.getItem('task_game_coins') || '0', 10);
    const updatedCoins = currentCoins + bonusCoins;
    localStorage.setItem('task_game_coins', updatedCoins.toString());
    localStorage.setItem('user_coins', updatedCoins.toString());
    if (typeof updateProfileDisplays === 'function') {
      updateProfileDisplays();
    }

    const btn = platform === 'channel' ? document.getElementById('btnJoinTgChannel') : document.getElementById('btnJoinTgGroup');
    if (btn) {
      btn.textContent = 'Joined ✓';
      btn.style.background = 'rgba(16, 185, 129, 0.25)';
      btn.style.color = '#34d399';
      btn.style.border = '1px solid #10b981';
    }

    showToast('🎉 Joined ' + (platform === 'channel' ? 'Announcement Channel' : 'Chat Group') + '! +' + bonusCoins + ' 🪙 Awarded! 🚀');
    if (typeof ProfileAudio !== 'undefined' && ProfileAudio && typeof ProfileAudio.playSuccess === 'function') {
      ProfileAudio.playSuccess();
    }
  } else {
    showToast('Opening ' + platform + ' portal...');
  }
}


window.closeHelpModal = closeHelpModal;
window.handleHelpModalBackdropClick = handleHelpModalBackdropClick;
window.submitHelpSupportTicket = submitHelpSupportTicket;

window.openCommunityModal = openCommunityModal;
window.closeCommunityModal = closeCommunityModal;
window.handleCommunityModalBackdropClick = handleCommunityModalBackdropClick;
window.handleJoinCommunityPlatform = handleJoinCommunityPlatform;


// ============================================================================
// PLAYER FEEDBACK SYSTEM (Storage & Event Page Viewer)
// ============================================================================

function openFeedbackModal() {
  const modal = document.getElementById('feedbackModalOverlay');
  if (!modal) return;
  modal.classList.add('active');
  modal.style.display = 'flex';
  setFeedbackRating(5);
  const msgInput = document.getElementById('feedbackMessage');
  if (msgInput) msgInput.value = '';
  const successBox = document.getElementById('feedbackSuccessMsg');
  if (successBox) successBox.style.display = 'none';

  if (typeof ProfileAudio !== 'undefined' && ProfileAudio && typeof ProfileAudio.playTabSwitch === 'function') {
    ProfileAudio.playTabSwitch();
  }
}

function closeFeedbackModal() {
  const modal = document.getElementById('feedbackModalOverlay');
  if (!modal) return;
  modal.classList.remove('active');
  modal.style.display = 'none';
}

function handleFeedbackModalBackdropClick(event) {
  if (event && (event.target.id === 'feedbackModalOverlay' || event.target.classList.contains('profile-modal-overlay'))) {
    closeFeedbackModal();
  }
}

function setFeedbackRating(stars) {
  const hiddenInput = document.getElementById('feedbackRatingValue');
  const label = document.getElementById('feedbackRatingLabel');
  if (hiddenInput) hiddenInput.value = stars.toString();

  const labels = {
    1: '1 / 5 — Poor',
    2: '2 / 5 — Needs Improvement',
    3: '3 / 5 — Average',
    4: '4 / 5 — Very Good!',
    5: '5 / 5 — Excellent!'
  };
  if (label) label.textContent = labels[stars] || (stars + ' / 5');

  for (let i = 1; i <= 5; i++) {
    const el = document.getElementById('starRating' + i);
    if (el) {
      el.style.opacity = i <= stars ? '1' : '0.28';
      el.style.transform = i === stars ? 'scale(1.2)' : 'scale(1)';
    }
  }
}

function submitPlayerFeedback(e) {
  if (e && e.preventDefault) e.preventDefault();
  const msgInput = document.getElementById('feedbackMessage');
  const catInput = document.getElementById('feedbackCategory');
  const ratingInput = document.getElementById('feedbackRatingValue');
  const successBox = document.getElementById('feedbackSuccessMsg');

  if (!msgInput || !msgInput.value.trim()) {
    showToast('⚠️ Please write your feedback message.');
    if (msgInput) msgInput.focus();
    return;
  }

  const playerName = localStorage.getItem('player_username') || 'Player';
  const playerAvatar = localStorage.getItem('player_avatar') || '⚡';
  const newFeedback = {
    id: 'fb_' + Date.now(),
    name: playerName,
    avatar: playerAvatar,
    rating: parseInt(ratingInput?.value || '5', 10),
    category: catInput?.value || 'General',
    message: msgInput.value.trim(),
    date: new Date().toISOString()
  };

  const list = getStoredFeedbacks();
  list.unshift(newFeedback);
  saveStoredFeedbacks(list);

  if (successBox) successBox.style.display = 'block';
  msgInput.value = '';
  showToast('🎉 Feedback sent to Admin successfully! Thank you. ✓');
  if (typeof ProfileAudio !== 'undefined' && ProfileAudio && typeof ProfileAudio.playSuccess === 'function') {
    ProfileAudio.playSuccess();
  }

  setTimeout(() => {
    closeFeedbackModal();
  }, 1400);
}

function renderAdminFeedbackList() {
  const container = document.getElementById('adminFeedbackListContainer');
  const countEl = document.getElementById('adminFeedbackCount');
  const tabBadgeEl = document.getElementById('adminEventFeedbackTabBadge');

  const list = getStoredFeedbacks();
  if (countEl) countEl.textContent = list.length.toString();
  if (tabBadgeEl) tabBadgeEl.textContent = list.length.toString();
  if (!container) return;

  if (list.length === 0) {
    container.innerHTML = '<div style="text-align: center; padding: 1.5rem; color: #94a3b8; font-size: 0.78rem; background: rgba(15, 23, 42, 0.5); border-radius: 8px;">No player feedback messages yet.</div>';
    return;
  }

  container.innerHTML = list.map(item => {
    const starString = '⭐'.repeat(item.rating || 5);
    const dateFormatted = new Date(item.date).toLocaleDateString(undefined, {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    const avatarHtml = typeof getAdminUserAvatarImgHtml === 'function'
      ? getAdminUserAvatarImgHtml(item.avatar || 'avatar-7.png', 32)
      : `<span style="font-size: 1.3rem;">${escapeHtml(item.avatar || '👤')}</span>`;

    return `
      <div class="admin-feedback-card">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">${avatarHtml}</span>
            <div>
              <div style="font-size: 0.82rem; font-weight: 800; color: #ffffff;">${escapeHtml(item.name || 'Anonymous')}</div>
              <div style="font-size: 0.68rem; color: #94a3b8; display: flex; gap: 6px; align-items: center; flex-wrap: wrap;">
                <span style="color: #fbbf24; font-weight: 700;">${starString}</span>
                <span>&bull;</span>
                <span style="background: rgba(56, 189, 248, 0.15); color: #38bdf8; padding: 1px 6px; border-radius: 4px; font-weight: 700;">${escapeHtml(item.category || 'General')}</span>
                <span>&bull;</span>
                <span>${dateFormatted}</span>
              </div>
            </div>
          </div>
          <button type="button" onclick="deleteFeedbackMessage('${escapeHtml(item.id)}')" title="Delete message" style="background: rgba(239, 68, 68, 0.18); border: 1px solid rgba(239, 68, 68, 0.45); color: #f87171; border-radius: 6px; padding: 3px 8px; font-size: 0.72rem; cursor: pointer; display: flex; align-items: center; gap: 3px;">
            <span>🗑️ Delete</span>
          </button>
        </div>
        <div style="font-size: 0.76rem; color: #cbd5e1; margin-top: 6px; line-height: 1.45; background: rgba(6, 15, 42, 0.6); padding: 7px 9px; border-radius: 6px; border-left: 2px solid #fbbf24;">
          ${escapeHtml(item.message || '')}
        </div>
      </div>
    `;
  }).join('');
}

function deleteFeedbackMessage(id) {
  if (!confirm('Are you sure you want to delete this feedback message?')) return;
  let list = getStoredFeedbacks();
  list = list.filter(f => String(f.id) !== String(id));
  saveStoredFeedbacks(list);
  const delFb = (window.Firebase && window.Firebase.deleteFeedbackFromCloud) || window.deleteFeedbackFromCloud;
  if (typeof delFb === 'function') {
    delFb(String(id)).catch(() => {});
  }
  showToast('Feedback message deleted 🗑️');
}

function clearAllAdminFeedbacks() {
  if (!confirm('Are you sure you want to delete ALL feedback messages?')) return;
  saveStoredFeedbacks([]);
  const clearFb = (window.Firebase && window.Firebase.clearAllFeedbacksInCloud) || window.clearAllFeedbacksInCloud;
  if (typeof clearFb === 'function') {
    clearFb().catch(() => {});
  }
  showToast('All feedback messages cleared 🗑️');
}

window.openFeedbackModal = openFeedbackModal;
window.closeFeedbackModal = closeFeedbackModal;
window.handleFeedbackModalBackdropClick = handleFeedbackModalBackdropClick;
window.setFeedbackRating = setFeedbackRating;
window.submitPlayerFeedback = submitPlayerFeedback;
window.renderAdminFeedbackList = renderAdminFeedbackList;
window.deleteFeedbackMessage = deleteFeedbackMessage;
window.clearAllAdminFeedbacks = clearAllAdminFeedbacks;



window.renderAdminFeedbacks = renderAdminFeedbackList;
document.addEventListener('DOMContentLoaded', () => {
  renderAdminFeedbackList();
});
