
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import projectService from "../services/projectService";
import { getTasks } from "../services/taskService";

import "./Dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH DASHBOARD DATA
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [projectData, taskResponse] = await Promise.all([
          projectService.getProjects(),
          getTasks(),
        ]);

        const taskData = Array.isArray(taskResponse)
          ? taskResponse
          : taskResponse?.tasks || [];

        setProjects(
          Array.isArray(projectData) ? projectData : []
        );

        setTasks(taskData);
      } catch (err) {
        console.error("Dashboard loading error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load dashboard data. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // DASHBOARD STATISTICS
  const statistics = useMemo(() => {
    const completed = tasks.filter(
      (task) => task.status === "done"
    ).length;

    const inProgress = tasks.filter(
      (task) => task.status === "in-progress"
    ).length;

    const review = tasks.filter(
      (task) => task.status === "review"
    ).length;

    const todo = tasks.filter(
      (task) => task.status === "todo"
    ).length;

    return {
      totalProjects: projects.length,
      totalTasks: tasks.length,
      completed,
      inProgress,
      review,
      todo,
    };
  }, [projects, tasks]);

  const completionPercentage =
    statistics.totalTasks > 0
      ? Math.round(
          (statistics.completed / statistics.totalTasks) * 100
        )
      : 0;

  // RECENT PROJECTS
  const recentProjects = useMemo(() => {
    return [...projects]
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      )
      .slice(0, 4);
  }, [projects]);

  // RECENT TASKS
  const recentTasks = useMemo(() => {
    return [...tasks]
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      )
      .slice(0, 5);
  }, [tasks]);

  const getStatusLabel = (status) => {
    const labels = {
      todo: "To Do",
      "in-progress": "In Progress",
      review: "In Review",
      done: "Completed",
    };

    return labels[status] || status || "Unknown";
  };

  const formatDate = (date) => {
    if (!date) return "Recently";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Recently";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getProjectName = (task) => {
    if (!task.project) return "No project";

    if (typeof task.project === "string") {
      return "Project";
    }

    return task.project.name || "Project";
  };

  // LOADING STATE
  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-loading">
          <div className="dashboard-spinner"></div>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // ERROR STATE
  if (error) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-error">
          <h3>Something went wrong</h3>
          <p>{error}</p>

          <button
            className="dashboard-primary-btn"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">

      {/* PAGE HEADER */}
      <section className="dashboard-header">
        <div>
          <span className="dashboard-eyebrow">
            WORKSPACE OVERVIEW
          </span>

          <h1>
            Welcome back, {user?.name || "User"}!
          </h1>

          <p>
            Here's what's happening with your projects and tasks today.
          </p>
        </div>

        <div className="dashboard-header-actions">
          <button
            className="dashboard-secondary-btn"
            onClick={() => navigate("/projects")}
          >
            View Projects
          </button>

          <button
            className="dashboard-primary-btn"
            onClick={() => navigate("/tasks")}
          >
            + View Tasks
          </button>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="dashboard-stats">

        <div className="dashboard-stat-card">
          <div className="stat-top">
            <div className="stat-icon purple-icon">P</div>
            <span className="stat-label">Projects</span>
          </div>

          <h2>{statistics.totalProjects}</h2>

          <p>Total projects in your workspace</p>
        </div>

        <div className="dashboard-stat-card">
          <div className="stat-top">
            <div className="stat-icon blue-icon">T</div>
            <span className="stat-label">Total Tasks</span>
          </div>

          <h2>{statistics.totalTasks}</h2>

          <p>Tasks across all projects</p>
        </div>

        <div className="dashboard-stat-card">
          <div className="stat-top">
            <div className="stat-icon green-icon">✓</div>
            <span className="stat-label">Completed</span>
          </div>

          <h2>{statistics.completed}</h2>

          <p>Successfully completed tasks</p>
        </div>

        <div className="dashboard-stat-card">
          <div className="stat-top">
            <div className="stat-icon orange-icon">◷</div>
            <span className="stat-label">In Progress</span>
          </div>

          <h2>{statistics.inProgress}</h2>

          <p>Tasks currently being worked on</p>
        </div>

      </section>

      {/* MAIN DASHBOARD CONTENT */}
      <section className="dashboard-main-grid">

        {/* TASK OVERVIEW */}
        <div className="dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>Task Overview</h2>
              <p>Track your team's task progress</p>
            </div>

            <button
              className="dashboard-text-btn"
              onClick={() => navigate("/tasks")}
            >
              View all
            </button>
          </div>

          <div className="task-progress-section">

            <div className="progress-summary">
              <div>
                <h3>{completionPercentage}%</h3>
                <span>Completion rate</span>
              </div>

              <div className="progress-total">
                {statistics.completed}/{statistics.totalTasks} tasks
              </div>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${completionPercentage}%` }}
              ></div>
            </div>

            <div className="task-status-list">

              <div className="task-status-item">
                <div className="status-name">
                  <span className="status-dot todo-dot"></span>
                  To Do
                </div>
                <strong>{statistics.todo}</strong>
              </div>

              <div className="task-status-item">
                <div className="status-name">
                  <span className="status-dot progress-dot"></span>
                  In Progress
                </div>
                <strong>{statistics.inProgress}</strong>
              </div>

              <div className="task-status-item">
                <div className="status-name">
                  <span className="status-dot review-dot"></span>
                  In Review
                </div>
                <strong>{statistics.review}</strong>
              </div>

              <div className="task-status-item">
                <div className="status-name">
                  <span className="status-dot completed-dot"></span>
                  Completed
                </div>
                <strong>{statistics.completed}</strong>
              </div>

            </div>
          </div>
        </div>

        {/* WORKSPACE SUMMARY */}
        <div className="dashboard-panel workspace-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>Workspace</h2>
              <p>Your account information</p>
            </div>
            <div className="workspace-icon">✦</div>
          </div>

          <div className="workspace-profile">
            <div className="workspace-avatar">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>

            <div>
              <h3>{user?.name || "User"}</h3>
              <p>{user?.email || "No email available"}</p>
            </div>
          </div>

          <div className="workspace-info">
            <div>
              <span>Account</span>
              <strong>Active</strong>
            </div>

            <div>
              <span>Total Projects</span>
              <strong>{statistics.totalProjects}</strong>
            </div>

            <div>
              <span>Total Tasks</span>
              <strong>{statistics.totalTasks}</strong>
            </div>
          </div>
        </div>

      </section>

      {/* RECENT PROJECTS */}
      <section className="dashboard-panel recent-section">

        <div className="dashboard-panel-header">
          <div>
            <h2>Recent Projects</h2>
            <p>Stay updated with your latest projects</p>
          </div>

          <button
            className="dashboard-text-btn"
            onClick={() => navigate("/projects")}
          >
            View all projects →
          </button>
        </div>

        {recentProjects.length === 0 ? (
          <div className="dashboard-empty">
            <div className="empty-icon">▣</div>
            <h3>No projects yet</h3>
            <p>Create your first project to get started.</p>

            <button
              className="dashboard-primary-btn"
              onClick={() => navigate("/projects")}
            >
              Explore Projects
            </button>
          </div>
        ) : (
          <div className="recent-project-grid">
            {recentProjects.map((project) => (
              <div
                className="recent-project-card"
                key={project._id}
                onClick={() => navigate(`/projects/${project._id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    navigate(`/projects/${project._id}`);
                  }
                }}
              >
                <div className="project-card-top">
                  <div className="project-mini-icon">P</div>

                  <span className="project-status">
                    {project.status || "Active"}
                  </span>
                </div>

                <h3>{project.name || "Untitled Project"}</h3>

                <p>
                  {project.description || "No project description available."}
                </p>

                <div className="project-card-footer">
                  <span>
                    Created {formatDate(project.createdAt)}
                  </span>
                  <span>View →</span>
                </div>
              </div>
            ))}
          </div>
        )}

      </section>

      {/* RECENT TASKS */}
      <section className="dashboard-panel recent-section">

        <div className="dashboard-panel-header">
          <div>
            <h2>Recent Tasks</h2>
            <p>Review your latest task activities</p>
          </div>

          <button
            className="dashboard-text-btn"
            onClick={() => navigate("/tasks")}
          >
            View all tasks →
          </button>
        </div>

        {recentTasks.length === 0 ? (
          <div className="dashboard-empty">
            <div className="empty-icon">✓</div>
            <h3>No tasks available</h3>
            <p>Your tasks will appear here once they are created.</p>
          </div>
        ) : (
          <div className="recent-task-list">

            {recentTasks.map((task) => (
              <div className="recent-task-item" key={task._id}>

                <div className="task-item-info">
                  <div className="task-check-icon">✓</div>

                  <div>
                    <h3>{task.title || "Untitled Task"}</h3>
                    <p>
                      {getProjectName(task)} · Created{" "}
                      {formatDate(task.createdAt)}
                    </p>
                  </div>
                </div>

                <span
                  className={`task-status-badge status-${task.status || "todo"}`}
                >
                  {getStatusLabel(task.status)}
                </span>

              </div>
            ))}

          </div>
        )}

      </section>

    </div>
  );
};

export default Dashboard;
