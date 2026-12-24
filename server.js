const express = require('express');
const db = require('./database/db');

const app = express();

app.use(express.json());

app.get('/api-check', (req, res) => {
    res.send('API routing is working!');
});
const internshipRoutes = require('./routes/internshipRoutes');
app.use('/api/internships', internshipRoutes);

app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Internship Management API is running!'
    });
});

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
