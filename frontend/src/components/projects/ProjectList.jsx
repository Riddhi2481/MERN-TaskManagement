import ProjectCard from "./ProjectCard";    

const ProjectList = ({ projects, user, onView, onEdit, onDelete }) => {
    if(!projects || projects.length === 0) {
        return <p>No projects available.</p>;
    }

    return(
        <div className="project-list">
            {projects.map((project) => (
                <ProjectCard
                    key={project._id}
                    project={project}
                    user={user}
                    onView={onView}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}
        </div>
    );
};
export default ProjectList;