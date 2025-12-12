const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// 1. MONEY IN: Client pays us
const createClientTransaction = async (data) => {
  return await prisma.client_transaction.create({
    data: {
      client: {
        connect: { id: parseInt(data.clientId) }
      },
      // NEW: Link to the specific Project
      project: {
        connect: { id: parseInt(data.projectId) }
      },
      amount: parseFloat(data.amount),
      date: new Date(data.date),
      mode_of_payment: parseInt(data.mode),
      notes: data.notes
    }
  });
};

// 2. MONEY OUT: We pay an Agency
const createAgencyTransaction = async (data) => {
  return await prisma.agency_transaction.create({
    data: {
      project_work_order: {
        connect: { id: parseInt(data.workOrderId) }
      },
      amount: parseFloat(data.amount),
      date: new Date(data.date),
      mode_of_payment: parseInt(data.mode),
      notes: data.notes
    }
  });
};

const getClientTransactions = async (clientId) => {
  return await prisma.client_transaction.findMany({
    where: { client_id: parseInt(clientId) },
    orderBy: { date: 'desc' },
    // Include project details so we can see it in the history list
    include: { project: true } 
  });
};

module.exports = {
  createClientTransaction,
  createAgencyTransaction,
  getClientTransactions
};