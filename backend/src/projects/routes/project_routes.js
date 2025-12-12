const express = require('express');
const router = express.Router();
const projectController = require('../controller/project_controller');

router.post('/', projectController.createProject);
router.get('/', projectController.getProjects);
router.get('/:id', projectController.getProjectById);
router.put('/:id', projectController.updateProject);

// NEW: Route for Status Change (PATCH is standard for partial updates)
router.patch('/:id/status', projectController.changeStatus);

router.delete('/:id', projectController.deleteProject);

module.exports = router;