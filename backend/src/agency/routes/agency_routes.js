const express = require('express');
const router = express.Router();
const agencyController = require('../controllers/agency_controller');

router.post('/', agencyController.createAgency);
router.get('/', agencyController.getAgencies);
router.get('/:id', agencyController.getAgencyById);
router.put('/:id', agencyController.updateAgency);
router.delete('/:id', agencyController.deleteAgency);
router.post('/service-types', agencyController.createServiceType);
router.get('/service-types/list', agencyController.getServiceTypes);


module.exports = router;