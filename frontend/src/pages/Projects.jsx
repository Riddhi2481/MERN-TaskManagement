
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import projectService from "../services/projectService";
import { useAuth } from "../context/AuthContext";

import ProjectList from "../components/projects/ProjectList";
import ProjectModal from "../components/projects/ProjectModal";
import Loader from "../components/common/Loader";
import "./Projects.css";
const Projects = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState("");

  // FETCH PROJECTS
  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await projectService.getProjects();

      console.log("Fetched projects:", data);

      setProjects(data || []);
    } catch (error) {
      console.error("Error fetching projects:", error);

      setError(
        error.response?.data?.message ||
        "Failed to fetch projects."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // CREATE PROJECT
  const handleCreate = () => {
    setSelectedProject(null);
    setModalOpen(true);
  };

  // EDIT PROJECT
  const handleEdit = (project) => {
    setSelectedProject(project);
    setModalOpen(true);
  };

  // VIEW PROJECT
  const handleView = (id) => {
    navigate(`/projects/${id}`);
  };

  // DELETE PROJECT
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmed) return;

    try {
      await projectService.deleteProject(id);

      setProjects((previousProjects) =>
        previousProjects.filter(
          (project) => project._id !== id
        )
      );
    } catch (error) {
      console.error("Delete error:", error);

      alert(
        error.response?.data?.message ||
        "Failed to delete project."
      );
    }
  };

  // CREATE / UPDATE PROJECT
  const handleFormSubmit = async (formData) => {
    try {
      setFormLoading(true);
      setError("");

      if (selectedProject) {
        await projectService.updateProject(
          selectedProject._id,
          formData
        );
      } else {
        await projectService.createProject(formData);
      }

      setModalOpen(false);
      setSelectedProject(null);

      await fetchProjects();
    } catch (error) {
      console.error("Save project error:", error);

      setError(
        error.response?.data?.message ||
        "Failed to save project."
      );
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="projects-page">

      <div className="projects-header">
        <div>
          <h1>Projects</h1>
          <p>Manage and track your team projects.</p>
        </div>

        <button
          className="primary-btn"
          onClick={handleCreate}
        >
          + Create Project
        </button>
      </div>

      {error && (
        <p className="error-message">{error}</p>
      )}

      <ProjectList
        projects={projects}
        user={user}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <ProjectModal
        isOpen={modalOpen}
        project={selectedProject}
        onSubmit={handleFormSubmit}
        onClose={() => {
          setModalOpen(false);
          setSelectedProject(null);
        }}
        loading={formLoading}
      />

    </div>
  );
};

export default Projects;
