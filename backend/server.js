const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { initDatabase } = require('./database');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

initDatabase();

const citizenRoutes = require('./routes/citizenRoutes');
const shelterRoutes = require('./routes/shelterRoutes');
const assignmentRoutes = require('./routes/assignmentRoutes');

app.use('/api/citizens', citizenRoutes);
app.use('/api/shelters', shelterRoutes);
app.use('/api/assignments', assignmentRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
