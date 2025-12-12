const express = require('express');
const router = express.Router();

// Import individual route files
const agencyRoutes = require('./agency_routes');

// Assign the paths
router.use('/agencies', agencyRoutes);

module.exports = router;