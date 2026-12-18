
import api from "./api";

// GET ALL PROJECTS
const getProjects = async () => {
  const response = await api.get("/projects");
  return response.data.projects;
};

// GET PROJECT BY ID
const getProjectById = async (id) => {
  const response = await api.get(`/projects/${id}`);
  return response.data.project;
};

// CREATE PROJECT
const createProject = async (projectData) => {
  const response = await api.post("/projects", projectData);
  return response.data.project;
};

// UPDATE PROJECT
const updateProject = async (id, projectData) => {
  const response = await api.put(`/projects/${id}`, projectData);
  return response.data.project;
};

// DELETE PROJECT
const deleteProject = async (id) => {
  const response = await api.delete(`/projects/${id}`);
  return response.data;
};

const projectService = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
};

export default projectService;
