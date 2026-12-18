
const TaskCard = ({ task, onEdit, onDelete, onView }) => {
  return (
    <div className="task-card">

      <div className="task-card-content">
        <h3>{task.title}</h3>

        <p>{task.description}</p>

        <div className="task-meta">
          <span className={`task-status ${task.status}`}>
            {task.status}
          </span>

          {task.priority && (
            <span className={`task-priority ${task.priority}`}>
              {task.priority}
            </span>
          )}
        </div>
      </div>

      <div className="task-actions">
        <button onClick={() => onView(task)}>
          View
        </button>

        <button onClick={() => onEdit(task)}>
          Edit
        </button>

        <button onClick={() => onDelete(task._id)}>
          Delete
        </button>
      </div>

    </div>
  );
};

export default TaskCard;
