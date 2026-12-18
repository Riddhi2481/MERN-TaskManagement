import DropZone from "./DropZone";
import DraggableTask from "./DraggableTask";

const KanbanColumn = ({ column, tasks }) => {
  return (
    <div className="kanban-column">
      <div className="kanban-column-header">
        <h3>{column.title}</h3>

        <span className="task-count">
          {tasks.length}
        </span>
      </div>

      <DropZone id={column.id}>
        <div className="kanban-task-list">
          {tasks.length === 0 ? (
            <div className="empty-column">
              Drop tasks here
            </div>
          ) : (
            tasks.map((task) => (
              <DraggableTask
                key={task._id}
                task={task}
              />
            ))
          )}
        </div>
      </DropZone>
    </div>
  );
};

export default KanbanColumn;