
import { useEffect, useState } from "react";

const ProjectForm = ({
  project,
  onSubmit,
  onCancel,
  loading,
}) => {

 const [formData, setFormData] = useState({
  name: "",
  description: "",
  status: "active",
});

useEffect(() => {
  if (project) {
    setFormData({
      name: project.name || "",
      description: project.description || "",
      status: project.status || "active",
    });
  } else {
    setFormData({
      name: "",
      description: "",
      status: "active",
    });
  }
}, [project]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>

      <div>
        <label htmlFor="name">Name:</label>

        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label htmlFor="description">Description:</label>

        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
        />
      </div>

      <div>
  <label htmlFor="status">Status:</label>

  <select
    id="status"
    name="status"
    value={formData.status}
    onChange={handleChange}
  >
    <option value="active">Active</option>
    <option value="completed">Completed</option>
    <option value="on-hold">On Hold</option>
  </select>
</div>

      <button type="submit" disabled={loading}>
        {loading
          ? "Saving..."
          : project
          ? "Update Project"
          : "Create Project"}
      </button>

      <button type="button" onClick={onCancel}>
        Cancel
      </button>

    </form>
  );
};

export default ProjectForm;
