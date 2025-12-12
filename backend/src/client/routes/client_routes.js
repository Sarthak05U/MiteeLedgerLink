const express = require('express');
const router = express.Router();
const clientController = require('../controllers/client_controller');

// Create
router.post('/', clientController.createClient);

// Read (All)
router.get('/', clientController.getClients);

// Read (One by ID)
router.get('/:id', clientController.getClientById);

// Update
router.put('/:id', clientController.updateClient);

// Delete
router.delete('/:id', clientController.deleteClient);

module.exports = router;