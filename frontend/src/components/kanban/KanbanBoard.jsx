
import { useEffect, useState } from "react";

import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

import KanbanColumn from "./KanbanColumn";
import "./Kanban.css";

// Backend API URL
const API_URL = "http://localhost:5000/api";

// Kanban columns
const columns = [
  {
    id: "todo",
    title: "TODO",
  },
  {
    id: "in-progress",
    title: "IN PROGRESS",
  },
  {
    id: "review",
    title: "REVIEW",
  },
  {
    id: "done",
    title: "DONE",
  },
];

const KanbanBoard = () => {

  // React state
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Drag and drop sensor
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Fetch tasks when component loads
  useEffect(() => {
    fetchTasks();
  }, []);

  // GET ALL TASKS
  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/tasks`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to fetch tasks"
        );
      }

      setTasks(data.tasks || []);

    } catch (error) {
      console.error("Fetch tasks error:", error);
      setError(error.message);

    } finally {
      setLoading(false);
    }
  };

  // UPDATE TASK STATUS API
  const updateTaskStatus = async (taskId, newStatus) => {

    const token = localStorage.getItem("token");

    const response = await fetch(
      `${API_URL}/tasks/${taskId}/status`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Failed to update task status"
      );
    }

    return data.task;
  };

  // HANDLE DRAG AND DROP
  const handleDragEnd = async (event) => {

    const { active, over } = event;

    // If task is not dropped anywhere
    if (!over) {
      return;
    }

    const taskId = active.id;
    const newStatus = over.id;

    // Find dragged task
    const task = tasks.find(
      (item) => item._id === taskId
    );

    if (!task) {
      return;
    }

    // Prevent unnecessary API calls
    if (task.status === newStatus) {
      return;
    }

    // Validate destination column
    const validStatus = columns.some(
      (column) => column.id === newStatus
    );

    if (!validStatus) {
      return;
    }

    // Store previous state for rollback
    const previousTasks = [...tasks];

    // Optimistic UI update
    setTasks((currentTasks) =>
      currentTasks.map((item) =>
        item._id === taskId
          ? {
              ...item,
              status: newStatus,
            }
          : item
      )
    );

    try {

      // Update MongoDB through backend API
      await updateTaskStatus(taskId, newStatus);

      console.log(
        `Task ${taskId} moved to ${newStatus}`
      );

    } catch (error) {

      console.error(
        "Status update error:",
        error
      );

      // Rollback if API fails
      setTasks(previousTasks);

      alert(
        error.message ||
        "Failed to update task status"
      );
    }
  };

  // LOADING STATE
  if (loading) {
    return (
      <div className="kanban-loading">
        Loading tasks...
      </div>
    );
  }

  // ERROR STATE
  if (error) {
    return (
      <div className="kanban-error">
        <p>{error}</p>

        <button onClick={fetchTasks}>
          Retry
        </button>
      </div>
    );
  }

  // MAIN KANBAN UI
  return (
    <div className="kanban-container">

      {/* Header */}
      <div className="kanban-title">
        <div>
          <h2>Kanban Board</h2>

          <p>
            Manage your tasks by status
          </p>
        </div>

        <button onClick={fetchTasks}>
          Refresh Tasks
        </button>
      </div>

      {/* Drag and Drop Context */}
      <DndContext
        sensors={sensors}
        onDragEnd={handleDragEnd}
      >

        {/* Kanban Columns */}
        <div className="kanban-board">

          {columns.map((column) => {

            // Filter tasks according to status
            const columnTasks = tasks.filter(
              (task) =>
                task.status === column.id
            );

            return (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={columnTasks}
              />
            );

          })}

        </div>

      </DndContext>

    </div>
  );
};

export default KanbanBoard;
