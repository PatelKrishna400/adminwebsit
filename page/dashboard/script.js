// Dashboard Page Script (7D / 30D / Monthly Date-Wise Graphs + Login Today + Activity Breakdown)
const DAILY_STATS_KEY = 'tap_empire_daily_stats_30d_v1';
let dashRange = '30d';

function setDashRange(range) {
  dashRange = ['7d', '30d', 'monthly'].includes(range) ? range : '30d';
  document.getElementById('tabBtn7d')?.classList.toggle('active', dashRange === '7d');
  document.getElementById('tabBtn30d')?.classList.toggle('active', dashRange === '30d');
  document.getElementById('tabBtnMonthly')?.classList.toggle('active', dashRange === 'monthly');
  renderDashboard();
}

function dateKey(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function parseUserDateKey(raw) {
  if (!raw) return '';
  if (typeof raw === 'number' && Number.isFinite(raw)) return dateKey(raw);
  const s = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  if (/^\d{10,13}$/.test(s)) return dateKey(Number(s.length === 10 ? Number(s) * 1000 : Number(s)));
  const parsed = Date.parse(s);
  return !isNaN(parsed) ? dateKey(parsed) : '';
}

function isUserLoggedInOnKey(u, targetKey) {
  if (!u || !targetKey) return false;
  const candidates = [
    u.dailyRewardLastClaim,
    u.lastClaimDate,
    u.lastStreakDate,
    u.streakLastClaimDate,
    u.lastLoginDate,
    u.lastActive,
    u.updatedAt
  ];
  return candidates.some(c => parseUserDateKey(c) === targetKey);
}

function shortDateLabel(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function buildDateSeries(todayMoney, todayOpened, todayVerified, todayLogins) {
  let stored = {};
  try { stored = JSON.parse(localStorage.getItem(DAILY_STATS_KEY) || '{}') || {}; } catch (e) {}

  const todayKey = dateKey(Date.now());
  stored[todayKey] = {
    money: todayMoney,
    opened: todayOpened,
    verified: todayVerified,
    logins: todayLogins
  };

  const users = window.AdminApp.users || [];
  const days = [];

  if (dashRange === 'monthly') {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
      const dt = new Date(year, month, day);
      const k = dateKey(dt.getTime());
      const entry = stored[k] || {};
      const loginCountFromUsers = users.filter(u => isUserLoggedInOnKey(u, k)).length;
      days.push({
        key: k,
        label: shortDateLabel(k),
        money: Math.max(0, Number(entry.money || 0) || 0),
        opened: Math.max(0, Number(entry.opened || 0) || 0),
        verified: Math.max(0, Number(entry.verified || 0) || 0),
        logins: Math.max(loginCountFromUsers, Number(entry.logins || 0) || 0)
      });
    }
  } else {
    const count = dashRange === '7d' ? 7 : 30;
    for (let i = count - 1; i >= 0; i--) {
      const dt = new Date();
      dt.setHours(0, 0, 0, 0);
      dt.setDate(dt.getDate() - i);
      const k = dateKey(dt.getTime());
      const entry = stored[k] || {};
      const loginCountFromUsers = users.filter(u => isUserLoggedInOnKey(u, k)).length;
      days.push({
        key: k,
        label: shortDateLabel(k),
        money: Math.max(0, Number(entry.money || 0) || 0),
        opened: Math.max(0, Number(entry.opened || 0) || 0),
        verified: Math.max(0, Number(entry.verified || 0) || 0),
        logins: Math.max(loginCountFromUsers, Number(entry.logins || 0) || 0)
      });
    }
  }

  try { localStorage.setItem(DAILY_STATS_KEY, JSON.stringify(stored)); } catch (e) {}
  return days;
}

function sizeCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const r = canvas.getBoundingClientRect();
  const w = Math.max(240, Math.floor(r.width || 300));
  const h = Math.max(170, Math.floor(r.height || 200));
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

function drawLineGraph(pts) {
  const canvas = document.getElementById('dashGraph');
  if (!canvas) return;
  const { ctx, w, h } = sizeCanvas(canvas);
  const padL = 48, padR = 44, padT = 18, padB = 28;
  const pw = Math.max(40, w - padL - padR);
  const ph = Math.max(40, h - padT - padB);
  const maxMoney = Math.max(10, ...pts.map(p => p.money));
  const maxVer = Math.max(5, ...pts.map(p => p.verified));

  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.font = '600 10px system-ui, sans-serif';
  for (let i = 0; i <= 4; i++) {
    const y = padT + (ph * i) / 4;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + pw, y); ctx.stroke();
    ctx.fillStyle = '#22c55e'; ctx.textAlign = 'right';
    ctx.fillText('₹' + Math.round(maxMoney * (1 - i / 4)), padL - 6, y + 3);
    ctx.fillStyle = '#38bdf8'; ctx.textAlign = 'left';
    ctx.fillText(String(Math.round(maxVer * (1 - i / 4))), padL + pw + 6, y + 3);
  }

  const gx = i => pts.length <= 1 ? padL + pw / 2 : padL + (pw * i) / (pts.length - 1);
  const gy = (v, m) => padT + ph - (v / m) * ph;
  const draw = (k, m, col, fill) => {
    ctx.beginPath();
    pts.forEach((p, i) => i === 0 ? ctx.moveTo(gx(i), gy(p[k], m)) : ctx.lineTo(gx(i), gy(p[k], m)));
    ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.lineTo(gx(pts.length - 1), padT + ph);
    ctx.lineTo(gx(0), padT + ph);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    pts.forEach((p, i) => {
      if (p[k] > 0 || i === pts.length - 1) {
        ctx.beginPath();
        ctx.arc(gx(i), gy(p[k], m), i === pts.length - 1 ? 4 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
      }
    });
  };

  draw('money', maxMoney, '#22c55e', 'rgba(34,197,94,0.14)');
  draw('verified', maxVer, '#38bdf8', 'rgba(56,189,248,0.14)');

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 10px system-ui, sans-serif';
  const step = Math.max(1, Math.floor(pts.length / 6));
  const tickIdxs = [];
  for (let i = 0; i < pts.length; i += step) tickIdxs.push(i);
  if (tickIdxs[tickIdxs.length - 1] !== pts.length - 1) tickIdxs.push(pts.length - 1);
  tickIdxs.forEach((idx, pos) => {
    if (!pts[idx]) return;
    ctx.textAlign = pos === 0 ? 'left' : (pos === tickIdxs.length - 1 ? 'right' : 'center');
    ctx.fillText(pts[idx].label, gx(idx), h - 8);
  });
}

function drawBarGraph(rsTotal, opened, completed, logins, activeTasks) {
  const canvas = document.getElementById('dashBarGraph');
  if (!canvas) return;
  const { ctx, w, h } = sizeCanvas(canvas);
  const items = [
    { label: '₹ Rs', val: rsTotal, color: '#22c55e' },
    { label: 'Opened', val: opened, color: '#7dd3fc' },
    { label: 'Verified', val: completed, color: '#38bdf8' },
    { label: 'Logins', val: logins, color: '#fde047' },
    { label: 'Tasks', val: activeTasks, color: '#c084fc' }
  ];
  const maxV = Math.max(5, ...items.map(i => i.val));
  const padL = 18, padR = 18, padT = 22, padB = 28;
  const pw = w - padL - padR, ph = h - padT - padB;
  const slot = pw / items.length, bw = Math.min(42, slot * 0.55);

  ctx.font = '700 11px system-ui, sans-serif';
  items.forEach((it, idx) => {
    const bh = Math.max(4, (it.val / maxV) * ph);
    const x = padL + idx * slot + (slot - bw) / 2;
    const y = padT + ph - bh;
    ctx.fillStyle = it.color;
    ctx.beginPath();
    ctx.roundRect(x, y, bw, bh, [7, 7, 2, 2]);
    ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.fillText(String(it.val), x + bw / 2, y - 5);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(it.label, x + bw / 2, h - 8);
  });
}

function drawPieGraph(tasks) {
  const canvas = document.getElementById('dashPieGraph');
  if (!canvas) return;
  const { ctx, w, h } = sizeCanvas(canvas);
  const vipCount = tasks.filter(t => t && (t.isVip || t.placement === 'vip' || t.showInVip)).length;
  const homeCount = Math.max(0, tasks.length - vipCount);
  const total = homeCount + vipCount;
  const cx = w * 0.38, cy = h * 0.5, rad = Math.min(w * 0.25, h * 0.36);

  if (total === 0) {
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(148,163,184,0.28)'; ctx.lineWidth = 22; ctx.stroke();
  } else {
    const homeAngle = (homeCount / total) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + homeAngle);
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 22; ctx.stroke();
    if (vipCount > 0) {
      ctx.beginPath(); ctx.arc(cx, cy, rad, -Math.PI / 2 + homeAngle, -Math.PI / 2 + Math.PI * 2);
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 22; ctx.stroke();
    }
  }
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillText(String(total), cx, cy + 5);

  const lx = w * 0.66;
  ctx.textAlign = 'left'; ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillStyle = '#38bdf8'; ctx.fillText(`● Home: ${homeCount}`, lx, cy - 10);
  ctx.fillStyle = '#fbbf24'; ctx.fillText(`● VIP: ${vipCount}`, lx, cy + 16);
}

