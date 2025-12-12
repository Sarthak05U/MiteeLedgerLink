const express = require('express');
const router = express.Router();
const excelController = require('../controllers/excel_controller');

router.get('/download', excelController.downloadReport);

module.exports = router;