const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const createAgency = async (data) => {
  return await prisma.agency.create({
    data: {
      name: data.name,
      service_type_id: parseInt(data.serviceTypeId),
      status: 1, 
      agency_contact_person: {
        create: data.contacts.map(c => ({
          name: c.name,
          
          // FIX: Map frontend 'phone' to database 'contact' column
          // We check both c.contact and c.phone just to be safe
          contact: c.phone || c.contact, 
          
          email: c.email,
        }))
      }
    },
    include: { agency_contact_person: true }
  });
};

const getAllAgencies = async () => {
  return await prisma.agency.findMany({
    where: {
      status: 1 // ONLY fetch active agencies
    },
    orderBy: {
      id: 'desc'
    },
    include: {
      service_type: true, // Fetch the name like "Plumbing" instead of just ID
      agency_contact_person: true
    }
  });
};

const getAgencyById = async (id) => {
  return await prisma.agency.findFirst({
    where: { id: parseInt(id), status: 1 },
    include: {
      service_type: true,
      agency_contact_person: true,
      // DEEP NESTING: Get all work orders, their project details, and payments
      project_work_order: {
        include: {
          project: true, // To show "Villa A"
          agency_transaction: {
            orderBy: { date: 'desc' } // To show payment history
          }
        }
      }
    }
  });
};

const updateAgency = async (id, data) => {
  // Currently only updates the main agency info
  return await prisma.agency.update({
    where: { id: parseInt(id) },
    data: {
      name: data.name,
      service_type_id: parseInt(data.serviceTypeId)
    }
  });
};

const deleteAgency = async (id) => {
  // SOFT DELETE
  return await prisma.agency.update({
    where: { id: parseInt(id) },
    data: {
      status: 0
    }
  });
};
const createServiceType = async (data) => {
  return await prisma.service_type.create({
    data: {
      service_type: data.name
    }
  });
};

// Get all for the dropdown list
const getAllServiceTypes = async () => {
  return await prisma.service_type.findMany({
    orderBy: {
      service_type: 'asc' 
    }
  });
};


module.exports = {
  createAgency,
  getAllAgencies,
  getAgencyById,
  updateAgency,
  deleteAgency,
  createServiceType,
  getAllServiceTypes
};