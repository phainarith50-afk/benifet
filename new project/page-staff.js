// ============================================================
// PAGE: STAFF LIST
// ============================================================
const StaffListPage = {
  _staff: [],

  async render() {
    this._staff = await API.getStaff();
    const groups = {};
    this._staff.forEach(s => {
      const g = s.group || s.id;
      if (!groups[g]) groups[g] = [];
      groups[g].push(s);
    });
    const depts = [...new Set(this._staff.filter(s=>s.relationship==='Self' || s.relationship==='Employee').map(s=>s.department))];

    return `
    <div class="filter-bar">
      <input type="text" id="sl-search" placeholder="🔍 Search name, ID or group…">
      <select id="sl-dept">
        <option value="">All Departments</option>
        ${depts.map(d=>`<option>${d}</option>`).join('')}
      </select>
      <span class="text-muted text-sm" style="margin-left:auto;margin-right:16px">
        ${Object.keys(groups).length} groups &nbsp;|&nbsp; ${this._staff.length} total members
      </span>
      ${Auth.isAdmin() ? `<button class="btn btn-primary btn-sm" onclick="StaffListPage.openStaffModal()">➕ Add Staff</button>` : ''}
    </div>
    <div id="staff-groups">
      ${this.renderGroups(groups)}
    </div>
    
    <!-- Staff Modal -->
    <div class="modal-overlay" id="staff-modal">
      <div class="modal" style="width:100%;max-width:500px">
        <div class="modal-header">
          <div class="modal-title" id="staff-modal-title">Add Staff</div>
          <button class="modal-close" onclick="document.getElementById('staff-modal').classList.remove('active')">✕</button>
        </div>
        <div style="padding:20px;max-height:70vh;overflow-y:auto">
          <div id="staff-form-error" class="text-xs" style="color:var(--danger);margin-bottom:16px;display:none"></div>
          
          <div class="form-field"><label>Name *</label><input type="text" id="sm-name"></div>
          <div class="form-field"><label>ID Employee *</label><input type="text" id="sm-id"></div>
          <div class="form-field"><label>Employee Group *</label><input type="text" id="sm-group"></div>
          <div class="form-field"><label>Relationship *</label>
            <select id="sm-relationship">
              <option>Employee</option><option>Self</option><option>Spouse</option><option>Child</option>
            </select>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <div class="form-field"><label>Sex</label>
              <select id="sm-sex"><option>M</option><option>F</option></select>
            </div>
            <div class="form-field"><label>Date of Birth</label><input type="date" id="sm-dob"></div>
          </div>
          <div class="form-field"><label>Department</label><input type="text" id="sm-dept"></div>
          <div class="form-field"><label>Position</label><input type="text" id="sm-position"></div>
          <div class="form-field"><label>Cost Center</label><input type="text" id="sm-cost"></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <div class="form-field"><label>Level</label><input type="text" id="sm-level"></div>
            <div class="form-field"><label>OPD Package</label><input type="text" id="sm-opd"></div>
          </div>
          
          <button class="btn btn-primary" id="sm-save-btn" style="width:100%;margin-top:16px" onclick="StaffListPage.saveMember()">Save Member</button>
        </div>
      </div>
    </div>`;
  },

  renderGroups(groups) {
    return Object.entries(groups).map(([gid, members]) => {
      const primary = members.find(m=>m.relationship==='Self' || m.relationship==='Employee') || members[0];
      return `
      <div class="group-section" data-group="${gid}">
        <div class="group-header" onclick="this.nextElementSibling.style.display=this.nextElementSibling.style.display==='none'?'block':'none'">
          <span style="font-size:20px">👥</span>
          <div>
            <span class="group-id">${gid}</span>
            <span class="text-xs text-muted" style="margin-left:10px">${primary.department} | ${primary.costCenter}</span>
          </div>
          <div class="group-count">${members.length} member${members.length>1?'s':''} &nbsp;▼</div>
        </div>
        <div class="group-members">
          ${members.map(m => `
            <div class="member-row" data-name="${String(m.name||'').toLowerCase()}" data-id="${String(m.id||'').toLowerCase()}" data-dept="${m.department||''}">
              <div class="emp-avatar" style="width:38px;height:38px;font-size:14px;background:${avatarColor(m.name)}">${initials(m.name)}</div>
              <div style="flex:1;min-width:0">
                <div class="font-semibold text-sm">${sanitize(m.name)}</div>
                <div class="text-xs text-muted">${m.relationship} &nbsp;|&nbsp; ${m.id}</div>
              </div>
              <div class="text-xs text-muted" style="text-align:right">
                <div>${m.sex} &nbsp;|&nbsp; Age ${m.age}</div>
                <div>${m.position !== '-' ? m.position : ''}</div>
              </div>
              <div style="margin-left:16px;text-align:right">
                <span class="badge ${m.relationship==='Self' || m.relationship==='Employee'?'badge-purple':'badge-blue'}">${m.relationship}</span>
              </div>
              ${Auth.isAdmin() ? `<button class="btn btn-secondary btn-sm" style="margin-left:10px" onclick="StaffListPage.openStaffModal('${m.id}','${m.name.replace(/'/g, "\\'")}')">✏️</button>` : ''}
            </div>`).join('')}
        </div>
      </div>`;
    }).join('');
  },

  openStaffModal(empId = null, name = null) {
    const isEdit = empId && name;
    document.getElementById('staff-modal-title').textContent = isEdit ? 'Edit Staff Member' : 'Add New Staff';
    document.getElementById('staff-form-error').style.display = 'none';
    
    let m = {
      name: '', id: '', group: '', relationship: 'Employee', sex: 'M', dob: '', 
      department: '', position: '', costCenter: '', level: '', opdPackage: ''
    };
    
    if (isEdit) {
      const found = this._staff.find(s => String(s.id) === String(empId) && String(s.name).toLowerCase() === String(name).toLowerCase());
      if (found) m = { ...found };
    }
    
    document.getElementById('sm-name').value = m.name;
    document.getElementById('sm-id').value = m.id;
    document.getElementById('sm-group').value = m.group;
    document.getElementById('sm-relationship').value = m.relationship;
    document.getElementById('sm-sex').value = m.sex;
    document.getElementById('sm-dob').value = m.dob ? new Date(m.dob).toISOString().split('T')[0] : '';
    document.getElementById('sm-dept').value = m.department || '';
    document.getElementById('sm-position').value = m.position === '-' ? '' : m.position || '';
    document.getElementById('sm-cost').value = m.costCenter || '';
    document.getElementById('sm-level').value = m.level === '-' ? '' : m.level || '';
    document.getElementById('sm-opd').value = m.opdPackage === '-' ? '' : m.opdPackage || '';
    
    document.getElementById('sm-save-btn').dataset.no = isEdit ? m.no : '';
    document.getElementById('staff-modal').classList.add('active');
  },

  async saveMember() {
    const btn = document.getElementById('sm-save-btn');
    const err = document.getElementById('staff-form-error');
    err.style.display = 'none';
    
    const member = {
      no: btn.dataset.no,
      name: document.getElementById('sm-name').value.trim(),
      id: document.getElementById('sm-id').value.trim(),
      group: document.getElementById('sm-group').value.trim(),
      relationship: document.getElementById('sm-relationship').value,
      sex: document.getElementById('sm-sex').value,
      dob: document.getElementById('sm-dob').value,
      department: document.getElementById('sm-dept').value.trim(),
      position: document.getElementById('sm-position').value.trim(),
      costCenter: document.getElementById('sm-cost').value.trim(),
      level: document.getElementById('sm-level').value.trim(),
      opdPackage: document.getElementById('sm-opd').value.trim()
    };
    
    if (!member.name || !member.id || !member.group) {
      err.style.display = 'block';
      err.textContent = 'Name, ID Employee, and Employee Group are required.';
      return;
    }
    
    btn.textContent = 'Saving...';
    btn.disabled = true;
    
    try {
      await API.saveStaff(member);
      showToast('Staff saved successfully!', 'success');
      document.getElementById('staff-modal').classList.remove('active');
      App.navigate('staff'); // reload page
    } catch (e) {
      err.style.display = 'block';
      err.textContent = 'Failed to save staff member.';
    } finally {
      btn.textContent = 'Save Member';
      btn.disabled = false;
    }
  },

  init() {
    const search = document.getElementById('sl-search');
    const deptF = document.getElementById('sl-dept');
    const update = () => {
      const q = search.value.toLowerCase();
      const dept = deptF.value;
      const groups = {};
      let filtered = this._staff;
      if (q) filtered = filtered.filter(s => String(s.name||'').toLowerCase().includes(q) || String(s.id||'').toLowerCase().includes(q) || String(s.group||'').toLowerCase().includes(q));
      if (dept) filtered = filtered.filter(s => s.department === dept);
      filtered.forEach(s => { 
        const g = s.group || s.id;
        if (!groups[g]) groups[g] = []; 
        groups[g].push(s); 
      });
      document.getElementById('staff-groups').innerHTML = this.renderGroups(groups);
    };
    search.addEventListener('input', update);
    deptF.addEventListener('change', update);
  },
};
