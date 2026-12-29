
const TaskFilters = ({ filters, onFilterChange }) => {

  return (
    <div className="task-filters">

      <select
        value={filters.status}
        onChange={(e) =>
          onFilterChange("status", e.target.value)
        }
      >
        <option value="">All Statuses</option>
        <option value="todo">To Do</option>
        <option value="in-progress">In Progress</option>
        <option value="review">Review</option>
        <option value="done">Done</option>
      </select>

      <select
        value={filters.priority}
        onChange={(e) =>
          onFilterChange("priority", e.target.value)
        }
      >
        <option value="">All Priorities</option>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>

    </div>
  );
};

export default TaskFilters;
