const projectService = require('../services/project_services');

const createProject = async (req, res) => {
  try {
    if (!req.body.name || !req.body.clientId) {
        return res.status(400).json({ error: "Project Name and Client ID are required" });
    }
    const newProject = await projectService.createProject(req.body);
    res.status(201).json(newProject);
  } catch (error) {
    console.error("Create Project Error:", error);
    res.status(500).json({ error: "Failed to create project" });
  }
};

const getProjects = async (req, res) => {
  try {
    const projects = await projectService.getAllProjects();
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch projects" });
  }
};

const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await projectService.getProjectById(id);
    if (!project) return res.status(404).json({ error: "Project not found" });
    res.json(project);
  } catch (error) {
    res.status(500).json({ error: "Error fetching project details" });
  }
};

const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await projectService.updateProject(id, req.body);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Failed to update project" });
  }
};

// NEW: Status Handler
const changeStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // Expects { status: 2 } or { status: 0 }
    
    const updated = await projectService.updateProjectStatus(id, status);
    res.json(updated);
  } catch (error) {
    console.error("Update Status Error:", error);
    res.status(500).json({ error: "Failed to update project status" });
  }
};

const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    await projectService.deleteProject(id);
    res.json({ message: "Project deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete project" });
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  changeStatus, // Export
  deleteProject
};