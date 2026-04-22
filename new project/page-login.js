// ============================================================
// PAGE: LOGIN
// ============================================================
const LoginPage = {
  render() {
    return `
    <div id="login-page">
      <div class="login-card">
        <div class="login-logo">
          <div class="logo-icon">🏥</div>
          <h1>Benefits Portal</h1>
          <p>Employee Health & Wellness Management</p>
        </div>
        <div id="login-error" class="login-error">Invalid username or password.</div>
        <div class="form-group">
          <label for="login-username">Username</label>
          <input type="text" id="login-username" placeholder="Enter your username" autocomplete="username"/>
        </div>
        <div class="form-group">
          <label for="login-password">Password</label>
          <input type="password" id="login-password" placeholder="Enter your password" autocomplete="current-password"/>
        </div>
        <button class="btn btn-primary" id="login-btn">Sign In</button>
        <p class="text-xs text-muted mt-12" style="text-align:center">
          Admin: <b>Admin / 2026</b> &nbsp;|&nbsp; Sub Admin: <b>Subadmin / 2026</b><br>
          Users: <b>Employee Name / Employee ID</b>
        </p>
      </div>
    </div>`;
  },

  init() {
    const btn = document.getElementById('login-btn');
    const uInput = document.getElementById('login-username');
    const pInput = document.getElementById('login-password');
    const errBox = document.getElementById('login-error');

    const doLogin = async () => {
      const u = uInput.value.trim();
      const p = pInput.value.trim();
      if (!u || !p) { errBox.style.display='block'; errBox.textContent='Please enter username and password.'; return; }
      btn.textContent = 'Signing in…'; btn.disabled = true;
      const session = await Auth.login(u, p);
      if (session) { App.startApp(session); }
      else { errBox.style.display='block'; errBox.textContent='Invalid username or password.'; btn.textContent='Sign In'; btn.disabled=false; }
    };

    btn.addEventListener('click', doLogin);
    [uInput, pInput].forEach(el => el.addEventListener('keydown', e => { if (e.key==='Enter') doLogin(); }));
  },
};
