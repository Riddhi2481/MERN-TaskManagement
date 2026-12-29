
import { useEffect, useState } from "react";

const TaskForm = ({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
}) => {

  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    status: initialData?.status || "todo",
    priority: initialData?.priority || "medium",
    project: initialData?.project?._id || initialData?.project || "",
    assignedTo: initialData?.assignedTo?._id || initialData?.assignedTo || "",
  });

  useEffect(() => {
    setFormData({
      title: initialData?.title || "",
      description: initialData?.description || "",
      status: initialData?.status || "todo",
      priority: initialData?.priority || "medium",
      project:
        initialData?.project?._id ||
        initialData?.project ||
        "",
      assignedTo:
        initialData?.assignedTo?._id ||
        initialData?.assignedTo ||
        "",
    });
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="task-form">

      <h2>{initialData ? "Edit Task" : "Create Task"}</h2>

      <label>Task Title</label>
      <input
        type="text"
        name="title"
        value={formData.title}
        onChange={handleChange}
        placeholder="Enter task title"
        required
      />

      <label>Description</label>
      <textarea
        name="description"
        value={formData.description}
        onChange={handleChange}
        placeholder="Enter task description"
      />

      <label>Status</label>
      <select
        name="status"
        value={formData.status}
        onChange={handleChange}
      >
        <option value="todo">To Do</option>
        <option value="in-progress">In Progress</option>
        <option value="review">Review</option>
        <option value="done">Done</option>
      </select>

      <label>Priority</label>
      <select
        name="priority"
        value={formData.priority}
        onChange={handleChange}
      >
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>

      <label>Project ID</label>
      <input
        type="text"
        name="project"
        value={formData.project}
        onChange={handleChange}
        placeholder="Enter project ID"
        required
      />

      <label>Assigned User ID</label>
      <input
        type="text"
        name="assignedTo"
        value={formData.assignedTo}
        onChange={handleChange}
        placeholder="Enter assigned user ID"
      />

      <div className="task-form-actions">
        <button type="submit" disabled={loading}>
          {loading
            ? "Saving..."
            : initialData
            ? "Update Task"
            : "Create Task"}
        </button>

        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </button>
      </div>

    </form>
  );
};

export default TaskForm;
    