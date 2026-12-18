const ProjectCard = ({ project, onDelete }) => {
  return (
    <div className="project-card">

      <div className="project-info">
        <div className="project-icon">
          💻
        </div>

        <div>
          <h2>{project.name}</h2>

          <p>{project.description}</p>

          <span className={`status ${project.status}`}>
            {project.status}
          </span>
        </div>
      </div>

      <div className="project-actions">
        <button className="view-btn">
          View
        </button>

        <button className="edit-btn">
          Edit
        </button>

        <button
          className="delete-btn"
          onClick={() => handleDelete(project._id, onDelete)}
        >
          Delete
        </button>
      </div>

    </div>
  );
};