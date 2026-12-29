
import TaskForm from "./TaskForm";

const TaskModal = ({
  initialData,
  onSubmit,
  onClose,
  loading = false,
}) => {

  return (
    <div className="task-modal-overlay">

      <div className="task-modal">

        <button
          className="task-modal-close"
          onClick={onClose}
          type="button"
          disabled={loading}
        >
          ×
        </button>

        <TaskForm
          initialData={initialData}
          onSubmit={onSubmit}
          onCancel={onClose}
          loading={loading}
        />

      </div>

    </div>
  );
};

export default TaskModal;
