const assignmentModel = require('../models/assignmentModel');

const assignmentController = {
  getAllAssignments: (req, res) => {
    assignmentModel.getAllAssignments((err, assignments) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, data: assignments });
    });
  },

  assignCitizen: (req, res) => {
    const { citizen_id, shelter_id } = req.body;

    if (!citizen_id || !shelter_id) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    assignmentModel.assignCitizen({ citizen_id, shelter_id }, (err, assignmentId) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      res.status(201).json({ success: true, message: 'Citizen assigned successfully', assignment_id: assignmentId });
    });
  },

  getUnassignedCitizens: (req, res) => {
    assignmentModel.getUnassignedCitizens((err, citizens) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, data: citizens });
    });
  },

  getAssignedCitizens: (req, res) => {
    assignmentModel.getAssignedCitizens((err, citizens) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, data: citizens });
    });
  },

  getAssignmentReport: (req, res) => {
    assignmentModel.getUnassignedCitizens((err, unassigned) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      assignmentModel.getAssignedCitizens((err, assigned) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        const report = {
          assigned: assigned,
          unassigned: unassigned,
          assigned_count: assigned.length,
          unassigned_count: unassigned.length,
          total_citizens: assigned.length + unassigned.length
        };

        res.json({ success: true, data: report });
      });
    });
  }
};

module.exports = assignmentController;
