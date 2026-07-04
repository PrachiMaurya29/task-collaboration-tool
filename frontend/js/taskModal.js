/**
 * taskModal.js
 * Reusable Bootstrap modal for creating and editing tasks.
 * Mount once per page with TaskModal.mount(), then call
 * TaskModal.openForCreate(onSuccess) or TaskModal.openForEdit(task, onSuccess).
 */

const TaskModal = {
  _onSuccess: null,
  _editingTaskId: null,
  _users: [],

  mount() {
    const mountEl = document.getElementById('taskModalMount');
    if (!mountEl) return;

    mountEl.innerHTML = `
      <div class="modal fade" id="taskModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title" id="taskModalTitle">New Task</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <form id="taskForm">
              <div class="modal-body">
                <div class="mb-3">
                  <label class="form-label">Title <span class="text-danger">*</span></label>
                  <input type="text" class="form-control" id="taskTitle" required maxlength="150" placeholder="e.g. Design the onboarding flow">
                </div>
                <div class="mb-3">
                  <label class="form-label">Description</label>
                  <textarea class="form-control" id="taskDescription" rows="3" maxlength="2000" placeholder="Add more detail about this task..."></textarea>
                </div>
                <div class="row g-3">
                  <div class="col-sm-6">
                    <label class="form-label">Assign To</label>
                    <select class="form-select" id="taskAssignedTo">
                      <option value="">Unassigned</option>
                    </select>
                  </div>
                  <div class="col-sm-6">
                    <label class="form-label">Due Date</label>
                    <input type="date" class="form-control" id="taskDueDate">
                  </div>
                  <div class="col-sm-6">
                    <label class="form-label">Priority</label>
                    <select class="form-select" id="taskPriority">
                      <option value="High">High</option>
                      <option value="Medium" selected>Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                  <div class="col-sm-6">
                    <label class="form-label">Status</label>
                    <select class="form-select" id="taskStatus">
                      <option value="To Do" selected>To Do</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-light" data-bs-dismiss="modal">Cancel</button>
                <button type="submit" class="btn btn-brand" id="taskFormSubmitBtn">
                  <span class="btn-text">Save Task</span>
                  <span class="spinner-border spinner-border-sm d-none" id="taskFormSpinner"></span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;

    document.getElementById('taskForm').addEventListener('submit', (e) => this._handleSubmit(e));
    document.getElementById('taskModal').addEventListener('hidden.bs.modal', () => this._resetForm());

    this._loadUsers();
  },

  async _loadUsers() {
    try {
      const res = await Api.get('/users');
      this._users = res.data;
      const select = document.getElementById('taskAssignedTo');
      // Keep the "Unassigned" option, append the rest
      this._users.forEach((u) => {
        const opt = document.createElement('option');
        opt.value = u._id;
        opt.textContent = `${u.name} (${u.email})`;
        select.appendChild(opt);
      });
    } catch (err) {
      console.error('Failed to load users for assignment dropdown:', err.message);
    }
  },

  openForCreate(onSuccess) {
    this._editingTaskId = null;
    this._onSuccess = onSuccess;
    document.getElementById('taskModalTitle').textContent = 'New Task';
    this._resetForm();
    const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('taskModal'));
    modal.show();
  },

  openForEdit(task, onSuccess) {
    this._editingTaskId = task._id;
    this._onSuccess = onSuccess;
    document.getElementById('taskModalTitle').textContent = 'Edit Task';

    document.getElementById('taskTitle').value = task.title || '';
    document.getElementById('taskDescription').value = task.description || '';
    document.getElementById('taskAssignedTo').value = task.assignedTo ? task.assignedTo._id : '';
    document.getElementById('taskDueDate').value = task.dueDate ? task.dueDate.substring(0, 10) : '';
    document.getElementById('taskPriority').value = task.priority || 'Medium';
    document.getElementById('taskStatus').value = task.status || 'To Do';

    const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('taskModal'));
    modal.show();
  },

  _resetForm() {
    document.getElementById('taskForm').reset();
    document.getElementById('taskPriority').value = 'Medium';
    document.getElementById('taskStatus').value = 'To Do';
  },

  _setLoading(isLoading) {
    const btn = document.getElementById('taskFormSubmitBtn');
    const spinner = document.getElementById('taskFormSpinner');
    const text = btn.querySelector('.btn-text');
    btn.disabled = isLoading;
    spinner.classList.toggle('d-none', !isLoading);
    text.textContent = isLoading ? 'Saving...' : 'Save Task';
  },

  async _handleSubmit(e) {
    e.preventDefault();

    const title = document.getElementById('taskTitle').value.trim();
    if (!title) {
      Toast.error('Task title is required.');
      return;
    }

    const payload = {
      title,
      description: document.getElementById('taskDescription').value.trim(),
      assignedTo: document.getElementById('taskAssignedTo').value || null,
      dueDate: document.getElementById('taskDueDate').value || null,
      priority: document.getElementById('taskPriority').value,
      status: document.getElementById('taskStatus').value,
    };

    this._setLoading(true);
    try {
      if (this._editingTaskId) {
        await Api.put(`/tasks/${this._editingTaskId}`, payload);
        Toast.success('Task updated successfully!');
      } else {
        await Api.post('/tasks', payload);
        Toast.success('Task created successfully!');
      }

      const modal = bootstrap.Modal.getInstance(document.getElementById('taskModal'));
      modal.hide();

      if (this._onSuccess) this._onSuccess();
    } catch (err) {
      Toast.error(err.message || 'Failed to save task.');
    } finally {
      this._setLoading(false);
    }
  },
};
