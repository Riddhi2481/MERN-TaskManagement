const ProjectCard=({project,user,onView,onEdit,onDelete})=>{
  const createdById = project.createdBy?._id || project.createdBy;
  const canManage =
    user?.role === "admin" ||
    createdById?.toString() === user?.id?.toString();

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

        {canManage && (
          <button onClick={() => onEdit(project)}>
            Edit
          </button>
        )}

        {canManage && (
          <button onClick={() => onDelete(project._id)}>
            Delete
          </button>
        )}
    </div>
    </div>
  );
};
export default ProjectCard;