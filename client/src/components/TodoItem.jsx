/**
 * Format an ISO date string into a concise, readable local date/time.
 */
function formatDate(isoString) {
  if (!isoString) {
    return "";
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

/**
 * Displays a single todo with completion toggle, edit, and delete actions.
 */
function TodoItem({
  todo,
  isEditing,
  isBusy,
  onToggle,
  onEdit,
  onRequestDelete
}) {
  const createdLabel = formatDate(todo.createdAt);

  return (
    <li
      className={`todo-item ${todo.completed ? "todo-item--completed" : ""} ${
        isEditing ? "todo-item--editing" : ""
      }`}
    >
      <div className="todo-item-main">
        <div className="todo-checkbox-wrap">
          <input
            id={`todo-check-${todo._id}`}
            type="checkbox"
            className="todo-checkbox"
            checked={Boolean(todo.completed)}
            onChange={() => onToggle(todo._id)}
            disabled={isBusy}
            aria-label={`Mark "${todo.title}" as ${
              todo.completed ? "pending" : "completed"
            }`}
          />
        </div>

        <div className="todo-content">
          <div className="todo-title-row">
            <label
              htmlFor={`todo-check-${todo._id}`}
              className="todo-title"
            >
              {todo.title}
            </label>
            <span
              className={`status-pill ${
                todo.completed ? "status-pill--completed" : "status-pill--pending"
              }`}
            >
              {todo.completed ? "Completed" : "Pending"}
            </span>
          </div>

          {todo.description && (
            <p className="todo-description">{todo.description}</p>
          )}

          {createdLabel && (
            <p className="todo-meta">Added {createdLabel}</p>
          )}
        </div>
      </div>

      <div className="todo-actions">
        <button
          type="button"
          className="btn btn-sm btn-outline"
          onClick={() => onEdit(todo)}
          disabled={isBusy}
          aria-label={`Edit "${todo.title}"`}
        >
          Edit
        </button>

        <button
          type="button"
          className="btn btn-sm btn-danger-outline"
          onClick={() => onRequestDelete(todo)}
          disabled={isBusy}
          aria-label={`Delete "${todo.title}"`}
        >
          {isBusy ? "Working..." : "Delete"}
        </button>
      </div>
    </li>
  );
}

export default TodoItem;
