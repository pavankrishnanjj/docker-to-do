/**
 * Displays Total, Pending, and Completed todo counts in a responsive summary bar.
 */
function TodoSummary({ totalCount, pendingCount, completedCount }) {
  const completionRate =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <section className="summary-section" aria-label="Todo summary statistics">
      <div className="summary-grid">
        <div className="summary-card summary-card--total">
          <span className="summary-label">Total Todos</span>
          <strong className="summary-value">{totalCount}</strong>
        </div>

        <div className="summary-card summary-card--pending">
          <span className="summary-label">Pending</span>
          <strong className="summary-value">{pendingCount}</strong>
        </div>

        <div className="summary-card summary-card--completed">
          <span className="summary-label">Completed</span>
          <strong className="summary-value">{completedCount}</strong>
        </div>
      </div>

      <div className="progress-card">
        <div className="progress-header">
          <span className="progress-label">Completion Progress</span>
          <span className="progress-percentage">{completionRate}%</span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall task completion percentage"
        >
          <div
            className="progress-fill"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>
    </section>
  );
}

export default TodoSummary;
