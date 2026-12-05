import TodoItem from "./TodoItem";

/**
 * Renders the filtered list of todos, a loading indicator, or a contextual empty state.
 */
function TodoList({
  todos,
  totalCount,
  activeFilter,
  isLoading,
  editingTodoId,
  busyTodoId,
  onToggle,
  onEdit,
  onRequestDelete,
  onResetFilter
}) {
  if (isLoading) {
    return (
      <div className="state-box" role="status" aria-live="polite">
        <span className="spinner" aria-hidden="true" />
        <p className="state-title">Loading your todos...</p>
      </div>
    );
  }

  if (totalCount === 0) {
    return (
      <div className="state-box empty-state">
        <div className="empty-icon" aria-hidden="true">
          ✓
        </div>
        <h3 className="state-title">No todos yet</h3>
        <p className="state-description">
          Add your first task using the form to start tracking your work.
        </p>
      </div>
    );
  }

  if (todos.length === 0) {
    return (
      <div className="state-box empty-state">
        <h3 className="state-title">No {activeFilter} todos</h3>
        <p className="state-description">
          There are currently no tasks in the "{activeFilter}" view.
        </p>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onResetFilter}
        >
          Show All Todos
        </button>
      </div>
    );
  }

  return (
    <ul className="todo-list" aria-label="Todo items">
      {todos.map((todo) => (
        <TodoItem
          key={todo._id}
          todo={todo}
          isEditing={editingTodoId === todo._id}
          isBusy={busyTodoId === todo._id}
          onToggle={onToggle}
          onEdit={onEdit}
          onRequestDelete={onRequestDelete}
        />
      ))}
    </ul>
  );
}

export default TodoList;
