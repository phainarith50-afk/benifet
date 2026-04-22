// ============================================================
// DEMO DATA — Replace with Google Sheets integration later
// ============================================================

const DEMO_STAFF = [
  { no: 1, group: 'GRP-001', id: 'EMP-001', name: 'James Anderson', sex: 'Male', dob: '1985-03-12', age: 41, relationship: 'Self', position: 'IT Manager', costCenter: 'CC-100', department: 'Information Technology', level: 'L4', opdPackage: 1500 },
  { no: 2, group: 'GRP-001', id: 'EMP-001-S', name: 'Sarah Anderson', sex: 'Female', dob: '1988-07-22', age: 37, relationship: 'Spouse', position: '-', costCenter: 'CC-100', department: 'Information Technology', level: '-', opdPackage: 1500 },
  { no: 3, group: 'GRP-001', id: 'EMP-001-C1', name: 'Tom Anderson', sex: 'Male', dob: '2015-01-10', age: 11, relationship: 'Child', position: '-', costCenter: 'CC-100', department: 'Information Technology', level: '-', opdPackage: 1500 },
  { no: 4, group: 'GRP-002', id: 'EMP-002', name: 'Maria Santos', sex: 'Female', dob: '1990-11-05', age: 35, relationship: 'Self', position: 'HR Specialist', costCenter: 'CC-200', department: 'Human Resources', level: 'L3', opdPackage: 1200 },
  { no: 5, group: 'GRP-003', id: 'EMP-003', name: 'David Kim', sex: 'Male', dob: '1987-06-18', age: 38, relationship: 'Self', position: 'Finance Analyst', costCenter: 'CC-300', department: 'Finance', level: 'L3', opdPackage: 1200 },
  { no: 6, group: 'GRP-003', id: 'EMP-003-S', name: 'Lisa Kim', sex: 'Female', dob: '1989-09-30', age: 36, relationship: 'Spouse', position: '-', costCenter: 'CC-300', department: 'Finance', level: '-', opdPackage: 1200 },
  { no: 7, group: 'GRP-004', id: 'EMP-004', name: 'Chen Wei', sex: 'Male', dob: '1992-04-25', age: 34, relationship: 'Self', position: 'Software Engineer', costCenter: 'CC-100', department: 'Information Technology', level: 'L2', opdPackage: 1000 },
  { no: 8, group: 'GRP-005', id: 'EMP-005', name: 'Priya Sharma', sex: 'Female', dob: '1991-08-14', age: 34, relationship: 'Self', position: 'Marketing Lead', costCenter: 'CC-400', department: 'Marketing', level: 'L3', opdPackage: 1200 },
  { no: 9, group: 'GRP-005', id: 'EMP-005-C1', name: 'Aryan Sharma', sex: 'Male', dob: '2018-03-05', age: 8, relationship: 'Child', position: '-', costCenter: 'CC-400', department: 'Marketing', level: '-', opdPackage: 1200 },
  { no: 10, group: 'GRP-006', id: 'EMP-006', name: 'Robert Johnson', sex: 'Male', dob: '1983-12-01', age: 42, relationship: 'Self', position: 'Operations Director', costCenter: 'CC-500', department: 'Operations', level: 'L5', opdPackage: 2000 },
];

