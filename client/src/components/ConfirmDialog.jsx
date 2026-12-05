import { useEffect, useRef } from "react";

/**
 * Accessible confirmation modal shown before permanently deleting a todo.
 */
function ConfirmDialog({ todo, isDeleting, onConfirm, onCancel }) {
  const cancelButtonRef = useRef(null);

  useEffect(() => {
    if (!todo) {
      return undefined;
    }

    if (cancelButtonRef.current) {
      cancelButtonRef.current.focus();
    }

    function handleKeyDown(event) {
      if (event.key === "Escape" && !isDeleting) {
        onCancel();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [todo, isDeleting, onCancel]);

  if (!todo) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={() => {
        if (!isDeleting) {
          onCancel();
        }
      }}
    >
      <div
        className="modal-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-title"
        aria-describedby="confirm-delete-description"
        onClick={(event) => event.stopPropagation()}
      >
        <h3 id="confirm-delete-title" className="modal-title">
          Delete Todo?
        </h3>
        <p id="confirm-delete-description" className="modal-description">
          Are you sure you want to delete{" "}
          <strong>&ldquo;{todo.title}&rdquo;</strong>? This action cannot be
          undone.
        </p>

        <div className="modal-actions">
          <button
            ref={cancelButtonRef}
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <span className="spinner spinner--sm" aria-hidden="true" />
                Deleting...
              </>
            ) : (
              "Delete Todo"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
