
import TaskCard from "./TaskCard";

const TaskList = ({
  tasks,
  onEdit,
  onDelete,
  onView,
}) => {

  if (!tasks || tasks.length === 0) {
    return (
      <div className="empty-tasks">
        <h3>No tasks found</h3>
        <p>Create your first task to get started.</p>
      </div>
    );
  }

  return (
    <div className="task-list">

      {tasks.map((task) => (
        <TaskCard
          key={task._id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
          onView={onView}
        />
      ))}

    </div>
  );
};

export default TaskList;
