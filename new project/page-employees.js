// ============================================================
// PAGE: EMPLOYEE DIRECTORY
// ============================================================
const EmployeesPage = {
  _staff: [], _claims: [],

  async render() {
    [this._staff, this._claims] = await Promise.all([API.getStaff(), API.getClaims()]);
    let employees = this._staff.filter(s => s.relationship === 'Self' || s.relationship === 'Employee');
    if (Auth.isUser()) {
      const session = Auth.getSession();
      employees = employees.filter(s => String(s.id) === String(session.empId));
    }
    const depts = [...new Set(employees.map(e => e.department))];
    return `
    <div class="filter-bar">
      <input type="text" id="emp-search" placeholder="🔍 Search name or ID…" style="min-width:220px">
      <select id="emp-dept-filter">
        <option value="">All Departments</option>
        ${depts.map(d=>`<option value="${d}">${d}</option>`).join('')}
      </select>
      <select id="emp-view">
        <option value="grid">Grid View</option>
        <option value="list">List View</option>
      </select>
    </div>
    <div id="emp-grid" class="employee-grid">
      ${this.renderCards(employees)}
    </div>`;
  },

  renderCards(employees) {
    if (!employees.length) return `<div class="empty-state"><div class="empty-icon">👥</div><p>No employees found.</p></div>`;
    return employees.map(e => {
      const groupId = e.group || e.id;
      const family = API.getGroupMembers(groupId, this._staff);
      const hasFamily = family.length > 1;
      const opdUsed = API.calcTotalOpdUsed(groupId, this._claims);
      const pct = e.opdPackage > 0 ? Math.min(100, Math.round(opdUsed / e.opdPackage * 100)) : 0;
      return `
      <div class="employee-card" onclick="EmployeeDetailPage.open('${groupId}')">
        ${hasFamily ? `<span class="group-badge">👥 ${family.length} members</span>` : ''}
        <div class="employee-card-header">
          <div class="emp-avatar" style="background:${avatarColor(e.name)}">${initials(e.name)}</div>
          <div>
            <div class="emp-name">${sanitize(e.name)}</div>
            <div class="emp-position">${e.position}</div>
          </div>
        </div>
        <div class="emp-meta">
          <span class="emp-meta-item">🏢 ${e.department}</span>
          <span class="emp-meta-item">📊 ${e.level}</span>
          <span class="emp-meta-item">🔑 ${e.id}</span>
        </div>
        <div class="mt-12">
          <div class="budget-header" style="font-size:12px;margin-bottom:5px">
            <span class="text-muted">OPD Budget</span>
            <span>${fmt(opdUsed)} / ${fmt(e.opdPackage)}</span>
          </div>
          <div class="progress-bar"><div class="progress-fill ${progressColor(pct)}" style="width:${pct}%"></div></div>
        </div>
      </div>`;
    }).join('');
  },

  init() {
    const search = document.getElementById('emp-search');
    const deptFilter = document.getElementById('emp-dept-filter');
    const update = () => {
      const q = search.value.toLowerCase();
      const dept = deptFilter.value;
      let list = this._staff.filter(s => s.relationship === 'Self' || s.relationship === 'Employee');
      if (Auth.isUser()) {
        const session = Auth.getSession();
        list = list.filter(s => String(s.id) === String(session.empId));
      }
      if (q) list = list.filter(e => String(e.name||'').toLowerCase().includes(q) || String(e.id||'').toLowerCase().includes(q));
      if (dept) list = list.filter(e => e.department === dept);
      document.getElementById('emp-grid').innerHTML = this.renderCards(list);
    };
    search.addEventListener('input', update);
    deptFilter.addEventListener('change', update);
  },
};

