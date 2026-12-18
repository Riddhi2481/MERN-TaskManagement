
import ProjectForm from "./ProjectForm";

const ProjectModal = ({
  isOpen,
  project,
  onSubmit,
  onClose,
  loading
}) => {

  if (!isOpen) {
    return null;
  }

  return (
    <div className="modal-overlay">
      <div className="modal">

        <h2>
          {project ? "Edit Project" : "Create Project"}
        </h2>

        <ProjectForm
          project={project}
          onSubmit={onSubmit}
          onCancel={onClose}
          loading={loading}
        />

      </div>
    </div>
  );
};

export default ProjectModal;
