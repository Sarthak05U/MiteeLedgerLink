const express = require('express');
const router = express.Router();

// Import individual route files
const projectRoutes = require('./project_routes');

router.use('/projects', projectRoutes);

module.exports = router;