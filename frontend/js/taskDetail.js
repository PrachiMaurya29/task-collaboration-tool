/**
 * taskDetail.js
 * Reusable Bootstrap modal showing full task details and a comment thread.
 * Mount once per page with TaskDetail.mount(), then call TaskDetail.open(taskId).
 */

const TaskDetail = {
  _currentTaskId: null,
  _onChange: null, // callback fired after edit/delete to let parent page refresh

  mount(onChange) {
    this._onChange = onChange;
    const mountEl = document.getElementById('taskDetailModalMount');
    if (!mountEl) return;

    mountEl.innerHTML = `
      <div class="modal fade" id="taskDetailModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered modal-lg">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">Task Details</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body" id="taskDetailBody">
              <div class="loading-overlay">
                <div class="spinner-border spinner-brand" role="status">
                  <span class="visually-hidden">Loading...</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  async open(taskId) {
    this._currentTaskId = taskId;
    const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('taskDetailModal'));
    modal.show();

    const body = document.getElementById('taskDetailBody');
    body.innerHTML = `
      <div class="loading-overlay">
        <div class="spinner-border spinner-brand" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
      </div>`;

    try {
      const [taskRes, commentsRes] = await Promise.all([
        Api.get(`/tasks/${taskId}`),
        Api.get(`/comments/${taskId}`),
      ]);
      this._renderDetail(taskRes.data, commentsRes.data);
    } catch (err) {
      body.innerHTML = `<div class="empty-state"><i class="bi bi-exclamation-circle"></i>${this._escape(err.message || 'Failed to load task.')}</div>`;
    }
  },

  _renderDetail(task, comments) {
    const body = document.getElementById('taskDetailBody');
    const priorityBadgeClass = `badge-priority-${task.priority}`;
    const statusBadgeClass = `badge-status-${task.status.replace(/\s+/g, '-')}`;
    const dueDate = task.dueDate
      ? new Date(task.dueDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })
      : 'No due date set';

    body.innerHTML = `
      <div class="d-flex justify-content-between align-items-start mb-2 flex-wrap gap-2">
        <h4 class="mb-0">${this._escape(task.title)}</h4>
        <div class="d-flex gap-2">
          <span class="badge-pill ${priorityBadgeClass}">${task.priority}</span>
          <span class="badge-pill ${statusBadgeClass}">${task.status}</span>
        </div>
      </div>

      <p class="text-secondary mb-3">${task.description ? this._escape(task.description) : '<em>No description provided.</em>'}</p>

      <div class="row g-3 mb-4">
        <div class="col-sm-4">
          <div class="text-muted small">Assigned To</div>
          <div class="fw-semibold">${task.assignedTo ? this._escape(task.assignedTo.name) : 'Unassigned'}</div>
        </div>
        <div class="col-sm-4">
          <div class="text-muted small">Due Date</div>
          <div class="fw-semibold">${dueDate}</div>
        </div>
        <div class="col-sm-4">
          <div class="text-muted small">Created By</div>
          <div class="fw-semibold">${task.createdBy ? this._escape(task.createdBy.name) : 'Unknown'}</div>
        </div>
      </div>

      <div class="d-flex gap-2 mb-4">
        <button class="btn btn-sm btn-outline-brand" id="editTaskBtn"><i class="bi bi-pencil me-1"></i>Edit</button>
        <button class="btn btn-sm btn-outline-danger" id="deleteTaskBtn"><i class="bi bi-trash me-1"></i>Delete</button>
      </div>

      <hr>

      <h6 class="mb-3">Comments <span class="text-muted">(${comments.length})</span></h6>
      <div id="commentsList" class="mb-3" style="max-height: 280px; overflow-y: auto;">
        ${this._renderComments(comments)}
      </div>

      <form id="commentForm" class="d-flex gap-2">
        <input type="text" class="form-control" id="commentInput" placeholder="Write a comment..." maxlength="1000" required>
        <button type="submit" class="btn btn-brand" id="commentSubmitBtn">
          <i class="bi bi-send"></i>
        </button>
      </form>
    `;

    document.getElementById('editTaskBtn').addEventListener('click', () => {
      const modal = bootstrap.Modal.getInstance(document.getElementById('taskDetailModal'));
      modal.hide();
      TaskModal.openForEdit(task, () => {
        if (this._onChange) this._onChange();
      });
    });

    document.getElementById('deleteTaskBtn').addEventListener('click', () => this._handleDelete(task._id));
    document.getElementById('commentForm').addEventListener('submit', (e) => this._handleAddComment(e, task._id));
  },

  _renderComments(comments) {
    if (!comments || comments.length === 0) {
      return `<p class="text-muted small mb-0">No comments yet. Be the first to comment.</p>`;
    }

    return comments
      .map((c) => {
        const author = c.userId ? c.userId.name : 'Unknown user';
        const initials = Auth.getInitials(author);
        const time = new Date(c.createdAt).toLocaleString(undefined, {
          month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
        });
        return `
          <div class="comment-item">
            <div class="avatar-sm">${this._escape(initials)}</div>
            <div class="comment-bubble">
              <span class="comment-author">${this._escape(author)}</span>
              <span class="comment-time">${time}</span>
              <p class="comment-text">${this._escape(c.comment)}</p>
            </div>
          </div>`;
      })
      .join('');
  },

  async _handleAddComment(e, taskId) {
    e.preventDefault();
    const input = document.getElementById('commentInput');
    const comment = input.value.trim();
    if (!comment) return;

    const submitBtn = document.getElementById('commentSubmitBtn');
    submitBtn.disabled = true;

    try {
      await Api.post('/comments', { taskId, comment });
      input.value = '';
      const commentsRes = await Api.get(`/comments/${taskId}`);
      document.getElementById('commentsList').innerHTML = this._renderComments(commentsRes.data);
      document.querySelector('#taskDetailBody h6').innerHTML = `Comments <span class="text-muted">(${commentsRes.data.length})</span>`;
    } catch (err) {
      Toast.error(err.message || 'Failed to add comment.');
    } finally {
      submitBtn.disabled = false;
    }
  },

  async _handleDelete(taskId) {
    if (!confirm('Are you sure you want to delete this task? This cannot be undone.')) return;

    try {
      await Api.delete(`/tasks/${taskId}`);
      Toast.success('Task deleted successfully.');
      const modal = bootstrap.Modal.getInstance(document.getElementById('taskDetailModal'));
      modal.hide();
      if (this._onChange) this._onChange();
    } catch (err) {
      Toast.error(err.message || 'Failed to delete task.');
    }
  },

  _escape(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
  },
};
