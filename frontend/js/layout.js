/**
 * layout.js
 * Injects the shared sidebar navigation into any protected page.
 * Usage: call Layout.renderSidebar('dashboard') where the argument
 * is the key of the currently active nav item.
 */

const Layout = {
  navItems: [
    { key: 'dashboard', label: 'Dashboard', icon: 'bi-speedometer2', href: 'dashboard.html' },
    { key: 'tasks', label: 'Tasks', icon: 'bi-list-check', href: 'tasks.html' },
  ],

  renderSidebar(activeKey) {
    const mount = document.getElementById('sidebarMount');
    if (!mount) return;

    const navHtml = this.navItems
      .map(
        (item) => `
        <a href="${item.href}" class="nav-link ${item.key === activeKey ? 'active' : ''}">
          <i class="bi ${item.icon}"></i>
          <span>${item.label}</span>
        </a>`
      )
      .join('');

    mount.innerHTML = `
      <div class="sidebar-backdrop" id="sidebarBackdrop"></div>
      <aside class="sidebar" id="sidebarEl">
        <div class="sidebar-brand">
          <div class="brand-mark"><i class="bi bi-kanban-fill"></i></div>
          <span class="brand-name">TaskFlow</span>
        </div>
        <nav class="sidebar-nav">
          ${navHtml}
        </nav>
        <div class="sidebar-footer">
          <div class="sidebar-user mb-3">
            <div class="avatar" id="sidebarUserAvatar">?</div>
            <div class="flex-grow-1" style="min-width: 0;">
              <p class="user-name mb-0 text-truncate" id="sidebarUserName">Loading...</p>
              <p class="user-email mb-0 text-truncate" id="sidebarUserEmail"></p>
            </div>
          </div>
          <button class="btn btn-logout w-100" id="logoutBtn">
            <i class="bi bi-box-arrow-right me-1"></i> Log out
          </button>
        </div>
      </aside>
    `;

    document.getElementById('logoutBtn').addEventListener('click', () => Auth.logout());

    const sidebarEl = document.getElementById('sidebarEl');
    const backdrop = document.getElementById('sidebarBackdrop');
    const toggleBtn = document.getElementById('sidebarToggleBtn');

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        sidebarEl.classList.toggle('show');
        backdrop.classList.toggle('show');
      });
    }
    if (backdrop) {
      backdrop.addEventListener('click', () => {
        sidebarEl.classList.remove('show');
        backdrop.classList.remove('show');
      });
    }

    Auth.renderSidebarUser();
  },
};
