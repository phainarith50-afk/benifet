// ============================================================
// AUTHENTICATION
// ============================================================

const Auth = {
  SESSION_KEY: 'benefits_session',

  getSession() {
    try { return JSON.parse(localStorage.getItem(this.SESSION_KEY)); } catch { return null; }
  },

  saveSession(session) {
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
  },

  clearSession() {
    localStorage.removeItem(this.SESSION_KEY);
  },

  async login(username, password) {
    const users = await API.getUsers();
    const user = users.find(u =>
      u.username.toLowerCase() === username.trim().toLowerCase() &&
      u.password === password.trim()
    );
    if (!user) return null;
    const session = {
      username: user.username, role: String(user.role).toLowerCase(),
      group: user.group, empId: user.empId,
      loginTime: new Date().toISOString(),
    };
    this.saveSession(session);
    return session;
  },

  logout() {
    this.clearSession();
    location.reload();
  },

  isLoggedIn() { return !!this.getSession(); },
  isAdmin() { const s = this.getSession(); return s && String(s.role).toLowerCase() === 'admin'; },
  isSubAdmin() { const s = this.getSession(); return s && String(s.role).toLowerCase() === 'subadmin'; },
  isAdminOrSubAdmin() { const s = this.getSession(); return s && (String(s.role).toLowerCase() === 'admin' || String(s.role).toLowerCase() === 'subadmin'); },
  isUser() { const s = this.getSession(); return s && String(s.role).toLowerCase() === 'user'; },
};
