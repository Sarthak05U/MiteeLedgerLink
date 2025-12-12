const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const createProject = async (data) => {
  return await prisma.project.create({
    data: {
      name: data.name,
      client_id: parseInt(data.clientId),
      status: 1, // Default to Ongoing
      start_date: data.startDate ? new Date(data.startDate) : new Date(),
      total_cost_agreed: data.totalCost ? parseFloat(data.totalCost) : 0
    }
  });
};

const getAllProjects = async () => {
  // Fetch both Ongoing (1) and Completed (2)
  return await prisma.project.findMany({
    where: { 
      status: { in: [1, 2] } // Exclude 0 (Cancelled/Deleted)
    },
    orderBy: { id: 'desc' },
    include: { client: true }
  });
};

const getProjectById = async (id) => {
  return await prisma.project.findFirst({
    // Allow fetching 1 or 2
    where: { id: parseInt(id), status: { in: [1, 2] } },
    include: {
      client: true,
      project_work_order: true
    }
  });
};

const updateProject = async (id, data) => {
  return await prisma.project.update({
    where: { id: parseInt(id) },
    data: {
      name: data.name,
      client_id: parseInt(data.clientId),
      start_date: data.startDate ? new Date(data.startDate) : undefined,
      total_cost_agreed: data.totalCost ? parseFloat(data.totalCost) : undefined
    }
  });
};

// NEW: Specific function to change status
const updateProjectStatus = async (id, status) => {
  return await prisma.project.update({
    where: { id: parseInt(id) },
    data: { status: parseInt(status) }
  });
};

const deleteProject = async (id) => {
  // Sets to 0 (Cancelled)
  return await prisma.project.update({
    where: { id: parseInt(id) },
    data: { status: 0 }
  });
};

module.exports = {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  updateProjectStatus, // Export new function
  deleteProject
};