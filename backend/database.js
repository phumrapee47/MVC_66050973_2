const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'shelter_allocation.db');
const db = new sqlite3.Database(dbPath);

// Initialize database
function initDatabase() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS shelters (
        shelter_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        max_capacity INTEGER NOT NULL,
        risk_level TEXT NOT NULL CHECK(risk_level IN ('low', 'medium', 'high')),
        location TEXT NOT NULL,
        contact_person TEXT,
        phone TEXT
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS citizens (
        citizen_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        age INTEGER NOT NULL,
        health_status TEXT NOT NULL CHECK(health_status IN ('healthy', 'risk')),
        citizen_type TEXT NOT NULL CHECK(citizen_type IN ('general', 'risk_group', 'VIP')),
        registration_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        family_size INTEGER DEFAULT 1,
        phone TEXT,
        address TEXT
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS assignments (
        assignment_id INTEGER PRIMARY KEY AUTOINCREMENT,
        citizen_id INTEGER NOT NULL,
        shelter_id INTEGER NOT NULL,
        entry_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'active',
        FOREIGN KEY (citizen_id) REFERENCES citizens(citizen_id),
        FOREIGN KEY (shelter_id) REFERENCES shelters(shelter_id),
        UNIQUE(citizen_id)
      )
    `);

    console.log('Database tables created successfully');
    seedDatabase();
  });
}

function seedDatabase() {
  db.get('SELECT COUNT(*) as count FROM shelters', (err, row) => {
    if (row.count === 0) {
      const shelters = [
        ['Shelter A - School', 50, 'low', 'Central District', 'Mr. John', '081-234-5678'],
        ['Shelter B - Community Hall', 40, 'medium', 'North District', 'Ms. Sarah', '081-234-5679'],
        ['Shelter C - Sports Arena', 80, 'low', 'East District', 'Mr. David', '081-234-5680'],
        ['Shelter D - Convention Center', 100, 'high', 'West District', 'Ms. Emma', '081-234-5681'],
        ['Shelter E - Hospital Building', 30, 'low', 'Medical Zone', 'Dr. Robert', '081-234-5682'],
        ['Shelter F - University', 60, 'medium', 'Education Zone', 'Prof. James', '081-234-5683']
      ];

      shelters.forEach(shelter => {
        db.run(
          'INSERT INTO shelters (name, max_capacity, risk_level, location, contact_person, phone) VALUES (?, ?, ?, ?, ?, ?)',
          shelter
        );
      });

      const citizens = [
        ['Emma Wilson', 8, 'healthy', 'general', 4],
        ['Liam Brown', 10, 'healthy', 'general', 3],
        ['Sophia Garcia', 7, 'risk', 'risk_group', 2],
        ['Noah Martinez', 9, 'healthy', 'general', 1],
        ['Ava Lopez', 6, 'healthy', 'general', 5],
        
        ['George Johnson', 72, 'risk', 'risk_group', 1],
        ['Helen Davis', 68, 'healthy', 'general', 1],
        ['Robert Anderson', 75, 'risk', 'risk_group', 1],
        ['Margaret Taylor', 70, 'healthy', 'VIP', 2],
        ['James Thomas', 76, 'risk', 'risk_group', 1],
        
        ['Michael Smith', 45, 'risk', 'risk_group', 3],
        ['Patricia Williams', 52, 'risk', 'risk_group', 2],
        ['Charles White', 58, 'risk', 'risk_group', 2],
        ['Jennifer Harris', 40, 'risk', 'risk_group', 1],
        ['Christopher Lee', 35, 'risk', 'risk_group', 4],
        
        ['William Jones', 55, 'healthy', 'VIP', 3],
        ['Elizabeth Moore', 48, 'healthy', 'VIP', 2],
        ['Richard Clark', 60, 'healthy', 'VIP', 1],
        
        ['Dorothy Rodriguez', 42, 'healthy', 'general', 4],
        ['Joseph Lewis', 38, 'healthy', 'general', 2],
        ['Nancy Walker', 51, 'healthy', 'general', 3],
        ['Thomas Hall', 29, 'healthy', 'general', 1],
        ['Karen Young', 44, 'healthy', 'general', 2],
        ['Matthew King', 33, 'healthy', 'general', 5],
        ['Sandra Wright', 39, 'healthy', 'general', 1],
        ['Daniel Scott', 31, 'healthy', 'general', 3],
        ['Lisa Green', 46, 'healthy', 'general', 2],
        ['Mark Adams', 36, 'healthy', 'general', 4],
        ['Betty Nelson', 50, 'healthy', 'general', 1],
        ['Donald Baker', 43, 'healthy', 'general', 2],
        ['Sandra Carter', 37, 'healthy', 'general', 3],
        ['Steven Mitchell', 41, 'healthy', 'general', 1],
        ['Mary Perez', 49, 'healthy', 'general', 2]
      ];

      let citizenIds = [];
      citizens.forEach(citizen => {
        db.run(
          'INSERT INTO citizens (name, age, health_status, citizen_type, family_size) VALUES (?, ?, ?, ?, ?)',
          citizen,
          function() {
            citizenIds.push(this.lastID);
          }
        );
      });

      setTimeout(() => {
        assignCitizens(citizenIds);
      }, 500);
    }
  });
}

function assignCitizens(citizenIds) {
  db.all('SELECT * FROM citizens', (err, citizens) => {
    if (err) {
      console.error(err);
      return;
    }

    db.all('SELECT * FROM shelters ORDER BY shelter_id', (err, shelters) => {
      if (err) {
        console.error(err);
        return;
      }

      // Sort citizens by priority (children, elderly, health-risk, VIP, general)
      citizens.sort((a, b) => {
        const getPriority = (citizen) => {
          if (citizen.age < 13) return 0; // Children - highest priority
          if (citizen.age >= 65) return 1; // Elderly - second priority
          if (citizen.health_status === 'risk') return 2; // Health-risk
          if (citizen.citizen_type === 'VIP') return 3;
          return 4; // General
        };
        return getPriority(a) - getPriority(b);
      });

      // Track shelter capacities
      const shelterCapacities = {};
      shelters.forEach(shelter => {
        shelterCapacities[shelter.shelter_id] = shelter.max_capacity;
      });

      // Assign citizens
      citizens.forEach(citizen => {
        let assigned = false;

        // Find appropriate shelter based on rules
        for (let shelter of shelters) {
          if (shelterCapacities[shelter.shelter_id] > 0) {
            // Rule: Health-risk citizens must go to low-risk shelters
            if (citizen.health_status === 'risk' && shelter.risk_level !== 'low') {
              continue;
            }

            // Assign citizen
            db.run(
              'INSERT INTO assignments (citizen_id, shelter_id) VALUES (?, ?)',
              [citizen.citizen_id, shelter.shelter_id],
              (err) => {
                if (!err) {
                  shelterCapacities[shelter.shelter_id]--;
                  assigned = true;
                }
              }
            );
            break;
          }
        }

        if (!assigned) {
          console.log(`Citizen ${citizen.name} could not be assigned to any shelter`);
        }
      });

      console.log('Sample data seeded successfully');
    });
  });
}

module.exports = {
  db,
  initDatabase
};
