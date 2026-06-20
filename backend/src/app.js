require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/error.middleware');

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const eventRoutes = require('./routes/event.routes');
const resourceRoutes = require('./routes/resource.routes');
const assignmentRoutes = require('./routes/assignment.routes');
const feedbackRoutes = require('./routes/feedback.routes');

const app = express();

// Connect Database
connectDB();

// Global Middlewares
app.use(morgan('dev'));
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve local static file uploads
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Campus Connect Server is online' });
});

// API Routes mounting
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/events', eventRoutes);
app.use('/api/v1/resources', resourceRoutes);
app.use('/api/v1/assignments', assignmentRoutes);
app.use('/api/v1/feedbacks', feedbackRoutes);

// Catch-all route handler for 404s
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: `Route '${req.originalUrl}' not found` });
});

// Global Centralized Error Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

module.exports = app;
