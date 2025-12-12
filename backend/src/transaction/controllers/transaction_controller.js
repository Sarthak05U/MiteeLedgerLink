const transactionService = require('../services/transaction_services');

const addClientTransaction = async (req, res) => {
  console.log("👉 Controller: Entered addClientTransaction");
  try {
    // 1. Extract projectId from request body
    const { clientId, projectId, amount, date, mode, notes } = req.body;
    
    console.log("📦 Payload:", { clientId, projectId, amount, date, mode });

    if (!projectId) {
      return res.status(400).json({ error: "Project selection is mandatory." });
    }

    const servicePayload = {
      clientId,
      projectId, // 2. Pass it to the service
      amount,
      date,
      mode: parseInt(mode),
      notes
    };

    console.log("⏳ Calling Service...");
    const newTransaction = await transactionService.createClientTransaction(servicePayload);
    console.log("✅ Service Returned:", newTransaction);

    res.status(201).json(newTransaction);
  } catch (error) {
    console.error("❌ Transaction Error:", error);
    res.status(500).json({ error: "Failed to add transaction" });
  }
};

const getClientHistory = async (req, res) => {
    try {
        const { clientId } = req.params;
        const history = await transactionService.getClientTransactions(clientId);
        res.json(history);
    } catch (e) { 
        console.error(e);
        res.status(500).json({error: "Error fetching history"}); 
    }
};

const addAgencyTransaction = async (req, res) => {
    // ... (Keep existing agency logic) ...
    // Make sure to include proper error handling here too
    try {
      const newTransaction = await transactionService.createAgencyTransaction(req.body);
      res.status(201).json(newTransaction);
    } catch(e) {
      console.error(e);
      res.status(500).json({error: "Error adding agency transaction"});
    }
};

module.exports = {
  addClientTransaction,
  getClientHistory,
  addAgencyTransaction
};