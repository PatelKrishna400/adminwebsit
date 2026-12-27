// Suggestions Page Script
function renderSuggestions() {
  const suggestions = window.AdminApp.suggestions || [];
  const totalEl = document.getElementById('sugTotalLabel');
  if (totalEl) totalEl.textContent = String(suggestions.length);
  const box = document.getElementById('suggestionsList');
  if (!box) return;
  const activeEl = document.activeElement;
  if (activeEl && activeEl.closest && activeEl.closest('#suggestionsList') && activeEl.tagName !== 'BUTTON') return;

  if (suggestions.length === 0) {
    box.innerHTML = '<div class="task-row" style="text-align:center;color:#94a3b8;font-size:0.84rem;">No suggestions yet.</div>';
    return;
  }

  box.innerHTML = suggestions.map(s => {
    const stars = '⭐'.repeat(Math.max(1, Math.min(5, Number(s.rating || 5) || 5)));
    return `
      <div class="task-row" data-sid="${esc(s.id)}">
        <div class="task-head">
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            <strong>${esc(s.name || s.userName || 'Player')}</strong>
            <span class="pill">${stars}</span>
          </div>
          <span class="pill">${new Date(Number(s.createdAt || s.timestamp || Date.now())).toLocaleDateString()}</span>
        </div>
        <div class="grid" style="margin-bottom:0;">
          <div>
            <label>Category</label>
            <input data-s="cat" value="${esc(s.category || 'Suggestion')}" />
          </div>
          <div class="sug-msg-col">
            <label>Suggestion Message</label>
            <input data-s="msg" value="${esc(s.message || '')}" />
          </div>
        </div>
        <div class="task-actions">
          <button type="button" class="btn-sm ok" onclick="saveSuggestion('${esc(s.id)}')">💾 Save</button>
          <button type="button" class="btn-sm del" onclick="deleteSuggestion('${esc(s.id)}')">🗑️ Delete</button>
        </div>
      </div>`;
  }).join('');
}

async function saveSuggestion(id) {
  const row = document.querySelector(`[data-sid="${id}"]`);
  const s = window.AdminApp.suggestions.find(x => String(x.id) === String(id));
  if (!row || !s) return;
  s.category = row.querySelector('[data-s="cat"]').value.trim() || 'Suggestion';
  s.message = row.querySelector('[data-s="msg"]').value.trim();
  s.updatedAt = Date.now();
  if (window.Firebase && typeof window.Firebase.saveFeedbackToCloud === 'function') {
    await window.Firebase.saveFeedbackToCloud(s);
  }
  updateNavBadges();
  renderSuggestions();
  toast('💾 Suggestion updated!');
}

async function deleteSuggestion(id) {
  if (!confirm('Delete this suggestion?')) return;
  window.AdminApp.suggestions = window.AdminApp.suggestions.filter(x => String(x.id) !== String(id));
  if (window.Firebase && typeof window.Firebase.deleteFeedbackFromCloud === 'function') {
    await window.Firebase.deleteFeedbackFromCloud(id);
  }
  updateNavBadges();
  renderSuggestions();
  toast('🗑️ Suggestion deleted');
}

window.onAdminDataUpdated = renderSuggestions;
document.addEventListener('DOMContentLoaded', renderSuggestions);
