const express = require('express');
const router = express.Router();
const shelterController = require('../controllers/shelterController');

router.get('/', shelterController.getAllShelters);
router.get('/:id', shelterController.getShelterById);
router.get('/:id/occupancy', shelterController.getShelterOccupancy);
router.post('/add', shelterController.addShelter);

module.exports = router;
