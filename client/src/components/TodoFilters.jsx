/**
 * Filter bar for switching between All, Pending, and Completed todos.
 */
function TodoFilters({ activeFilter, onFilterChange, counts }) {
  const filterOptions = [
    { id: "all", label: "All", count: counts.all },
    { id: "pending", label: "Pending", count: counts.pending },
    { id: "completed", label: "Completed", count: counts.completed }
  ];

  return (
    <div className="filters-bar" role="group" aria-label="Filter todos by status">
      {filterOptions.map((option) => {
        const isActive = activeFilter === option.id;
        return (
          <button
            key={option.id}
            type="button"
            className={`filter-btn ${isActive ? "filter-btn--active" : ""}`}
            onClick={() => onFilterChange(option.id)}
            aria-pressed={isActive}
          >
            <span>{option.label}</span>
            <span className="filter-count">{option.count}</span>
          </button>
        );
      })}
    </div>
  );
}

export default TodoFilters;
