require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const movieRoutes = require('./api/movie');

const app = express();
connectDB();

app.use('/api', movieRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
