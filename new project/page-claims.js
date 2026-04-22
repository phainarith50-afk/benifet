// ============================================================
// PAGE: CLAIMS DASHBOARD
// ============================================================
const ClaimsDashboardPage = {
  _claims: [], _staff: [],

  async render(session) {
    [this._claims, this._staff] = await Promise.all([API.getClaims(), API.getStaff()]);
    let claims = this._claims;
    if (Auth.isUser()) {
      claims = API.getEmployeeClaims(session.empId, claims);
    }
    const categories = [...new Set(this._claims.map(c => c.category))];
    return `
    <div class="filter-bar">
      <input type="text" id="cl-search" placeholder="🔍 Search name or ID…">
      <select id="cl-status">
        <option value="">All Statuses</option>
        <option>Pending</option><option>Approved</option><option>Rejected</option>
      </select>
      <select id="cl-cat">
        <option value="">All Categories</option>
        ${categories.map(c=>`<option>${c}</option>`).join('')}
      </select>
      <span class="text-muted text-sm" style="margin-left:auto">
        Showing <b id="cl-count">${claims.length}</b> claims
      </span>
    </div>
    <div class="card">
      <div class="table-wrapper">
        <table id="claims-table">
          <thead><tr>
            <th>ID</th><th>Employee</th><th>Date</th><th>Category</th>
            <th>Amount</th><th>Reimb.</th><th>Status</th>
            ${Auth.isAdmin() ? '<th>Actions</th>' : ''}
          </tr></thead>
          <tbody id="claims-tbody">
            ${this.renderRows(claims)}
          </tbody>
        </table>
      </div>
    </div>
    <!-- Review Modal -->
    <div class="modal-overlay" id="review-modal">
      <div class="modal">
        <div class="modal-header">
          <div class="modal-title">Review Claim</div>
          <button class="modal-close" onclick="document.getElementById('review-modal').classList.remove('active')">✕</button>
        </div>
        <div id="review-modal-body"></div>
      </div>
    </div>
    <!-- Preview Modal -->
    <div class="modal-overlay" id="preview-modal" style="z-index: 1000">
      <div class="modal" style="width: 90%; max-width: 1000px; height: 90vh; display: flex; flex-direction: column; padding: 0;">
        <div class="modal-header" style="padding: 16px 24px; border-bottom: 1px solid rgba(255,255,255,0.1);">
          <div class="modal-title">Receipt Preview</div>
          <button class="modal-close" onclick="document.getElementById('preview-modal').classList.remove('active')">✕</button>
        </div>
        <div id="preview-modal-body" style="flex: 1; min-height: 0; background: #f8f9fa; border-radius: 0 0 var(--radius) var(--radius); overflow: hidden;"></div>
      </div>
    </div>`;
  },

  renderRows(claims) {
    if (!claims.length) return `<tr><td colspan="8" style="text-align:center;padding:32px;color:var(--text-muted)">No claims found.</td></tr>`;
    return claims.map(c => `
      <tr>
        <td class="text-xs text-muted">${c.id}</td>
        <td>
          <div class="font-semibold text-sm">${sanitize(c.empName)}</div>
          <div class="text-xs text-muted">${c.group}</div>
        </td>
        <td class="text-sm">${fmtDate(c.claimDate)}</td>
        <td><span class="badge badge-blue">${c.category}</span><br><span class="text-xs text-muted">${sanitize(c.subCategory||'')}</span></td>
        <td class="font-semibold">${fmt(c.amount)}</td>
        <td class="text-accent font-semibold">${fmt(c.reimbursement)}</td>
        <td>${statusBadge(c.status)}</td>
        ${Auth.isAdmin() ? `<td>
          ${c.status === 'Pending' ? `
            <button class="btn btn-success btn-sm" onclick="ClaimsDashboardPage.openReview('${c.id}')">Review</button>
          ` : `<button class="btn btn-secondary btn-sm" onclick="ClaimsDashboardPage.openReview('${c.id}')">Details</button>`}
        </td>` : ''}
      </tr>`).join('');
  },

  async openReview(claimId) {
    const claims = await API.getClaims();
    const c = claims.find(x => x.id === claimId);
    if (!c) return;
    const body = document.getElementById('review-modal-body');
    const isAdmin = Auth.isAdmin();
    body.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px">
        <div><div class="text-xs text-muted">Claim ID</div><div class="font-semibold">${c.id}</div></div>
        <div><div class="text-xs text-muted">Employee</div><div class="font-semibold">${sanitize(c.empName)}</div></div>
        <div><div class="text-xs text-muted">Category</div><div>${c.category} — ${sanitize(c.subCategory||'')}</div></div>
        <div><div class="text-xs text-muted">Invoice Date</div><div>${fmtDate(c.invoiceDate)}</div></div>
        <div><div class="text-xs text-muted">Amount</div><div class="font-semibold">${fmt(c.amount)}</div></div>
        <div><div class="text-xs text-muted">Reimbursement (80%)</div><div class="text-accent font-semibold">${fmt(c.reimbursement)}</div></div>
        <div style="grid-column:1/-1"><div class="text-xs text-muted">Description</div><div>${sanitize(c.description||'—')}</div></div>
        <div style="grid-column:1/-1"><div class="text-xs text-muted">Current Status</div><div>${statusBadge(c.status)}</div></div>
        ${c.fileUrl && !c.fileUrl.startsWith('Error') ? `
        <div style="grid-column:1/-1">
          <div class="text-xs text-muted mb-4">Attached Receipt</div>
          <button class="btn btn-secondary btn-sm" onclick="ClaimsDashboardPage.openPreview('${c.fileUrl.replace(/\/view.*/, '/preview')}')">📄 Open Large Preview</button>
        </div>` : ''}
        ${c.fileUrl && c.fileUrl.startsWith('Error') ? `<div style="grid-column:1/-1"><div class="text-xs" style="color:var(--danger)">Upload Error</div><div>${c.fileUrl}</div></div>` : ''}
        ${c.notes ? `<div style="grid-column:1/-1"><div class="text-xs text-muted">Notes</div><div>${sanitize(c.notes)}</div></div>` : ''}
      </div>
      ${isAdmin && c.status === 'Pending' ? `
      <div class="divider"></div>
      <div class="form-field mt-16">
        <label>Admin Notes</label>
        <textarea id="review-notes" placeholder="Add notes (optional)…">${c.notes||''}</textarea>
      </div>
      <div style="display:flex;gap:10px;margin-top:14px">
        <button class="btn btn-success" onclick="ClaimsDashboardPage.doReview('${c.id}','Approved')">✅ Approve</button>
        <button class="btn btn-danger" onclick="ClaimsDashboardPage.doReview('${c.id}','Rejected')">❌ Reject</button>
        <button class="btn btn-secondary" onclick="document.getElementById('review-modal').classList.remove('active')">Cancel</button>
      </div>` : `
      <button class="btn btn-secondary mt-16" onclick="document.getElementById('review-modal').classList.remove('active')">Close</button>`}
    `;
    document.getElementById('review-modal').classList.add('active');
  },

  openPreview(url) {
    const body = document.getElementById('preview-modal-body');
    body.innerHTML = `<iframe src="${url}" style="width:100%;height:100%;border:none;"></iframe>`;
    document.getElementById('preview-modal').classList.add('active');
  },

  async doReview(claimId, status) {
    const notes = document.getElementById('review-notes')?.value || '';
    const session = Auth.getSession();
    await API.updateClaimStatus(claimId, status, notes, session.username);
    document.getElementById('review-modal').classList.remove('active');
    showToast(`Claim ${status.toLowerCase()} successfully.`, 'success');
    // Refresh table
    const claims = await API.getClaims();
    let filtered = claims;
    if (Auth.isUser()) filtered = API.getEmployeeClaims(session.empId, claims);
    document.getElementById('claims-tbody').innerHTML = this.renderRows(filtered);
    document.getElementById('cl-count').textContent = filtered.length;
  },

  init(session) {
    const search = document.getElementById('cl-search');
    const statusF = document.getElementById('cl-status');
    const catF = document.getElementById('cl-cat');
    const update = () => {
      const q = search.value.toLowerCase();
      const st = statusF.value;
      const cat = catF.value;
      let list = this._claims;
      if (Auth.isUser()) list = API.getEmployeeClaims(session.empId, list);
      if (q) list = list.filter(c => c.empName.toLowerCase().includes(q) || c.id.toLowerCase().includes(q));
      if (st) list = list.filter(c => c.status === st);
      if (cat) list = list.filter(c => c.category === cat);
      document.getElementById('claims-tbody').innerHTML = this.renderRows(list);
      document.getElementById('cl-count').textContent = list.length;
    };
    search.addEventListener('input', update);
    statusF.addEventListener('change', update);
    catF.addEventListener('change', update);
  },
};
