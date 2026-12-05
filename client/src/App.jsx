import { useCallback, useEffect, useMemo, useState } from "react";
import ConfirmDialog from "./components/ConfirmDialog";
import TodoFilters from "./components/TodoFilters";
import TodoForm from "./components/TodoForm";
import TodoList from "./components/TodoList";
import TodoSummary from "./components/TodoSummary";
import {
  createTodo,
  deleteTodo,
  getTodos,
  toggleTodo,
  updateTodo
} from "./services/todoService";

function App() {
  const [todos, setTodos] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [editingTodo, setEditingTodo] = useState(null);
  const [todoToDelete, setTodoToDelete] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyTodoId, setBusyTodoId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const showFeedback = useCallback((type, message) => {
    setFeedback({ type, message });
  }, []);

  useEffect(() => {
    if (!feedback || feedback.type !== "success") {
      return undefined;
    }

    const timer = setTimeout(() => {
      setFeedback((current) =>
        current && current.type === "success" ? null : current
      );
    }, 4000);

    return () => clearTimeout(timer);
  }, [feedback]);

  const loadTodos = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await getTodos();
      setTodos(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      showFeedback("error", error.message || "Failed to load todos.");
    } finally {
      setIsLoading(false);
    }
  }, [showFeedback]);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  const counts = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((todo) => todo.completed).length;
    const pending = total - completed;
    return { all: total, pending, completed };
  }, [todos]);

  const filteredTodos = useMemo(() => {
    if (activeFilter === "pending") {
      return todos.filter((todo) => !todo.completed);
    }
    if (activeFilter === "completed") {
      return todos.filter((todo) => todo.completed);
    }
    return todos;
  }, [todos, activeFilter]);

  async function handleFormSubmit(formData) {
    if (isSubmitting) {
      return false;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      if (editingTodo) {
        const response = await updateTodo(editingTodo._id, formData);
        const updated = response.data;
        setTodos((prev) =>
          prev.map((item) => (item._id === updated._id ? updated : item))
        );
        setEditingTodo(null);
        showFeedback("success", response.message || "Todo updated successfully.");
      } else {
        const response = await createTodo(formData);
        const created = response.data;
        setTodos((prev) => [created, ...prev]);
        showFeedback("success", response.message || "Todo created successfully.");
      }
      return true;
    } catch (error) {
      showFeedback("error", error.message || "Failed to save todo.");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggleTodo(id) {
    if (busyTodoId) {
      return;
    }

    setBusyTodoId(id);
    setFeedback(null);

    try {
      const response = await toggleTodo(id);
      const updated = response.data;
      setTodos((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      if (editingTodo && editingTodo._id === updated._id) {
        setEditingTodo(updated);
      }
      showFeedback("success", response.message || "Todo status updated.");
    } catch (error) {
      showFeedback("error", error.message || "Failed to update todo status.");
    } finally {
      setBusyTodoId(null);
    }
  }

  function handleStartEdit(todo) {
    setEditingTodo(todo);
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleCancelEdit() {
    setEditingTodo(null);
  }

  async function handleConfirmDelete() {
    if (!todoToDelete || busyTodoId) {
      return;
    }

    const targetId = todoToDelete._id;
    setBusyTodoId(targetId);
    setFeedback(null);

    try {
      const response = await deleteTodo(targetId);
      setTodos((prev) => prev.filter((item) => item._id !== targetId));
      if (editingTodo && editingTodo._id === targetId) {
        setEditingTodo(null);
      }
      setTodoToDelete(null);
      showFeedback("success", response.message || "Todo deleted successfully.");
    } catch (error) {
      showFeedback("error", error.message || "Failed to delete todo.");
    } finally {
      setBusyTodoId(null);
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <div>
            <p className="brand-eyebrow">Full-Stack Workspace</p>
            <h1 className="app-title">TaskFlow Todo Dashboard</h1>
            <p className="app-subtitle">
              Organize tasks, track progress, and keep work moving with MongoDB
              persistence.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-secondary refresh-btn"
            onClick={loadTodos}
            disabled={isLoading}
          >
            {isLoading ? "Refreshing..." : "Refresh List"}
          </button>
        </div>
      </header>

      <main className="app-main">
        {feedback && (
          <div
            className={`alert ${
              feedback.type === "error" ? "alert--error" : "alert--success"
            }`}
            role={feedback.type === "error" ? "alert" : "status"}
            aria-live="polite"
          >
            <span>{feedback.message}</span>
            <button
              type="button"
              className="alert-dismiss"
              onClick={() => setFeedback(null)}
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        )}

        <TodoSummary
          totalCount={counts.all}
          pendingCount={counts.pending}
          completedCount={counts.completed}
        />

        <div className="dashboard-grid">
          <div className="dashboard-sidebar">
            <TodoForm
              editingTodo={editingTodo}
              onSubmit={handleFormSubmit}
              onCancelEdit={handleCancelEdit}
              isSubmitting={isSubmitting}
            />
          </div>

          <section
            className="panel todo-list-panel"
            aria-labelledby="todo-list-heading"
          >
            <div className="panel-header list-panel-header">
              <div>
                <h2 id="todo-list-heading" className="panel-title">
                  Your Tasks
                </h2>
                <p className="panel-subtitle">
                  Showing {filteredTodos.length} of {counts.all} total{" "}
                  {counts.all === 1 ? "task" : "tasks"}
                </p>
              </div>

              <TodoFilters
                activeFilter={activeFilter}
                onFilterChange={setActiveFilter}
                counts={counts}
              />
            </div>

            <TodoList
              todos={filteredTodos}
              totalCount={counts.all}
              activeFilter={activeFilter}
              isLoading={isLoading}
              editingTodoId={editingTodo ? editingTodo._id : null}
              busyTodoId={busyTodoId}
              onToggle={handleToggleTodo}
              onEdit={handleStartEdit}
              onRequestDelete={setTodoToDelete}
              onResetFilter={() => setActiveFilter("all")}
            />
          </section>
        </div>
      </main>

      <ConfirmDialog
        todo={todoToDelete}
        isDeleting={Boolean(
          todoToDelete && busyTodoId === todoToDelete._id
        )}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTodoToDelete(null)}
      />
    </div>
  );
}

export default App;
