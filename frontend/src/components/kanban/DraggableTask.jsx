import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

const DraggableTask = ({ task }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
  } = useDraggable({
    id: task._id,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="kanban-task-card"
    >
      <h4>{task.title}</h4>

      {task.description && (
        <p>{task.description}</p>
      )}

      <span
        className={`kanban-task-priority ${
          task.priority || "medium"
        }`}
      >
        {task.priority || "medium"}
      </span>

      {task.assignedTo && (
        <small>
          Assigned to:{" "}
          {task.assignedTo.name || task.assignedTo.email}
        </small>
      )}
    </div>
  );
};

export default DraggableTask;