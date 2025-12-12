const clientService = require('../services/client_services');

const createClient = async (req, res) => {
  console.log(" Controller: Entered createClient"); // Checkpoint 1
  try {
    console.log(" Controller: Calling Service..."); // Checkpoint 2
    const newClient = await clientService.createClient(req.body);
    
    console.log(" Controller: Service Success!", newClient); // Checkpoint 3
    res.status(201).json(newClient);
  } catch (error) {
    console.error(" Controller Error:", error); // Checkpoint 4
    // Send a proper error response so the app stops buffering
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
};

const getClients = async (req, res) => {
  try {
    const clients = await clientService.getAllClients();
    res.json(clients);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch clients" });
  }
};

const getClientById = async (req, res) => {
  try {
    const { id } = req.params;
    const client = await clientService.getClientById(id);
    
    if (!client) {
      return res.status(404).json({ error: "Client not found" });
    }
    
    res.json(client);
  } catch (error) {
    res.status(500).json({ error: "Error fetching client" });
  }
};

const updateClient = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedClient = await clientService.updateClient(id, req.body);
    res.json(updatedClient);
  } catch (error) {
    // Check if error is because record doesn't exist
    if (error.code === 'P2025') {
        return res.status(404).json({ error: "Client not found" });
    }
    res.status(500).json({ error: "Failed to update client" });
  }
};

const deleteClient = async (req, res) => {
  try {
    const { id } = req.params;
    await clientService.deleteClient(id);
    res.json({ message: "Client deleted successfully" });
  } catch (error) {
    // P2003 is Prisma error for Foreign Key constraint failure
    // This happens if you try to delete a client who has active Projects
    if (error.code === 'P2003') {
      return res.status(400).json({ error: "Cannot delete client. They have active projects or transactions." });
    }
    res.status(500).json({ error: "Failed to delete client" });
  }
};

module.exports = {
  createClient,
  getClients,
  getClientById,
  updateClient,
  deleteClient
};