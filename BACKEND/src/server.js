const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authenticateToken = require('./middleware/auth');


dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Simple test routeśśśś
app.get('/', (req, res) => {
  res.send('Backend server is running!');
});

app.get('/api/protected', authenticateToken, (req, res) => {
  res.json({ message: 'Protected data', user: req.user });
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

app.get('/api/test', (req, res) => {
  res.json({ message: 'API route is working!' });
});

const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

const roleRoutes = require('./routes/role');
app.use('/api', roleRoutes); // exposes all role/capability endpoints

const courseRoutes = require('./routes/course');
app.use('/api', courseRoutes);
