const Comment = require('../models/Comment');
const Task = require('../models/Task');
const asyncHandler = require('../middleware/asyncHandler');

// @desc    Add a comment to a task
// @route   POST /api/comments
// @access  Private
const addComment = asyncHandler(async (req, res) => {
  const { taskId, comment } = req.body;

  if (!taskId || !comment) {
    res.status(400);
    throw new Error('taskId and comment text are required');
  }

  const task = await Task.findById(taskId);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  const newComment = await Comment.create({
    taskId,
    userId: req.user._id,
    comment,
  });

  const populatedComment = await Comment.findById(newComment._id).populate(
    'userId',
    'name email'
  );

  res.status(201).json({
    success: true,
    data: populatedComment,
  });
});

// @desc    Get all comments for a specific task
// @route   GET /api/comments/:taskId
// @access  Private
const getCommentsByTask = asyncHandler(async (req, res) => {
  const comments = await Comment.find({ taskId: req.params.taskId })
    .populate('userId', 'name email')
    .sort({ createdAt: 1 });

  res.status(200).json({
    success: true,
    count: comments.length,
    data: comments,
  });
});

module.exports = { addComment, getCommentsByTask };
