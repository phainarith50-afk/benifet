// ============================================================
// UTILITY HELPERS
// ============================================================

function fmt(n) { return '$' + Number(n || 0).toFixed(2); }
function fmtDate(d) { if (!d) return '—'; return new Date(d).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }); }
function initials(name) { return (name || '?').split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase(); }
function avatarColor(name) {
  const colors = ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899'];
  let h = 0; for (let i = 0; i < (name||'').length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffffff;
  return colors[Math.abs(h) % colors.length];
}
function statusBadge(status) {
  const map = { Pending:'badge-pending', Approved:'badge-approved', Rejected:'badge-rejected' };
  const dot = { Pending:'🟡', Approved:'🟢', Rejected:'🔴' };
  return `<span class="badge ${map[status]||'badge-blue'}">${dot[status]||''} ${status}</span>`;
}
function relEmoji(rel) {
  const m = { Self:'👤', Spouse:'💑', Child:'👶' };
  return m[rel] || '👤';
}
function showToast(msg, type='success') {
  const c = document.getElementById('toast-container');
  if (!c) return;
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${type==='success'?'✅':'❌'}</span><span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}
function progressColor(pct) {
  if (pct < 50) return 'success'; if (pct < 80) return 'warning'; return 'danger';
}
function getDaysAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const d = Math.floor(diff / 86400000);
  return d === 0 ? 'Today' : d === 1 ? 'Yesterday' : `${d} days ago`;
}
function sanitize(str) {
  const d = document.createElement('div'); d.textContent = str||''; return d.innerHTML;
}

// ============================================================
// TOAST CONTAINER
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  const tc = document.createElement('div');
  tc.id = 'toast-container'; tc.className = 'toast-container';
  document.body.appendChild(tc);
});
