const ProjectCard=({project,onView,onEdit,onDelete})=>{
  return (
    <div className="project-card">
      <h3>{project.name}</h3>
      <p>{project.description}</p>
        <p>
        <strong>Status:</strong> {project.status}
      </p>
     <div>
        <button onClick={() => onView(project._id)}>
          View
        </button>

        <button onClick={() => onEdit(project)}>
          Edit
        </button>

        <button onClick={() => onDelete(project._id)}>
          Delete
        </button>
    </div>
    </div>
  );
};
export default ProjectCard;