const DEMO_CLAIMS = [
  { id: 'CLM-001', group: 'GRP-001', empId: 'EMP-001', empName: 'James Anderson', claimDate: '2026-04-10', invoiceDate: '2026-04-08', category: 'OPD', subCategory: 'Doctor Consultations', description: 'General consultation at City Clinic', amount: 85, reimbursement: 68, status: 'Approved', fileUrl: '', notes: 'Approved', submittedBy: 'James Anderson', reviewedBy: 'Admin', reviewDate: '2026-04-12' },
  { id: 'CLM-002', group: 'GRP-001', empId: 'EMP-001', empName: 'James Anderson', claimDate: '2026-04-14', invoiceDate: '2026-04-12', category: 'Dental', subCategory: 'Preventive Care', description: 'Teeth cleaning and polishing', amount: 120, reimbursement: 96, status: 'Pending', fileUrl: '', notes: '', submittedBy: 'James Anderson', reviewedBy: '', reviewDate: '' },
  { id: 'CLM-003', group: 'GRP-002', empId: 'EMP-002', empName: 'Maria Santos', claimDate: '2026-04-05', invoiceDate: '2026-04-03', category: 'Optical', subCategory: 'Eyeglasses', description: 'Prescription eyeglasses - frames and lenses', amount: 140, reimbursement: 112, status: 'Approved', fileUrl: '', notes: 'Within limit', submittedBy: 'Maria Santos', reviewedBy: 'Admin', reviewDate: '2026-04-07' },
  { id: 'CLM-004', group: 'GRP-003', empId: 'EMP-003', empName: 'David Kim', claimDate: '2026-04-18', invoiceDate: '2026-04-15', category: 'Gym', subCategory: 'Membership', description: 'Monthly gym membership - FitLife Center', amount: 80, reimbursement: 64, status: 'Pending', fileUrl: '', notes: '', submittedBy: 'David Kim', reviewedBy: '', reviewDate: '' },
  { id: 'CLM-005', group: 'GRP-004', empId: 'EMP-004', empName: 'Chen Wei', claimDate: '2026-04-01', invoiceDate: '2026-03-28', category: 'OPD', subCategory: 'Prescribed Medicines', description: 'Prescription medications from pharmacy', amount: 45, reimbursement: 36, status: 'Approved', fileUrl: '', notes: '', submittedBy: 'Chen Wei', reviewedBy: 'Admin', reviewDate: '2026-04-03' },
  { id: 'CLM-006', group: 'GRP-005', empId: 'EMP-005', empName: 'Priya Sharma', claimDate: '2026-04-20', invoiceDate: '2026-04-18', category: 'Physiotherapy', subCategory: 'Physiotherapy', description: '5 physiotherapy sessions for back pain', amount: 100, reimbursement: 80, status: 'Pending', fileUrl: '', notes: '', submittedBy: 'Priya Sharma', reviewedBy: '', reviewDate: '' },
  { id: 'CLM-007', group: 'GRP-006', empId: 'EMP-006', empName: 'Robert Johnson', claimDate: '2026-03-25', invoiceDate: '2026-03-20', category: 'COVID', subCategory: 'Prevention Items', description: 'Masks and hand sanitizers bulk pack', amount: 55, reimbursement: 44, status: 'Approved', fileUrl: '', notes: '', submittedBy: 'Robert Johnson', reviewedBy: 'Admin', reviewDate: '2026-03-27' },
  { id: 'CLM-008', group: 'GRP-001', empId: 'EMP-001-S', empName: 'Sarah Anderson', claimDate: '2026-04-16', invoiceDate: '2026-04-14', category: 'OPD', subCategory: 'Vaccination', description: 'Annual flu vaccination', amount: 60, reimbursement: 48, status: 'Rejected', fileUrl: '', notes: 'Receipt not legible', submittedBy: 'James Anderson', reviewedBy: 'Admin', reviewDate: '2026-04-17' },
];

const DEMO_USERS = [
  { username: 'Admin', password: '2026', role: 'admin', group: '', empId: '' },
  { username: 'Subadmin', password: '2026', role: 'subadmin', group: '', empId: '' },
  { username: 'James Anderson', password: 'EMP-001', role: 'user', group: 'GRP-001', empId: 'EMP-001' },
  { username: 'Maria Santos', password: 'EMP-002', role: 'user', group: 'GRP-002', empId: 'EMP-002' },
  { username: 'David Kim', password: 'EMP-003', role: 'user', group: 'GRP-003', empId: 'EMP-003' },
  { username: 'Chen Wei', password: 'EMP-004', role: 'user', group: 'GRP-004', empId: 'EMP-004' },
  { username: 'Priya Sharma', password: 'EMP-005', role: 'user', group: 'GRP-005', empId: 'EMP-005' },
  { username: 'Robert Johnson', password: 'EMP-006', role: 'user', group: 'GRP-006', empId: 'EMP-006' },
];

