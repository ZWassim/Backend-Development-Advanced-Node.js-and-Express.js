// src/controllers/taskController.js
const Task = require('../models/Task');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

// @desc    Create a task
// @route   POST /api/v1/tasks
// @access  Private
const createTask = catchAsync(async (req, res, next) => {
  req.body.user = req.user._id;
  
  const task = await Task.create(req.body);
  
  res.status(201).json({
    success: true,
    data: task,
  });
});

// @desc    Get all tasks for logged in user
// @route   GET /api/v1/tasks
// @access  Private
const getTasks = catchAsync(async (req, res, next) => {
  const { completed, priority } = req.query;
  const filter = { user: req.user._id };
  
  // Apply filters if provided
  if (completed !== undefined) {
    filter.completed = completed === 'true';
  }
  if (priority) {
    filter.priority = priority;
  }
  
  const tasks = await Task.find(filter).sort('-createdAt');
  
  res.status(200).json({
    success: true,
    count: tasks.length,
    data: tasks,
  });
});

// @desc    Get single task
// @route   GET /api/v1/tasks/:id
// @access  Private
const getTask = catchAsync(async (req, res, next) => {
  const task = await Task.findById(req.params.id);
  
  if (!task) {
    return next(new AppError(`No task found with id ${req.params.id}`, 404));
  }
  
  // Check ownership
  if (task.user.toString() !== req.user._id.toString()) {
    return next(new AppError('Not authorized to access this task', 403));
  }
  
  res.status(200).json({
    success: true,
    data: task,
  });
});

// @desc    Update task
// @route   PUT /api/v1/tasks/:id
// @access  Private
const updateTask = catchAsync(async (req, res, next) => {
  let task = await Task.findById(req.params.id);
  
  if (!task) {
    return next(new AppError(`No task found with id ${req.params.id}`, 404));
  }
  
  // Check ownership
  if (task.user.toString() !== req.user._id.toString()) {
    return next(new AppError('Not authorized to update this task', 403));
  }
  
  task = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  
  res.status(200).json({
    success: true,
    data: task,
  });
});

// @desc    Delete task
// @route   DELETE /api/v1/tasks/:id
// @access  Private
const deleteTask = catchAsync(async (req, res, next) => {
  const task = await Task.findById(req.params.id);
  
  if (!task) {
    return next(new AppError(`No task found with id ${req.params.id}`, 404));
  }
  
  // Check ownership
  if (task.user.toString() !== req.user._id.toString()) {
    return next(new AppError('Not authorized to delete this task', 403));
  }
  
  await task.deleteOne();
  
  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
    data: null,
  });
});

module.exports = {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
};