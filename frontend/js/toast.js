/**
 * toast.js
 * Lightweight wrapper around Bootstrap 5 toasts for success/error notifications.
 * Expects a container element with id="toastContainer" to exist in the page.
 */

const Toast = {
  ensureContainer() {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container-custom';
      document.body.appendChild(container);
    }
    return container;
  },

  show(message, type = 'success') {
    const container = this.ensureContainer();

    const iconMap = {
      success: 'bi-check-circle-fill',
      error: 'bi-x-circle-fill',
      info: 'bi-info-circle-fill',
      warning: 'bi-exclamation-triangle-fill',
    };

    const colorMap = {
      success: 'text-bg-success',
      error: 'text-bg-danger',
      info: 'text-bg-primary',
      warning: 'text-bg-warning',
    };

    const toastEl = document.createElement('div');
    toastEl.className = `toast align-items-center border-0 ${colorMap[type] || colorMap.info} mb-2`;
    toastEl.setAttribute('role', 'alert');
    toastEl.setAttribute('aria-live', 'assertive');
    toastEl.setAttribute('aria-atomic', 'true');

    toastEl.innerHTML = `
      <div class="d-flex">
        <div class="toast-body">
          <i class="bi ${iconMap[type] || iconMap.info} me-2"></i>${this.escapeHtml(message)}
        </div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    `;

    container.appendChild(toastEl);

    const bsToast = new bootstrap.Toast(toastEl, { delay: 4000 });
    bsToast.show();

    toastEl.addEventListener('hidden.bs.toast', () => {
      toastEl.remove();
    });
  },

  success(message) {
    this.show(message, 'success');
  },

  error(message) {
    this.show(message, 'error');
  },

  info(message) {
    this.show(message, 'info');
  },

  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },
};
