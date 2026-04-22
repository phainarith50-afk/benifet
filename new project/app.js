// ============================================================
// APP CONTROLLER & ROUTER
// ============================================================
const App = {
  _session: null,
  
  routes: {
    'dashboard': { title: 'Dashboard', subtitle: 'Overview & Statistics', render: () => DashboardPage.render(App._session) },
    'employees': { title: 'Employee Directory', subtitle: 'View all employees', render: () => EmployeesPage.render(), init: () => EmployeesPage.init() },
    'benefits': { title: 'Benefits Plan', subtitle: 'Coverage & Policies', render: () => BenefitsPage.render() },
    'claims': { title: 'Claims Dashboard', subtitle: 'Manage submissions', render: () => ClaimsDashboardPage.render(App._session), init: () => ClaimsDashboardPage.init(App._session) },
    'new-claim': { title: 'Submit Claim', subtitle: 'New reimbursement request', render: () => NewClaimPage.render(App._session), init: () => NewClaimPage.init(App._session) },
    'staff': { title: 'Staff List', subtitle: 'Grouped by ID Code', render: () => StaffListPage.render(), init: () => StaffListPage.init() }
  },

  async startApp(session) {
    this._session = session;
    document.getElementById('login-page').style.display = 'none';
    const appEl = document.getElementById('app');
    appEl.style.display = 'block';
    
    // Set user info in sidebar
    document.getElementById('nav-user-name').textContent = sanitize(session.username);
    document.getElementById('nav-user-role').textContent = session.role.toUpperCase();
    document.getElementById('nav-user-avatar').textContent = initials(session.username);
    document.getElementById('nav-user-avatar').style.background = avatarColor(session.username);

    // Filter sidebar based on role
    this.setupSidebar();

    // Default route
    await this.navigate('dashboard');
  },

  setupSidebar() {
    const isUser = Auth.isUser();
    document.querySelectorAll('.nav-item').forEach(el => {
      const page = el.dataset.page;
      if (isUser && page === 'staff') {
        el.style.display = 'none';
      } else {
        el.style.display = 'flex';
      }
    });

    // Mobile menu toggle
    document.getElementById('mobile-menu-btn').addEventListener('click', () => {
      document.querySelector('.sidebar').classList.toggle('open');
    });
  },

  async navigate(page) {
    const route = this.routes[page];
    if (!route) return;

    // Update active nav
    document.querySelectorAll('.nav-item').forEach(el => {
      if (el.dataset.page === page) el.classList.add('active');
      else el.classList.remove('active');
    });

    // Close mobile sidebar if open
    document.querySelector('.sidebar').classList.remove('open');

    // Update Topbar
    document.getElementById('topbar-title').textContent = route.title;
    document.getElementById('topbar-subtitle').textContent = route.subtitle;

    // Render content
    const container = document.getElementById('main-container');
    container.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
    
    try {
      const html = await route.render();
      container.innerHTML = html;
      if (route.init) route.init();
    } catch (e) {
      console.error(e);
      container.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><p>Error loading page.</p></div>`;
    }
  },

  init() {
    const session = Auth.getSession();
    if (session) {
      this.startApp(session);
    } else {
      document.getElementById('login-page').style.display = 'flex';
      LoginPage.init();
    }

    // Nav clicks
    document.querySelectorAll('.nav-item').forEach(el => {
      el.addEventListener('click', () => {
        const page = el.dataset.page;
        if (page) this.navigate(page);
      });
    });

    // Logout
    document.getElementById('btn-logout').addEventListener('click', () => {
      Auth.logout();
    });
  }
};

// Start everything
window.addEventListener('DOMContentLoaded', () => {
  App.init();
});
