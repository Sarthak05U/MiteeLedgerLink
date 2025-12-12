const workOrderService = require('../services/work_order_services');

const createWorkOrder = async (req, res) => {
  try {
    const { projectId, agencyId, serviceTypeId, totalCost } = req.body;
    
    // Updated Validation
    if (!projectId || !agencyId || !serviceTypeId || !totalCost) {
      return res.status(400).json({ error: "Project, Agency, Service Type, and Cost are required" });
    }

    const newOrder = await workOrderService.createWorkOrder(req.body);
    res.status(201).json(newOrder);
  } catch (error) {
    console.error("Create Work Order Error:", error);
    res.status(500).json({ error: "Failed to assign agency" });
  }
};

const getProjectWorkOrders = async (req, res) => {
  try {
    const { projectId } = req.params;
    const orders = await workOrderService.getWorkOrdersByProject(projectId);
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch work orders" });
  }
};

module.exports = {
  createWorkOrder,
  getProjectWorkOrders
};