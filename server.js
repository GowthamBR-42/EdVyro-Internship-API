require('dotenv').config();

const express = require('express');
const { initializeDatabase } = require('./database/db');

const app = express();

app.use(express.json());

const internshipRoutes = require('./routes/internshipRoutes');
app.use('/api/internships', internshipRoutes);

app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Internship Management API is running!'
    });
});

const PORT = process.env.PORT || 3000;

initializeDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
}).catch((error) => {
    console.error('Database initialization failed:', error);
});