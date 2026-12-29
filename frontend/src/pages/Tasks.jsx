
import { useEffect, useMemo, useState } from "react";

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../services/taskService";

import TaskList from "../components/tasks/TaskList";
import TaskModal from "../components/tasks/TaskModal";
import TaskDetails from "../components/tasks/TaskDetails";
import TaskFilters from "../components/tasks/TaskFilters";
import TaskSearch from "../components/tasks/TaskSearch";
import { useAuth } from "../context/AuthContext";

import "./Tasks.css";

const Tasks = () => {
  const { user } = useAuth();

  // TASK DATA
  const [tasks, setTasks] = useState([]);

  // LOADING AND ERROR
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // MODAL
  const [showModal, setShowModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [viewTask, setViewTask] = useState(null);
  const [saving, setSaving] = useState(false);

  // SEARCH
  const [search, setSearch] = useState("");

  // FILTERS
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
  });

  // FETCH TASKS
  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await getTasks();

      console.log("Tasks API response:", response);

      setTasks(response.tasks || []);
    } catch (err) {
      console.error("Failed to fetch tasks:", err);

      setError(
        err.response?.data?.message ||
        "Failed to load tasks"
      );
    } finally {
      setLoading(false);
    }
  };

  // CREATE OR UPDATE TASK
  const handleSubmit = async (formData) => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (selectedTask) {
        await updateTask(selectedTask._id, formData);
        setSuccess("Task updated successfully.");
      } else {
        await createTask(formData);
        setSuccess("Task created successfully.");
      }

      setShowModal(false);
      setSelectedTask(null);

      await loadTasks();
    } catch (err) {
      console.error("Task save failed:", err);

      setError(
        err.response?.data?.message ||
        "Failed to save task"
      );
    } finally {
      setSaving(false);
    }
  };

  // EDIT TASK
  const handleEdit = (task) => {
    setSelectedTask(task);
    setShowModal(true);
  };

  // DELETE TASK
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteTask(id);

      await loadTasks();
    } catch (err) {
      console.error("Task deletion failed:", err);

      setError(
        err.response?.data?.message ||
        "Failed to delete task"
      );
    }
  };

  // SEARCH AND FILTER
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        task.title?.toLowerCase().includes(searchText) ||
        task.description?.toLowerCase().includes(searchText);

      const matchesStatus =
        !filters.status ||
        task.status === filters.status;

      const matchesPriority =
        !filters.priority ||
        task.priority === filters.priority;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority
      );
    });
  }, [tasks, search, filters]);

  // FILTER CHANGE
  const handleFilterChange = (name, value) => {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // OPEN CREATE MODAL
  const handleCreate = () => {
    setSelectedTask(null);
    setShowModal(true);
  };

  // CLOSE MODAL
  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedTask(null);
  };

  return (
    <div className="tasks-page">

      {/* PAGE HEADER */}
      <div className="tasks-header">

        <div className="tasks-header-left">
          <h1>Tasks</h1>

          <p>
            Manage, assign and track your team tasks.
          </p>
        </div>

        <button
          className="create-task-btn"
          onClick={handleCreate}
        >
          <span>+</span> Create Task
        </button>

      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="tasks-error">
          {error}
        </div>
      )}

      {success && (
        <div className="tasks-success">
          {success}
        </div>
      )}

      {/* TASK STATISTICS */}
      <div className="task-stats">

        <div className="task-stat-card">
          <span>Total Tasks</span>
          <h2>{tasks.length}</h2>
        </div>

        <div className="task-stat-card">
          <span>To Do</span>
          <h2>
            {tasks.filter((t) => t.status === "todo").length}
          </h2>
        </div>

        <div className="task-stat-card">
          <span>In Progress</span>
          <h2>
            {tasks.filter((t) => t.status === "in-progress").length}
          </h2>
        </div>

        <div className="task-stat-card">
          <span>Done</span>
          <h2>
            {tasks.filter((t) => t.status === "done").length}
          </h2>
        </div>

      </div>

      {/* SEARCH AND FILTERS */}
      <div className="tasks-toolbar">

        <TaskSearch
          search={search}
          onSearchChange={setSearch}
        />

        <TaskFilters
          filters={filters}
          onFilterChange={handleFilterChange}
        />

      </div>

      {/* TASK SECTION */}
      <div className="tasks-section">

        <div className="tasks-section-header">
          <div>
            <h2>All Tasks</h2>
            <p>
              Showing {filteredTasks.length} of {tasks.length} tasks
            </p>
          </div>
        </div>

        {loading ? (
          <div className="tasks-loading">
            Loading tasks...
          </div>
        ) : (
          <TaskList
            tasks={filteredTasks}
            user={user}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onView={setViewTask}
          />
        )}

      </div>

      {/* CREATE / EDIT MODAL */}
      {showModal && (
        <TaskModal
          initialData={selectedTask}
          onSubmit={handleSubmit}
          onClose={handleCloseModal}
          loading={saving}
        />
      )}

      {/* TASK DETAILS */}
      {viewTask && (
        <TaskDetails
          task={viewTask}
          onClose={() => setViewTask(null)}
        />
      )}

    </div>
  );
};

export default Tasks;
