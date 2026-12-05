const mongoose = require("mongoose");
const Todo = require("../models/Todo");

/**
 * Validate a MongoDB ObjectId string and send a 400 error if invalid.
 */
function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

/**
 * GET /api/health
 * Report API and MongoDB connection status.
 */
async function getHealthStatus(req, res) {
  const readyState = mongoose.connection.readyState;
  const dbStatusMap = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting"
  };

  const databaseStatus = dbStatusMap[readyState] || "unknown";
  const isHealthy = readyState === 1;

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    message: isHealthy
      ? "API and database are running"
      : "API is running, but database is not connected",
    data: {
      status: isHealthy ? "ok" : "degraded",
      database: databaseStatus,
      timestamp: new Date().toISOString()
    }
  });
}

/**
 * GET /api/todos
 * Retrieve all todos sorted from newest to oldest.
 */
async function getTodos(req, res, next) {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      message: "Todos fetched successfully",
      data: todos
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/todos/:id
 * Retrieve a single todo by its MongoDB ID.
 */
async function getTodoById(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid todo ID"
      });
    }

    const todo = await Todo.findById(id);

    if (!todo) {
      return res.status(404).json({
        success: false,
        message: "Todo not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Todo fetched successfully",
      data: todo
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/todos
 * Create a new todo with a required title and optional description.
 */
async function createTodo(req, res, next) {
  try {
    const { title, description } = req.body || {};

    if (typeof title !== "string" || title.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Title is required"
      });
    }

    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Description must be a string"
      });
    }

    const todo = await Todo.create({
      title: title.trim(),
      description: description ? description.trim() : ""
    });

    res.status(201).json({
      success: true,
      message: "Todo created successfully",
      data: todo
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/todos/:id
 * Update a todo's title and/or description.
 */
async function updateTodo(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid todo ID"
      });
    }

    const { title, description } = req.body || {};
    const updates = {};

    if (title !== undefined) {
      if (typeof title !== "string" || title.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: "Title cannot be empty"
        });
      }
      updates.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return res.status(400).json({
          success: false,
          message: "Description must be a string"
        });
      }
      updates.description = description.trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide title or description to update"
      });
    }

    const updatedTodo = await Todo.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    });

    if (!updatedTodo) {
      return res.status(404).json({
        success: false,
        message: "Todo not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Todo updated successfully",
      data: updatedTodo
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/todos/:id/toggle
 * Toggle the completed status of a todo.
 */
async function toggleTodo(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid todo ID"
      });
    }

    const todo = await Todo.findById(id);

    if (!todo) {
      return res.status(404).json({
        success: false,
        message: "Todo not found"
      });
    }

    todo.completed = !todo.completed;
    const updatedTodo = await todo.save();

    res.status(200).json({
      success: true,
      message: updatedTodo.completed
        ? "Todo marked as completed"
        : "Todo marked as pending",
      data: updatedTodo
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/todos/:id
 * Delete a todo by ID.
 */
async function deleteTodo(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid todo ID"
      });
    }

    const deletedTodo = await Todo.findByIdAndDelete(id);

    if (!deletedTodo) {
      return res.status(404).json({
        success: false,
        message: "Todo not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Todo deleted successfully",
      data: deletedTodo
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getHealthStatus,
  getTodos,
  getTodoById,
  createTodo,
  updateTodo,
  toggleTodo,
  deleteTodo
};