// ============================================================
// PAGE: EMPLOYEE DETAIL MODAL
// ============================================================
const EmployeeDetailPage = {
  async open(group) {
    const [staff, claims] = await Promise.all([API.getStaff(), API.getClaims()]);
    const members = API.getGroupMembers(group, staff);
    const primary = members.find(m => m.relationship === 'Self' || m.relationship === 'Employee') || members[0];
    const groupClaims = API.getEmployeeClaims(group, claims);
    const opdUsed = API.calcTotalOpdUsed(group, claims);
    const opdBudget = primary.opdPackage || 0;
    const opdPct = opdBudget > 0 ? Math.min(100, Math.round(opdUsed/opdBudget*100)) : 0;
    const limited = ['COVID','Optical','Physiotherapy'];

    const modal = document.getElementById('detail-modal');
    const body = document.getElementById('detail-modal-body');
    body.innerHTML = `
      <div style="display:flex;align-items:center;gap:18px;margin-bottom:24px">
        <div class="profile-avatar" style="width:64px;height:64px;font-size:24px;background:${avatarColor(primary.name)}">${initials(primary.name)}</div>
        <div>
          <div style="font-size:18px;font-weight:700">${sanitize(primary.name)}</div>
          <div class="text-muted text-sm">${primary.position} | ${primary.department} | ${primary.level}</div>
          <div class="mt-4">
            <span class="badge badge-purple">Group: ${group}</span>
            <span class="badge badge-blue" style="margin-left:6px">${primary.id}</span>
          </div>
        </div>
      </div>

      ${members.length > 1 ? `
      <div class="card mb-16" style="padding:16px">
        <div class="card-title mb-12" style="font-size:13px">Family Members</div>
        <div class="family-grid">
          ${members.map(m=>`
            <div class="family-card">
              <div class="family-avatar" style="background:${avatarColor(m.name)}">${relEmoji(m.relationship)}</div>
              <div class="family-name">${sanitize(m.name)}</div>
              <div class="family-rel">${m.relationship} | ${m.sex}</div>
            </div>`).join('')}
        </div>
      </div>` : ''}

      <div class="card mb-16" style="padding:16px">
        <div class="card-title mb-16" style="font-size:13px">Benefits Budget</div>
        <div class="budget-item">
          <div class="budget-header">
            <span class="budget-label">Total OPD Package</span>
            <span class="budget-amounts">${fmt(opdUsed)} / ${fmt(opdBudget)}</span>
          </div>
          <div class="progress-bar"><div class="progress-fill ${progressColor(opdPct)}" style="width:${opdPct}%"></div></div>
          <div class="text-xs text-muted mt-4">${fmt(Math.max(0,opdBudget-opdUsed))} remaining</div>
        </div>
        ${limited.map(cat => {
          const used = API.calcBudgetUsed(group, cat, claims);
          const lim = BENEFIT_LIMITS[cat] || 0;
          const pct = lim > 0 ? Math.min(100, Math.round(used/lim*100)) : 0;
          return `<div class="budget-item mt-12">
            <div class="budget-header"><span class="budget-label">${cat} Limit</span><span class="budget-amounts">${fmt(used)} / ${fmt(lim)}</span></div>
            <div class="progress-bar"><div class="progress-fill ${progressColor(pct)}" style="width:${pct}%"></div></div>
          </div>`;
        }).join('')}
      </div>

      <div>
        <div class="section-header"><div class="card-title" style="font-size:13px">Claims History (${groupClaims.length})</div></div>
        ${groupClaims.length === 0 ? `<div class="empty-state" style="padding:24px"><div class="empty-icon">📭</div><p>No claims yet.</p></div>` :
        `<div class="table-wrapper"><table>
          <thead><tr><th>ID</th><th>Date</th><th>Category</th><th>Amount</th><th>Reimb.</th><th>Status</th></tr></thead>
          <tbody>${groupClaims.map(c=>`<tr>
            <td class="text-xs text-muted">${c.id}</td>
            <td>${fmtDate(c.claimDate)}</td>
            <td><span class="badge badge-blue">${c.category}</span></td>
            <td>${fmt(c.amount)}</td>
            <td>${fmt(c.reimbursement)}</td>
            <td>${statusBadge(c.status)}</td>
          </tr>`).join('')}</tbody>
        </table></div>`}
      </div>`;

    modal.classList.add('active');
  },

  close() {
    document.getElementById('detail-modal').classList.remove('active');
  },
};
