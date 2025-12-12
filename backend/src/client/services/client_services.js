const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const createClient = async (data) => {
  return await prisma.client.create({
    data: {
      name: data.name,
      email: data.email,
      contact: data.contact,
      contact_person: data.contact_person,
    }
  });
};

const getAllClients = async () => {
  return await prisma.client.findMany({
    where: {
      status: 1  
    },
    orderBy: {
      id: 'desc'
    }
  });
};

const getClientById = async (id) => {
  return await prisma.client.findFirst({
    where: { 
      id: parseInt(id),
      status: 1 
    },
    include: {
      // DEEP NESTING: Get projects and their specific transactions
      project: {
        where: { status: 1 }, // Only active projects
        include: {
          client_transaction: {
            orderBy: { date: 'desc' },
            
          },
          project_work_order: true
        }
      },
      // Also keep global transactions if needed
      client_transaction: {
        orderBy: { date: 'desc' }
      }
    }
  });
};

const updateClient = async (id, data) => {
  return await prisma.client.update({
    where: { id: parseInt(id) },
    data: {
      name: data.name,
      contact_person: data.contact_person,
      email: data.email,
      phone: data.phone
    }
  });
};

const deleteClient = async (id) => {
  return await prisma.client.update({
    where: { id: parseInt(id) },
    data: { status: 0 } // Soft delete by setting status to 0
  });
};

module.exports = {
  createClient,
  getAllClients,
  getClientById,
  updateClient,
  deleteClient
};