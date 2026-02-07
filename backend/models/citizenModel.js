const { db } = require('../database');

const citizenModel = {
  getAllCitizens: (callback) => {
    db.all('SELECT * FROM citizens ORDER BY citizen_id', (err, rows) => {
      callback(err, rows);
    });
  },

  getCitizensByType: (type, callback) => {
    db.all('SELECT * FROM citizens WHERE citizen_type = ? ORDER BY citizen_id', [type], (err, rows) => {
      callback(err, rows);
    });
  },

  getCitizenById: (id, callback) => {
    db.get('SELECT * FROM citizens WHERE citizen_id = ?', [id], (err, row) => {
      callback(err, row);
    });
  },

  registerCitizen: (citizenData, callback) => {
    const { name, age, health_status, citizen_type, family_size, phone, address } = citizenData;
    
    db.get(
      'SELECT * FROM citizens WHERE name = ? AND phone = ?',
      [name, phone],
      (err, row) => {
        if (err) {
          callback(err, null);
          return;
        }
        
        if (row) {
          callback(new Error('Citizen already registered'), null);
          return;
        }

        db.run(
          'INSERT INTO citizens (name, age, health_status, citizen_type, family_size, phone, address) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [name, age, health_status, citizen_type, family_size, phone, address],
          function(err) {
            callback(err, this.lastID);
          }
        );
      }
    );
  },

  getCitizensWithStatus: (callback) => {
    const query = `
      SELECT 
        c.*,
        a.assignment_id,
        a.shelter_id,
        s.name as shelter_name,
        a.entry_date,
        CASE 
          WHEN a.assignment_id IS NULL THEN 'unassigned'
          ELSE 'assigned'
        END as assignment_status
      FROM citizens c
      LEFT JOIN assignments a ON c.citizen_id = a.citizen_id
      LEFT JOIN shelters s ON a.shelter_id = s.shelter_id
      ORDER BY c.citizen_id
    `;
    db.all(query, (err, rows) => {
      callback(err, rows);
    });
  },

  isAlreadyAssigned: (citizenId, callback) => {
    db.get(
      'SELECT * FROM assignments WHERE citizen_id = ? AND status = ?',
      [citizenId, 'active'],
      (err, row) => {
        callback(err, row !== undefined);
      }
    );
  }
};

module.exports = citizenModel;
