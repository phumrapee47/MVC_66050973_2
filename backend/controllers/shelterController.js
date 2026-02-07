const shelterModel = require('../models/shelterModel');

const shelterController = {
  getAllShelters: (req, res) => {
    shelterModel.getSheltelsWithOccupancy((err, shelters) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, data: shelters });
    });
  },

  getShelterById: (req, res) => {
    const { id } = req.params;
    shelterModel.getShelterById(id, (err, shelter) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!shelter) {
        return res.status(404).json({ error: 'Shelter not found' });
      }
      res.json({ success: true, data: shelter });
    });
  },

  getShelterOccupancy: (req, res) => {
    const { id } = req.params;
    shelterModel.getShelterById(id, (err, shelter) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!shelter) {
        return res.status(404).json({ error: 'Shelter not found' });
      }

      const occupancyInfo = {
        shelter_id: shelter.shelter_id,
        name: shelter.name,
        max_capacity: shelter.max_capacity,
        current_occupancy: shelter.current_occupancy || 0,
        available_capacity: shelter.max_capacity - (shelter.current_occupancy || 0),
        is_full: (shelter.current_occupancy || 0) >= shelter.max_capacity
      };

      res.json({ success: true, data: occupancyInfo });
    });
  },

  addShelter: (req, res) => {
    const { name, max_capacity, risk_level, location, contact_person, phone } = req.body;

    if (!name || !max_capacity || !risk_level || !location) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const shelterData = {
      name,
      max_capacity: parseInt(max_capacity),
      risk_level,
      location,
      contact_person: contact_person || '',
      phone: phone || ''
    };

    shelterModel.addShelter(shelterData, (err, shelterId) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({ success: true, message: 'Shelter added successfully', shelter_id: shelterId });
    });
  }
};

module.exports = shelterController;
