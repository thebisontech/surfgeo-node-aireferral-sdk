const express = require('express');
const { surfgeo } = require('@surfgeo/node');

const app = express();

// Install surfgeo middleware
app.use(
  surfgeo({
    scriptKey: process.env.surfgeo_SCRIPT_KEY,
    debug: process.env.NODE_ENV === 'development',
  })
);

// Example routes
app.get('/', (req, res) => {
  res.send('Hello World');
});

app.get('/api/users', (req, res) => {
  res.json({ users: [] });
});

app.post('/api/users', (req, res) => {
  res.status(201).json({ message: 'User created' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

