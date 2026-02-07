const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');

router.get('/', assignmentController.getAllAssignments);
router.get('/report', assignmentController.getAssignmentReport);
router.get('/unassigned', assignmentController.getUnassignedCitizens);
router.get('/assigned', assignmentController.getAssignedCitizens);
router.post('/assign', assignmentController.assignCitizen);

module.exports = router;
