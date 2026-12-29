
const TaskCard = ({ task, user, onEdit, onDelete, onView }) => {
  const createdById = task.createdBy?._id || task.createdBy;
  const assignedToId = task.assignedTo?._id || task.assignedTo;
  const projectOwnerId =
    task.project?.createdBy?._id || task.project?.createdBy;
  const userId = user?.id?.toString();
  const canManage =
    user?.role === "admin" ||
    createdById?.toString() === userId ||
    assignedToId?.toString() === userId ||
    projectOwnerId?.toString() === userId;
  const canDelete =
    user?.role === "admin" ||
    createdById?.toString() === userId ||
    projectOwnerId?.toString() === userId;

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

        {canManage && (
          <button onClick={() => onEdit(task)}>
            Edit
          </button>
        )}

        {canDelete && (
          <button onClick={() => onDelete(task._id)}>
            Delete
          </button>
        )}
      </div>

    </div>
  );
};

export default TaskCard;
