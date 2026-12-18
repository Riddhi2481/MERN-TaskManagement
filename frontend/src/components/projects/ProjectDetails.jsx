const ProjectDetails = ({ project }) => {
    if (!project) {
        return <p>Loading project details...</p>;
    }
    return (
        <div className="project-details">
            <h2>{project.name}</h2>
            <p>{project.description}</p>
            <p>
                <strong>Status:</strong> {project.status}
            </p>
            {project.createdBy && (
        <p>
          <strong>Created By:</strong>{" "}
          {project.createdBy.name || project.createdBy.email}
        </p>
      )}

      {project.createdAt && (
        <p>
          <strong>Created At:</strong>{" "}
          {new Date(project.createdAt).toLocaleString()}
        </p>
      )}
    </div>
  );
};

export default ProjectDetails;