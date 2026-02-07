const citizenModel = require('../models/citizenModel');

const citizenController = {
  getAllCitizens: (req, res) => {
    citizenModel.getAllCitizens((err, citizens) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, data: citizens });
    });
  },

  getCitizensByType: (req, res) => {
    const { type } = req.params;
    citizenModel.getCitizensByType(type, (err, citizens) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, data: citizens });
    });
  },

  getCitizenById: (req, res) => {
    const { id } = req.params;
    citizenModel.getCitizenById(id, (err, citizen) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!citizen) {
        return res.status(404).json({ error: 'Citizen not found' });
      }
      res.json({ success: true, data: citizen });
    });
  },

  registerCitizen: (req, res) => {
    const { name, age, health_status, citizen_type, family_size, phone, address } = req.body;

    if (!name || !age || !health_status || !citizen_type) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const citizenData = {
      name,
      age: parseInt(age),
      health_status,
      citizen_type,
      family_size: family_size ? parseInt(family_size) : 1,
      phone: phone || '',
      address: address || ''
    };

    citizenModel.registerCitizen(citizenData, (err, citizenId) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      res.status(201).json({ success: true, message: 'Citizen registered successfully', citizen_id: citizenId });
    });
  },

  getCitizensWithStatus: (req, res) => {
    citizenModel.getCitizensWithStatus((err, citizens) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, data: citizens });
    });
  }
};

module.exports = citizenController;
