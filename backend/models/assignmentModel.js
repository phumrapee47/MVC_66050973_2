const { db } = require('../database');

const assignmentModel = {

  getAllAssignments: (callback) => {
    const query = `
      SELECT 
        a.*,
        c.name as citizen_name,
        c.age,
        c.citizen_type,
        c.health_status,
        s.name as shelter_name,
        s.risk_level
      FROM assignments a
      JOIN citizens c ON a.citizen_id = c.citizen_id
      JOIN shelters s ON a.shelter_id = s.shelter_id
      ORDER BY a.entry_date DESC
    `;
    db.all(query, (err, rows) => {
      callback(err, rows);
    });
  },


  assignCitizen: (assignmentData, callback) => {
    const { citizen_id, shelter_id } = assignmentData;


    db.get('SELECT * FROM citizens WHERE citizen_id = ?', [citizen_id], (err, citizen) => {
      if (err || !citizen) {
        callback(new Error('Citizen not found'), null);
        return;
      }

      db.get(
        'SELECT * FROM assignments WHERE citizen_id = ? AND status = ?',
        [citizen_id, 'active'],
        (err, assignment) => {
          if (err) {
            callback(err, null);
            return;
          }

          if (assignment) {
            callback(new Error('Citizen is already assigned'), null);
            return;
          }

          db.get('SELECT * FROM shelters WHERE shelter_id = ?', [shelter_id], (err, shelter) => {
            if (err || !shelter) {
              callback(new Error('Shelter not found'), null);
              return;
            }

            db.get(
              'SELECT COUNT(*) as count FROM assignments WHERE shelter_id = ? AND status = ?',
              [shelter_id, 'active'],
              (err, result) => {
                if (err) {
                  callback(err, null);
                  return;
                }

                if (result.count >= shelter.max_capacity) {
                  callback(new Error('Shelter is at full capacity'), null);
                  return;
                }

                if (citizen.health_status === 'risk' && shelter.risk_level !== 'low') {
                  callback(new Error('Health-risk citizens must be assigned to low-risk shelters'), null);
                  return;
                }

                db.run(
                  'INSERT INTO assignments (citizen_id, shelter_id) VALUES (?, ?)',
                  [citizen_id, shelter_id],
                  function(err) {
                    callback(err, this.lastID);
                  }
                );
              }
            );
          });
        }
      );
    });
  },

  getUnassignedCitizens: (callback) => {
    const query = `
      SELECT 
        c.*
      FROM citizens c
      WHERE c.citizen_id NOT IN (
        SELECT citizen_id FROM assignments WHERE status = 'active'
      )
      ORDER BY 
        CASE 
          WHEN c.age < 13 THEN 0
          WHEN c.age >= 65 THEN 1
          WHEN c.health_status = 'risk' THEN 2
          WHEN c.citizen_type = 'VIP' THEN 3
          ELSE 4
        END,
        c.citizen_id
    `;
    db.all(query, (err, rows) => {
      callback(err, rows);
    });
  },

  getAssignedCitizens: (callback) => {
    const query = `
      SELECT 
        c.*,
        a.assignment_id,
        a.shelter_id,
        s.name as shelter_name
      FROM citizens c
      JOIN assignments a ON c.citizen_id = a.citizen_id
      WHERE a.status = 'active'
      ORDER BY a.entry_date DESC
    `;
    db.all(query, (err, rows) => {
      callback(err, rows);
    });
  },

  getAssignmentReport: (callback) => {
    const query = `
      SELECT 
        'assigned' as status,
        COUNT(*) as count,
        GROUP_CONCAT(c.name, ', ') as names
      FROM citizens c
      JOIN assignments a ON c.citizen_id = a.citizen_id
      WHERE a.status = 'active'
      
      UNION ALL
      
      SELECT 
        'unassigned' as status,
        COUNT(*) as count,
        GROUP_CONCAT(c.name, ', ') as names
      FROM citizens c
      WHERE c.citizen_id NOT IN (
        SELECT citizen_id FROM assignments WHERE status = 'active'
      )
    `;
    db.all(query, (err, rows) => {
      callback(err, rows);
    });
  }
};

module.exports = assignmentModel;
