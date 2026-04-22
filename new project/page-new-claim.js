// ============================================================
// PAGE: NEW CLAIM FORM
// ============================================================
const NewClaimPage = {
  _staff: [],

  async render(session) {
    this._staff = await API.getStaff();
    const isUser = Auth.isUser();
    const categories = ['OPD', 'Dental', 'COVID', 'Optical', 'Physiotherapy', 'Gym'];
    const subCats = {
      OPD: ['Health Check Up','Doctor Consultations','Prescribed Medicines','Basic Diagnostic Test','Vaccination'],
      Dental: ['Preventive Care: Cleaning/Scaling/Polishing','Filling','Extraction','Root Canal','Dental X-ray'],
      COVID: ['Mask/Sanitizer/Thermometer','Rapid Test'],
      Optical: ['Eyesight Consultation','Diagnostic Test','Eyeglasses (Lenses+Frames)','Contact Lenses'],
      Physiotherapy: ['Physiotherapy Session'],
      Gym: ['Fitness Center Membership','Yoga/Pilates Membership','Fitness App Subscription'],
    };
    const subCatsJson = JSON.stringify(subCats).replace(/"/g,'&quot;');
    const today = new Date().toISOString().split('T')[0];

    let defaultName = '';
    if (isUser) {
      const me = this._staff.find(s => s.id === session.empId);
      if (me) defaultName = me.name;
    }

    const employeeOptions = isUser
      ? API.getGroupMembers(session.empId, this._staff).map(e=>`<option value="${e.name}">${e.name} (${e.relationship})</option>`).join('')
      : this._staff.map(e=>`<option value="${e.name}">${e.name} (${e.relationship})</option>`).join('');

    return `
    <div style="max-width:780px;margin:0 auto">
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">📝 Submit New Claim</div>
            <div class="card-subtitle">80% of eligible expenses will be reimbursed</div>
          </div>
        </div>

        <div class="form-grid">
          <div class="form-field">
            <label>Employee Name *</label>
            ${isUser
              ? `<select id="nc-name">${employeeOptions}</select>`
              : `<input type="text" id="nc-name" list="nc-name-list" placeholder="Type to search…" autocomplete="off">
                 <datalist id="nc-name-list">${employeeOptions}</datalist>`}
          </div>
          <div class="form-field">
            <label>Employee ID</label>
            <input type="text" id="nc-empid" readonly placeholder="Auto-filled">
          </div>
          <div class="form-field">
            <label>Employee Group</label>
            <input type="text" id="nc-group" readonly placeholder="Auto-filled">
          </div>
          <div class="form-field">
            <label>Department</label>
            <input type="text" id="nc-dept" readonly placeholder="Auto-filled">
          </div>
        </div>

        <div class="divider"></div>

        <div class="form-grid">
          <div class="form-field">
            <label>Claim Category *</label>
            <select id="nc-category" data-subcats="${subCatsJson}">
              <option value="">— Select Category —</option>
              ${categories.map(c=>`<option value="${c}">${c}</option>`).join('')}
            </select>
          </div>
          <div class="form-field">
            <label>Sub-Category *</label>
            <select id="nc-subcategory">
              <option value="">— Select Category first —</option>
            </select>
          </div>
          <div class="form-field">
            <label>Invoice Date *</label>
            <input type="date" id="nc-invoice-date" max="${today}">
          </div>
          <div class="form-field">
            <label>Claim Submission Date</label>
            <input type="date" id="nc-claim-date" value="${today}" readonly>
          </div>
        </div>

        <div class="form-field mt-8">
          <label>Description</label>
          <textarea id="nc-description" placeholder="Describe the medical service or item…"></textarea>
        </div>

        <div class="form-grid mt-8">
          <div class="form-field">
            <label>Actual Amount (USD) *</label>
            <input type="number" id="nc-amount" placeholder="0.00" min="0" step="0.01">
          </div>
          <div class="reimbursement-box">
            <div class="reimburse-amount" id="nc-reimburse">$0.00</div>
            <div class="reimburse-label">Estimated Reimbursement (80%)</div>
          </div>
        </div>

        <div id="nc-limit-warning" style="display:none;margin-top:12px" class="login-error"></div>

        <div class="form-field mt-16">
          <label>Upload Receipt / Invoice</label>
          <div class="file-upload" id="nc-file-drop" onclick="document.getElementById('nc-file-input').click()">
            <input type="file" id="nc-file-input" accept=".jpg,.jpeg,.png,.pdf">
            <div style="font-size:28px;margin-bottom:8px">📎</div>
            <div class="text-sm font-semibold">Click to upload or drag & drop</div>
            <div class="text-xs text-muted mt-4">JPG, PNG, PDF accepted</div>
            <div id="nc-file-name" class="text-xs text-accent mt-8"></div>
          </div>
        </div>

        <div id="nc-form-error" class="login-error mt-8"></div>
        <div style="display:flex;gap:12px;margin-top:20px">
          <button class="btn btn-primary" id="nc-submit-btn">Submit Claim</button>
          <button class="btn btn-secondary" onclick="App.navigate('claims')">Cancel</button>
        </div>
      </div>
    </div>`;
  },

  init(session) {
    const isUser = Auth.isUser();
    const staff = this._staff;
    const nameInput = document.getElementById('nc-name');
    const empIdInput = document.getElementById('nc-empid');
    const groupInput = document.getElementById('nc-group');
    const deptInput = document.getElementById('nc-dept');
    const catSel = document.getElementById('nc-category');
    const subCatSel = document.getElementById('nc-subcategory');
    const amountInput = document.getElementById('nc-amount');
    const reimburseEl = document.getElementById('nc-reimburse');
    const limitWarn = document.getElementById('nc-limit-warning');
    const fileInput = document.getElementById('nc-file-input');
    const fileName = document.getElementById('nc-file-name');
    const errBox = document.getElementById('nc-form-error');
    const subCats = JSON.parse(catSel.dataset.subcats.replace(/&quot;/g, '"'));

    const fillEmployee = (name) => {
      const cleanName = name.split('(')[0].trim(); // strip '(Relationship)' if present
      const selected = staff.find(s => String(s.name).toLowerCase() === cleanName.toLowerCase());
      if (selected) {
        const groupId = selected.group || selected.id;
        const primary = staff.find(s => (String(s.id) === String(groupId) || String(s.group) === String(groupId)) && (s.relationship === 'Self' || s.relationship === 'Employee')) || selected;
        empIdInput.value = primary.id;
        groupInput.value = primary.group || primary.id;
        deptInput.value = primary.department || '';
      } else {
        empIdInput.value = ''; groupInput.value = ''; deptInput.value = '';
      }
    };

    nameInput.addEventListener('change', () => fillEmployee(nameInput.value));
    nameInput.addEventListener('blur', () => fillEmployee(nameInput.value));
    // Auto-fill on load for both user (select) and admin (text after typing)
    fillEmployee(nameInput.value);

    // Category → sub-category
    catSel.addEventListener('change', () => {
      const cat = catSel.value;
      const opts = subCats[cat] || [];
      subCatSel.innerHTML = opts.map(o=>`<option value="${o}">${o}</option>`).join('');
      checkLimit();
    });

    const checkLimit = () => {
      const cat = catSel.value;
      const amt = parseFloat(amountInput.value) || 0;
      const lim = BENEFIT_LIMITS[cat];
      if (lim) {
        limitWarn.style.display = 'block';
        limitWarn.textContent = `ℹ️ Annual limit for ${cat}: $${lim}. Reimbursement will not exceed this limit.`;
        if (amt * 0.8 > lim) {
          limitWarn.textContent = `⚠️ Annual limit for ${cat} is $${lim}. Your reimbursement may exceed this limit.`;
        }
      } else {
        limitWarn.style.display = 'none';
      }
    };

    amountInput.addEventListener('input', () => {
      const amt = parseFloat(amountInput.value) || 0;
      reimburseEl.textContent = fmt(amt * 0.8);
      checkLimit();
    });

    fileInput.addEventListener('change', () => {
      fileName.textContent = fileInput.files[0] ? `✅ ${fileInput.files[0].name}` : '';
    });

    document.getElementById('nc-submit-btn').addEventListener('click', async () => {
      errBox.style.display = 'none';
      // For user (select), strip the '(Relationship)' label from the option text
      const rawName = nameInput.value.trim();
      const name = rawName.split('(')[0].trim();
      const empId = empIdInput.value.trim();
      const group = groupInput.value.trim();
      const category = catSel.value;
      const subCategory = subCatSel.value;
      const invoiceDate = document.getElementById('nc-invoice-date').value;
      const claimDate = document.getElementById('nc-claim-date').value;
      const description = document.getElementById('nc-description').value.trim();
      const amount = parseFloat(amountInput.value) || 0;

      if (!name || !empId || !category || !subCategory || !invoiceDate || amount <= 0) {
        errBox.style.display = 'block';
        errBox.textContent = !empId
          ? '❌ Employee not found. Please select a valid name from the list.'
          : 'Please fill in all required fields.';
        return;
      }
      // 60-day check
      const invD = new Date(invoiceDate);
      const diffDays = (Date.now() - invD.getTime()) / 86400000;
      if (diffDays > 60) {
        errBox.style.display = 'block'; errBox.textContent = '❌ Invoice date is older than 60 days. Claims must be submitted within 60 days.'; return;
      }

      const btn = document.getElementById('nc-submit-btn');
      btn.disabled = true;

      const file = fileInput.files[0];
      let fileData = '';
      let fileNameStr = '';
      let fileMimeType = '';

      if (file) {
        fileNameStr = file.name;
        fileMimeType = file.type;
        btn.textContent = 'Uploading file...';
        const reader = new FileReader();
        fileData = await new Promise((resolve) => {
          reader.onload = (e) => {
            const base64 = e.target.result.split(',')[1];
            resolve(base64);
          };
          reader.readAsDataURL(file);
        });
      }

      btn.textContent = 'Submitting…';

      try {
        await API.submitClaim({
          group, empId, empName: name, claimDate, invoiceDate,
          category, subCategory, description, amount,
          reimbursement: Math.round(amount * 0.8 * 100) / 100,
          fileUrl: '', fileData, fileName: fileNameStr, fileMimeType, notes: '', submittedBy: name,
        });
        showToast('Claim submitted successfully!', 'success');
        App.navigate('claims');
      } catch(err) {
        btn.textContent = 'Submit Claim'; btn.disabled = false;
        errBox.style.display = 'block'; errBox.textContent = '❌ Submission failed. Please try again.';
      }

    });
  },
};
