const express = require('express');
const router = express.Router();
const citizenController = require('../controllers/citizenController');

router.get('/', citizenController.getAllCitizens);
router.get('/status', citizenController.getCitizensWithStatus);
router.get('/type/:type', citizenController.getCitizensByType);
router.get('/:id', citizenController.getCitizenById);
router.post('/register', citizenController.registerCitizen);

module.exports = router;
