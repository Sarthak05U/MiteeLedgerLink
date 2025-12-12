const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const createWorkOrder = async (data) => {
  // Links Project + Agency + Service Type + Cost
  return await prisma.project_work_order.create({
    data: {
      project: {
        connect: { id: parseInt(data.projectId) }
      },
      agency: {
        connect: { id: parseInt(data.agencyId) }
      },
      // NEW: Link to Service Type (e.g. Plumbing)
      service_type: {
        connect: { id: parseInt(data.serviceTypeId) }
      },
      // Removed work_description as requested
      total_cost_agreed: parseFloat(data.totalCost)
    }
  });
};

const getWorkOrdersByProject = async (projectId) => {
  return await prisma.project_work_order.findMany({
    where: { project_id: parseInt(projectId) },
    include: {
      agency: true,
      service_type: true, // Include this to show "Plumbing" in the list later
      agency_transaction: true 
    }
  });
};

module.exports = {
  createWorkOrder,
  getWorkOrdersByProject
};