const { db } = require('../database');

const shelterModel = {
  getAllShelters: (callback) => {
    db.all('SELECT * FROM shelters', (err, rows) => {
      callback(err, rows);
    });
  },

  getShelterById: (id, callback) => {
    const query = `
      SELECT 
        s.*,
        COUNT(a.assignment_id) as current_occupancy
      FROM shelters s
      LEFT JOIN assignments a ON s.shelter_id = a.shelter_id AND a.status = 'active'
      WHERE s.shelter_id = ?
      GROUP BY s.shelter_id
    `;
    db.get(query, [id], (err, row) => {
      callback(err, row);
    });
  },

  getSheltelsWithOccupancy: (callback) => {
    const query = `
      SELECT 
        s.*,
        COUNT(a.assignment_id) as current_occupancy,
        (s.max_capacity - COUNT(a.assignment_id)) as available_capacity
      FROM shelters s
      LEFT JOIN assignments a ON s.shelter_id = a.shelter_id AND a.status = 'active'
      GROUP BY s.shelter_id
      ORDER BY s.shelter_id
    `;
    db.all(query, (err, rows) => {
      callback(err, rows);
    });
  },

  isShelteFull: (shelterId, callback) => {
    const query = `
      SELECT 
        COUNT(a.assignment_id) as current_occupancy,
        s.max_capacity
      FROM shelters s
      LEFT JOIN assignments a ON s.shelter_id = a.shelter_id AND a.status = 'active'
      WHERE s.shelter_id = ?
      GROUP BY s.shelter_id
    `;
    db.get(query, [shelterId], (err, row) => {
      if (err) {
        callback(err, null);
        return;
      }
      const isFull = row.current_occupancy >= row.max_capacity;
      callback(null, isFull);
    });
  },

  addShelter: (shelterData, callback) => {
    const { name, max_capacity, risk_level, location, contact_person, phone } = shelterData;
    db.run(
      'INSERT INTO shelters (name, max_capacity, risk_level, location, contact_person, phone) VALUES (?, ?, ?, ?, ?, ?)',
      [name, max_capacity, risk_level, location, contact_person, phone],
      function(err) {
        callback(err, this.lastID);
      }
    );
  }
};

module.exports = shelterModel;
