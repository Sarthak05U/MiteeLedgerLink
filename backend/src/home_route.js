const express = require('express');
const router = express.Router();

const agencyRoutes = require('./agency/routes/agency_routes');
const projectRoutes = require('./projects/routes/project_routes');
const workOrderRoutes = require('./work_order/routes/work_order_routes');
const clientRoutes = require('./client/routes/client_routes');
const reportRoutes = require('./report/routes/excel_routes');
const transactionRoute = require('./transaction/routes/transaction_routes');

// Assign the paths

router.use('/clients', clientRoutes);
router.use('/agencies', agencyRoutes);
router.use('/projects', projectRoutes);
router.use('/work-orders', workOrderRoutes);
router.use('/reports', reportRoutes);
router.use('/transactions', transactionRoute);
module.exports = router;