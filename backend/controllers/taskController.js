const Task = require('../models/Task');
const Comment = require('../models/Comment');
const asyncHandler = require('../middleware/asyncHandler');

// @desc    Get all tasks (supports search & filters via query params)
// @route   GET /api/tasks?search=&priority=&status=&assignedTo=
// @access  Private
const getTasks = asyncHandler(async (req, res) => {
  const { search, priority, status, assignedTo } = req.query;

  const query = {};

  if (search) {
    // Case-insensitive search by title
    query.title = { $regex: search, $options: 'i' };
  }

  if (priority) {
    query.priority = priority;
  }

  if (status) {
    query.status = status;
  }

  if (assignedTo) {
    query.assignedTo = assignedTo;
  }

  const tasks = await Task.find(query)
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: tasks.length,
    data: tasks,
  });
});

// @desc    Get dashboard stats (total/pending/in-progress/completed + recent tasks)
// @route   GET /api/tasks/stats/summary
// @access  Private
const getTaskStats = asyncHandler(async (req, res) => {
  const total = await Task.countDocuments();
  const todo = await Task.countDocuments({ status: 'To Do' });
  const inProgress = await Task.countDocuments({ status: 'In Progress' });
  const completed = await Task.countDocuments({ status: 'Completed' });

  const recentTasks = await Task.find()
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 })
    .limit(5);

  res.status(200).json({
    success: true,
    data: {
      total,
      todo,
      inProgress,
      completed,
      recentTasks,
    },
  });
});

// @desc    Get a single task by ID
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email');

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  res.status(200).json({
    success: true,
    data: task,
  });
});

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = asyncHandler(async (req, res) => {
  const { title, description, assignedTo, priority, status, dueDate } = req.body;

  if (!title) {
    res.status(400);
    throw new Error('Task title is required');
  }

  const task = await Task.create({
    title,
    description,
    assignedTo: assignedTo || null,
    createdBy: req.user._id,
    priority: priority || 'Medium',
    status: status || 'To Do',
    dueDate: dueDate || null,
  });

  const populatedTask = await Task.findById(task._id)
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email');

  res.status(201).json({
    success: true,
    data: populatedTask,
  });
});

// @desc    Update an existing task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  const { title, description, assignedTo, priority, status, dueDate } = req.body;

  task.title = title !== undefined ? title : task.title;
  task.description = description !== undefined ? description : task.description;
  task.assignedTo = assignedTo !== undefined ? (assignedTo || null) : task.assignedTo;
  task.priority = priority !== undefined ? priority : task.priority;
  task.status = status !== undefined ? status : task.status;
  task.dueDate = dueDate !== undefined ? dueDate : task.dueDate;

  const updatedTask = await task.save();

  const populatedTask = await Task.findById(updatedTask._id)
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email');

  res.status(200).json({
    success: true,
    data: populatedTask,
  });
});

// @desc    Delete a task (and its associated comments)
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  // Remove associated comments to avoid orphaned data
  await Comment.deleteMany({ taskId: task._id });

  await task.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
    data: { _id: req.params.id },
  });
});

module.exports = {
  getTasks,
  getTaskStats,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
