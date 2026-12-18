
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import projectService from "../services/projectService";
import Loader from "../components/common/Loader";

const ProjectDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true);

        const data = await projectService.getProjectById(id);

        setProject(data);
      } catch (error) {
        console.error("Project details error:", error);

        setError(
          error.response?.data?.message ||
          "Failed to load project details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id]);

  if (loading) return <Loader />;

  if (error) {
    return (
      <div className="projects-page">
        <p>{error}</p>
        <button onClick={() => navigate("/projects")}>
          Back to Projects
        </button>
      </div>
    );
  }

  if (!project) return null;

  return (
    <div className="projects-page">
      <button onClick={() => navigate("/projects")}>
        ← Back to Projects
      </button>

      <h1>{project.name}</h1>

      <p>{project.description}</p>

      <p>
        Status: {project.status}
      </p>

      <p>
        Created by: {project.createdBy?.name || "Unknown"}
      </p>

      <p>
        Email: {project.createdBy?.email || "N/A"}
      </p>

      <p>
        Created: {
          project.createdAt
            ? new Date(project.createdAt).toLocaleDateString()
            : "N/A"
        }
      </p>
    </div>
  );
};

export default ProjectDetailsPage;
