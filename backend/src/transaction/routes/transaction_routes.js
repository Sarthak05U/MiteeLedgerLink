const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transaction_controller');

// POST /transactions/client -> Add money received from client
router.post('/client', transactionController.addClientTransaction);

// GET /transactions/client/:clientId -> See history
router.get('/client/:clientId', transactionController.getClientHistory);

// POST /transactions/agency -> Add money paid to agency
router.post('/agency', transactionController.addAgencyTransaction);

module.exports = router;