const BENEFIT_LIMITS = { COVID: 200, Optical: 150, Physiotherapy: 100 };

const BENEFITS_DATA = [
  {
    id: 'opd', title: 'Out-Patient Benefits (OPD)', icon: '🏥', color: 'green',
    items: ['Health Check Up', 'Doctor Consultations', 'Prescribed Medicines', 'Basic Diagnostic Test (blood, urine, X-ray, etc.)', 'Vaccination'],
    exclusions: ['Non-prescribed medicine'],
    limit: null,
  },
  {
    id: 'dental', title: 'Dental Care', icon: '🦷', color: 'blue',
    items: ['Preventive Care: Cleaning, Scaling, Polishing', 'Basic Treatment: Fillings, Extractions, Root Canal (when medically necessary)', 'Dental X-ray linked to treatment'],
    exclusions: ['Cosmetic (whitening, veneers)', 'Orthodontic (braces)'],
    limit: null,
  },
  {
    id: 'covid', title: 'COVID-19 / Other Pandemic', icon: '😷', color: 'orange',
    items: ['Prevention Items: Masks, Sanitizers, Thermometers', 'Test: Rapid Test'],
    exclusions: [],
    limit: 'USD 200 per year from total annual budget',
  },
  {
    id: 'optical', title: 'Optical Care', icon: '👁️', color: 'cyan',
    items: ['Eyesight Consultation', 'Diagnostic Test', 'Eyeglasses (lenses + frames + contact lenses)'],
    exclusions: ['Contact lenses for beauty purpose'],
    limit: 'USD 150 per year from total annual budget',
    requirement: 'Eyesight prescription required',
  },
  {
    id: 'physio', title: 'Physiotherapy', icon: '🧘', color: 'purple',
    items: ['Physiotherapy sessions'],
    exclusions: ['Spa & massage — not covered'],
    limit: 'USD 100 per year from total annual budget',
  },
  {
    id: 'gym', title: 'Gym Membership', icon: '💪', color: 'red',
    items: ['Membership of Fitness Centers, Yoga, Pilates, etc.', 'Subscription-based fitness apps'],
    exclusions: ['Purchase of gym equipment or fitness-related accessories'],
    limit: null,
    conditions: ['If invoice exceeds USD 150, must submit digital invoice + membership card showing employee name'],
  },
];

const TERMS_DATA = [
  { icon: '✅', title: 'Eligibility', text: 'All permanent employees after passing probation period.' },
  { icon: '💰', title: 'Reimbursement Rate', text: '80% of eligible actual expenses.' },
  { icon: '🧾', title: 'Invoices', text: 'Official receipts required — must show clinic/hospital/facility name, date, and service details.' },
  { icon: '📅', title: 'Submission Timeline', text: 'Claims must be submitted within 60 days of the valid invoice date.' },
];

// ============================================================
// API LAYER — Currently uses demo data; swap doFetch() for real
// Google Apps Script calls when ready
// ============================================================