function renderDailyTable(pts) {
  const tbody = document.getElementById('dashDailyTableBody');
  if (!tbody) return;
  tbody.innerHTML = pts.slice().reverse().map(p => `
    <tr>
      <td>${esc(p.label)}</td>
      <td style="color:#fde047;">${p.logins.toLocaleString()}</td>
      <td style="color:#7dd3fc;">${p.opened.toLocaleString()}</td>
      <td style="color:#38bdf8;">${p.verified.toLocaleString()}</td>
      <td style="color:#22c55e;">₹${p.money.toLocaleString()}</td>
    </tr>`).join('');
}

function renderDashboard() {
  const users = window.AdminApp.users || [];
  const tasks = window.AdminApp.tasks || [];
  const todayKey = dateKey(Date.now());
  let opened = 0, completed = 0, rsTotal = 0, loginToday = 0;

  users.forEach(u => {
    const st = getUserStats(u);
    opened += st.opened;
    completed += st.verified;
    rsTotal += st.rs;
    if (isUserLoggedInOnKey(u, todayKey)) loginToday++;
  });
  rsTotal += tasks.reduce((sum, t) => sum + Math.max(0, Number(t && t.adminRs || 0) || 0), 0);
  const activeTasks = tasks.filter(t => t && t.active !== false).length;

  document.getElementById('dashRs').textContent = '₹' + rsTotal.toLocaleString();
  document.getElementById('dashOpened').textContent = opened.toLocaleString();
  document.getElementById('dashCompleted').textContent = completed.toLocaleString();
  document.getElementById('dashLoginToday').textContent = String(loginToday);
  document.getElementById('dashPlayers').textContent = String(users.length);

  const rangeLabel = dashRange === '7d' ? '7 Days' : (dashRange === 'monthly' ? 'Monthly (Dates)' : '30 Days');
  document.getElementById('dashGraphTitle').textContent = `📅 ${rangeLabel} Graph (Money Earning & Verification)`;
  document.getElementById('dashBarTitle').textContent = `📊 Activity Breakdown (${rangeLabel})`;
  document.getElementById('dashTableTitle').textContent = `📆 Day-Wise Data (${rangeLabel})`;

  const pts = buildDateSeries(rsTotal, opened, completed, loginToday);
  drawLineGraph(pts);
  drawBarGraph(rsTotal, opened, completed, loginToday, activeTasks);
  drawPieGraph(tasks);
  renderDailyTable(pts);
}

window.onAdminDataUpdated = renderDashboard;
document.addEventListener('DOMContentLoaded', () => {
  renderDashboard();
  setInterval(renderDashboard, 3000);
});
window.addEventListener('resize', renderDashboard);
