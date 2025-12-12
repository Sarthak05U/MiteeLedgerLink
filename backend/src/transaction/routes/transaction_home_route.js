const express = require('express');
const router = express.Router();

// Import individual route files
const transactionRoute = require('./transaction_routes');

// Assign the paths
router.use('/transactions', transactionRoute);

module.exports = router;