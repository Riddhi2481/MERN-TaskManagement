
import TaskForm from "./TaskForm";

const TaskModal = ({
  initialData,
  onSubmit,
  onClose,
}) => {

  return (
    <div className="task-modal-overlay">

      <div className="task-modal">

        <button
          className="task-modal-close"
          onClick={onClose}
          type="button"
        >
          ×
        </button>

        <TaskForm
          initialData={initialData}
          onSubmit={onSubmit}
          onCancel={onClose}
        />

      </div>

    </div>
  );
};

export default TaskModal;
