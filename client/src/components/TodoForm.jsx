import { useEffect, useRef, useState } from "react";

/**
 * Form component used for both creating a new todo and editing an existing todo.
 */
function TodoForm({ editingTodo, onSubmit, onCancelEdit, isSubmitting }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [validationError, setValidationError] = useState("");
  const titleInputRef = useRef(null);

  const isEditMode = Boolean(editingTodo);

  useEffect(() => {
    if (editingTodo) {
      setTitle(editingTodo.title || "");
      setDescription(editingTodo.description || "");
      setValidationError("");
      if (titleInputRef.current) {
        titleInputRef.current.focus();
      }
    } else {
      setTitle("");
      setDescription("");
      setValidationError("");
    }
  }, [editingTodo]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!trimmedTitle) {
      setValidationError("Please enter a todo title.");
      if (titleInputRef.current) {
        titleInputRef.current.focus();
      }
      return;
    }

    if (trimmedTitle.length > 150) {
      setValidationError("Title must be 150 characters or fewer.");
      return;
    }

    if (trimmedDescription.length > 1000) {
      setValidationError("Description must be 1000 characters or fewer.");
      return;
    }

    setValidationError("");

    const didSucceed = await onSubmit({
      title: trimmedTitle,
      description: trimmedDescription
    });

    if (didSucceed && !isEditMode) {
      setTitle("");
      setDescription("");
    }
  }

  function handleTitleChange(event) {
    setTitle(event.target.value);
    if (validationError) {
      setValidationError("");
    }
  }

  return (
    <section
      className={`panel todo-form-panel ${isEditMode ? "todo-form-panel--editing" : ""}`}
      aria-labelledby="todo-form-heading"
    >
      <div className="panel-header">
        <div>
          <h2 id="todo-form-heading" className="panel-title">
            {isEditMode ? "Edit Todo" : "Add a New Todo"}
          </h2>
          <p className="panel-subtitle">
            {isEditMode
              ? `Updating "${editingTodo.title}"`
              : "Create a task with a title and an optional description."}
          </p>
        </div>

        {isEditMode && (
          <span className="mode-badge" aria-live="polite">
            Edit Mode
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="todo-form">
        <div className="form-group">
          <label htmlFor="todo-title" className="form-label">
            Title <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <input
            ref={titleInputRef}
            id="todo-title"
            name="title"
            type="text"
            className={`form-input ${validationError ? "form-input--error" : ""}`}
            placeholder="e.g., Finish REST API documentation"
            value={title}
            onChange={handleTitleChange}
            maxLength={150}
            required
            disabled={isSubmitting}
            aria-invalid={Boolean(validationError)}
            aria-describedby={validationError ? "todo-title-error" : undefined}
          />
          {validationError && (
            <p id="todo-title-error" className="field-error" role="alert">
              {validationError}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="todo-description" className="form-label">
            Description <span className="optional-label">(optional)</span>
          </label>
          <textarea
            id="todo-description"
            name="description"
            className="form-textarea"
            placeholder="Add extra notes, context, or next steps..."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            maxLength={1000}
            disabled={isSubmitting}
          />
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="spinner spinner--sm" aria-hidden="true" />
                {isEditMode ? "Saving Changes..." : "Adding Todo..."}
              </>
            ) : isEditMode ? (
              "Save Changes"
            ) : (
              "Add Todo"
            )}
          </button>

          {isEditMode && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancelEdit}
              disabled={isSubmitting}
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

export default TodoForm;
