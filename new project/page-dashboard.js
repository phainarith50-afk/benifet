// ============================================================
// PAGE: DASHBOARD
// ============================================================
const DashboardPage = {
  async render(session) {
    const [staff, claims] = await Promise.all([API.getStaff(), API.getClaims()]);
    if (Auth.isAdminOrSubAdmin()) return this.renderAdmin(staff, claims);
    return this.renderUser(session, staff, claims);
  },

  renderAdmin(staff, claims) {
    const employees = staff.filter(s => s.relationship === 'Self' || s.relationship === 'Employee');
    const pending = claims.filter(c => c.status === 'Pending').length;
    const approved = claims.filter(c => c.status === 'Approved');
    const totalPaid = approved.reduce((s, c) => s + (c.reimbursement || 0), 0);
    const recent = [...claims].sort((a,b) => new Date(b.claimDate)-new Date(a.claimDate)).slice(0,6);
    const depts = {};
    employees.forEach(e => { depts[e.department] = (depts[e.department]||0)+1; });

    return `
    <div class="stats-grid">
      <div class="stat-card blue">
        <div class="stat-icon">👥</div>
        <div class="stat-value">${employees.length}</div>
        <div class="stat-label">Total Employees</div>
        <div class="stat-change">↑ ${staff.length} incl. family members</div>
      </div>
      <div class="stat-card purple">
        <div class="stat-icon">📋</div>
        <div class="stat-value">${claims.length}</div>
        <div class="stat-label">Total Claims</div>
        <div class="stat-change">🟡 ${pending} pending review</div>
      </div>
      <div class="stat-card green">
        <div class="stat-icon">✅</div>
        <div class="stat-value">${approved.length}</div>
        <div class="stat-label">Approved Claims</div>
        <div class="stat-change">${fmt(totalPaid)} reimbursed</div>
      </div>
      <div class="stat-card orange">
        <div class="stat-icon">⏳</div>
        <div class="stat-value">${pending}</div>
        <div class="stat-label">Pending Review</div>
        <div class="stat-change">${pending>0?'Action required':'All up to date'}</div>
      </div>
    </div>
    <div class="dashboard-grid">
      <div class="card">
        <div class="card-header">
          <div><div class="card-title">Recent Claims Activity</div><div class="card-subtitle">Latest claim submissions</div></div>
          <button class="btn btn-secondary btn-sm" onclick="App.navigate('claims')">View All</button>
        </div>
        ${recent.map(c => `
          <div class="activity-item">
            <div class="activity-dot" style="background:${c.status==='Approved'?'var(--success)':c.status==='Rejected'?'var(--danger)':'var(--warning)'}"></div>
            <div>
              <div class="activity-text"><b>${sanitize(c.empName)}</b> submitted a <b>${c.category}</b> claim — ${fmt(c.amount)}</div>
              <div class="activity-time">${getDaysAgo(c.claimDate)} &nbsp;|&nbsp; ${statusBadge(c.status)}</div>
            </div>
          </div>`).join('')}
      </div>
      <div>
        <div class="card mb-16">
          <div class="card-header"><div class="card-title">Departments</div></div>
          ${Object.entries(depts).map(([dept,cnt]) => `
            <div class="budget-item">
              <div class="budget-header"><span class="budget-label">${dept}</span><span class="text-sm font-semibold">${cnt}</span></div>
              <div class="progress-bar"><div class="progress-fill" style="width:${Math.round(cnt/employees.length*100)}%"></div></div>
            </div>`).join('')}
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">Quick Actions</div></div>
          <div style="display:flex;flex-direction:column;gap:8px">
            <button class="btn btn-secondary" onclick="App.navigate('employees')">👥 Employee Directory</button>
            <button class="btn btn-secondary" onclick="App.navigate('new-claim')">➕ New Claim</button>
            <button class="btn btn-secondary" onclick="App.navigate('staff')">📋 Staff List</button>
            <button class="btn btn-secondary" onclick="App.navigate('benefits')">📄 Benefits Plan</button>
          </div>
        </div>
      </div>
    </div>`;
  },

  async renderUser(session, staff, claims) {
    const me = staff.find(s => String(s.id) === String(session.empId));
    if (!me) return `<div class="empty-state"><div class="empty-icon">⚠️</div><p>Employee data not found.</p></div>`;
    const family = API.getGroupMembers(me.group, staff);
    const myClaims = API.getEmployeeClaims(me.group, claims);
    const opdUsed = API.calcTotalOpdUsed(me.group, claims);
    const opdBudget = me.opdPackage || 0;
    const opdPct = opdBudget > 0 ? Math.min(100, Math.round(opdUsed/opdBudget*100)) : 0;
    const limited = ['COVID','Optical','Physiotherapy'];
    const recent = [...myClaims].sort((a,b)=>new Date(b.claimDate)-new Date(a.claimDate)).slice(0,5);

    return `
    <div class="profile-header">
      <div class="profile-avatar" style="background:${avatarColor(me.name)}">${initials(me.name)}</div>
      <div class="profile-info">
        <h2>${sanitize(me.name)}</h2>
        <p>${me.position} &nbsp;|&nbsp; ${me.department} &nbsp;|&nbsp; ${me.level}</p>
        <p class="mt-4"><span class="badge badge-purple">Group: ${me.group}</span> <span class="badge badge-blue ml-8">${me.id}</span></p>
      </div>
      <div style="margin-left:auto">
        <button class="btn btn-primary btn-sm" onclick="App.navigate('new-claim')">➕ Submit Claim</button>
      </div>
    </div>
    <div class="dashboard-grid">
      <div>
        <div class="card mb-16">
          <div class="card-header"><div class="card-title">OPD Budget Overview</div><div class="card-subtitle">Annual package: ${fmt(opdBudget)}</div></div>
          <div class="budget-item mt-8">
            <div class="budget-header">
              <span class="budget-label">Total Used</span>
              <span class="budget-amounts">${fmt(opdUsed)} / ${fmt(opdBudget)}</span>
            </div>
            <div class="progress-bar"><div class="progress-fill ${progressColor(opdPct)}" style="width:${opdPct}%"></div></div>
            <div class="text-xs text-muted mt-4">${fmt(Math.max(0,opdBudget-opdUsed))} remaining</div>
          </div>
          ${limited.map(cat => {
            const used = API.calcBudgetUsed(me.group, cat, claims);
            const lim = BENEFIT_LIMITS[cat] || 0;
            const pct = lim > 0 ? Math.min(100, Math.round(used/lim*100)) : 0;
            return `<div class="budget-item mt-16">
              <div class="budget-header"><span class="budget-label">${cat}</span><span class="budget-amounts">${fmt(used)} / ${fmt(lim)}</span></div>
              <div class="progress-bar"><div class="progress-fill ${progressColor(pct)}" style="width:${pct}%"></div></div>
            </div>`;
          }).join('')}
        </div>
        <div class="card">
          <div class="card-header">
            <div><div class="card-title">Recent Claims</div></div>
            <button class="btn btn-secondary btn-sm" onclick="App.navigate('claims')">View All</button>
          </div>
          ${recent.length===0?`<div class="empty-state"><div class="empty-icon">📭</div><p>No claims submitted yet.</p></div>`:
          `<div class="table-wrapper"><table>
            <thead><tr><th>Date</th><th>Category</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>${recent.map(c=>`<tr>
              <td>${fmtDate(c.claimDate)}</td>
              <td>${c.category}</td>
              <td>${fmt(c.amount)}</td>
              <td>${statusBadge(c.status)}</td>
            </tr>`).join('')}</tbody>
          </table></div>`}
        </div>
      </div>
      <div>
        <div class="card mb-16">
          <div class="card-header"><div class="card-title">Family Members</div></div>
          <div style="display:flex;flex-direction:column;gap:10px">
            ${family.map(m=>`
              <div class="member-row" style="padding:10px;background:rgba(255,255,255,0.03);border-radius:8px;">
                <div class="family-avatar" style="background:${avatarColor(m.name)}">${relEmoji(m.relationship)}</div>
                <div>
                  <div class="font-semibold text-sm">${sanitize(m.name)}</div>
                  <div class="text-xs text-muted">${m.relationship} &nbsp;|&nbsp; ${m.sex}</div>
                </div>
              </div>`).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">Quick Actions</div></div>
          <div style="display:flex;flex-direction:column;gap:8px">
            <button class="btn btn-primary btn-sm" onclick="App.navigate('new-claim')">➕ Submit New Claim</button>
            <button class="btn btn-secondary btn-sm" onclick="App.navigate('benefits')">📄 View Benefits Plan</button>
            <button class="btn btn-secondary btn-sm" onclick="App.navigate('claims')">📋 My Claims History</button>
          </div>
        </div>
      </div>
    </div>`;
  },
};