const API = {
  // Config — set your Apps Script URL here when ready
  scriptUrl: 'https://script.google.com/macros/s/AKfycbyzfikcdFxzrfWWbXmKouIZd0RMXb39sgRKVSxrWZUmQ1cP-If8D5y81jVxt5GVjGgp/exec',

  // Internal state
  _staff: null,
  _claims: null,
  _users: null,

  async getStaff() {
    if (this._staff) return this._staff;
    if (this.scriptUrl) {
      try {
        const r = await fetch(this.scriptUrl + '?action=staff');
        this._staff = await r.json();
        // If sheet is empty, it might return empty array. We can fallback to demo data for testing if needed
        if (!this._staff || this._staff.length === 0) return [...DEMO_STAFF];
        return this._staff;
      } catch (e) {
        console.error('Error fetching staff:', e);
        return [...DEMO_STAFF];
      }
    }
    return [...DEMO_STAFF];
  },

  async getClaims() {
    if (this._claims) return this._claims;
    if (this.scriptUrl) {
      try {
        const r = await fetch(this.scriptUrl + '?action=claims');
        this._claims = await r.json();
        if (!this._claims || this._claims.length === 0) return [...DEMO_CLAIMS];
        return this._claims;
      } catch (e) {
        console.error('Error fetching claims:', e);
        return [...DEMO_CLAIMS];
      }
    }
    return [...DEMO_CLAIMS];
  },

  async getUsers() {
    if (this._users) return this._users;
    if (this.scriptUrl) {
      try {
        const r = await fetch(this.scriptUrl + '?action=users');
        this._users = await r.json();
        if (!this._users || this._users.length === 0) return [...DEMO_USERS];
        return this._users;
      } catch (e) {
        console.error('Error fetching users:', e);
        return [...DEMO_USERS];
      }
    }
    return [...DEMO_USERS];
  },

  async submitClaim(claim) {
    if (this.scriptUrl) {
      try {
        const r = await fetch(this.scriptUrl, {
          method: 'POST',
          body: JSON.stringify({ action: 'submitClaim', claim: claim })
        });
        const result = await r.json();
        this._claims = null; // Invalidate cache
        return result;
      } catch (e) {
        console.error('Error submitting claim:', e);
        throw e;
      }
    } else {
      const claims = await this.getClaims();
      const newId = 'CLM-' + String(claims.length + 1).padStart(3, '0');
      const newClaim = { id: newId, ...claim, status: 'Pending', reviewedBy: '', reviewDate: '' };
      this._claims.push(newClaim);
      return newClaim;
    }
  },

  async updateClaimStatus(claimId, status, notes, reviewedBy) {
    if (this.scriptUrl) {
      try {
        await fetch(this.scriptUrl, {
          method: 'POST',
          mode: 'no-cors',
          body: JSON.stringify({ action: 'updateClaimStatus', claimId, status, notes, reviewedBy })
        });
        this._claims = null; // Invalidate cache
        return { success: true };
      } catch (e) {
        console.error('Error updating claim status:', e);
        throw e;
      }
    } else {
      const claims = await this.getClaims();
      const claim = claims.find(c => c.id === claimId);
      if (claim) {
        claim.status = status;
        claim.notes = notes;
        claim.reviewedBy = reviewedBy;
        claim.reviewDate = new Date().toISOString().split('T')[0];
      }
      return claim;
    }
  },

  async saveStaff(member) {
    if (this.scriptUrl) {
      try {
        await fetch(this.scriptUrl, {
          method: 'POST',
          mode: 'no-cors',
          body: JSON.stringify({ action: 'saveStaff', member: member })
        });
        this._staff = null; // Invalidate cache
        return { success: true };
      } catch (e) {
        console.error('Error saving staff:', e);
        throw e;
      }
    }
    return { success: false, error: 'No scriptUrl' };
  },

  invalidateCache() {
    this._staff = null; this._claims = null; this._users = null;
  },

  getGroupMembers(groupId, staff) {
    const gid = String(groupId);
    return staff.filter(s => String(s.group) === gid || String(s.id) === gid);
  },

  getEmployeeClaims(groupId, claims) {
    const gid = String(groupId);
    return claims.filter(c => String(c.group) === gid || String(c.empId) === gid);
  },

  calcBudgetUsed(groupId, category, claims) {
    const gid = String(groupId);
    return claims
      .filter(c => (String(c.group) === gid || String(c.empId) === gid) && c.category === category && c.status !== 'Rejected')
      .reduce((sum, c) => sum + (c.reimbursement || 0), 0);
  },

  calcTotalOpdUsed(groupId, claims) {
    const gid = String(groupId);
    return claims
      .filter(c => (String(c.group) === gid || String(c.empId) === gid) && c.status !== 'Rejected')
      .reduce((sum, c) => sum + (c.reimbursement || 0), 0);
  },
};
