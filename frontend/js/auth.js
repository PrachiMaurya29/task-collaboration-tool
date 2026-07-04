/**
 * auth.js
 * Route guarding and shared auth helpers for protected pages.
 * Include this on every protected page AFTER api.js.
 */

const Auth = {
  /**
   * Redirects to login if no token is present. Call at the top of protected pages.
   */
  requireAuth() {
    const token = Api.getToken();
    if (!token) {
      window.location.href = 'login.html';
      return false;
    }
    return true;
  },

  /**
   * Redirects to dashboard if already logged in (used on login/register pages).
   */
  redirectIfAuthenticated() {
    const token = Api.getToken();
    if (token) {
      window.location.href = 'dashboard.html';
    }
  },

  logout() {
    Api.clearSession();
    window.location.href = 'login.html';
  },

  /**
   * Populates the sidebar user widget (name, email, initials) on protected pages.
   */
  renderSidebarUser() {
    const user = Api.getCurrentUser();
    if (!user) return;

    const nameEl = document.getElementById('sidebarUserName');
    const emailEl = document.getElementById('sidebarUserEmail');
    const avatarEl = document.getElementById('sidebarUserAvatar');

    if (nameEl) nameEl.textContent = user.name;
    if (emailEl) emailEl.textContent = user.email;
    if (avatarEl) avatarEl.textContent = this.getInitials(user.name);
  },

  getInitials(name) {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  },
};
