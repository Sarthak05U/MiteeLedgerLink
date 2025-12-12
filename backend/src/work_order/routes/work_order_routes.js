const express = require('express');
const router = express.Router();
const workOrderController = require('../controllers/work_order_controller');

router.post('/', workOrderController.createWorkOrder);
router.get('/project/:projectId', workOrderController.getProjectWorkOrders);

module.exports = router;