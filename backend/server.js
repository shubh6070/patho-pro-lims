require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const mongoose = require('mongoose');

const app = express();

// Security Guards
app.use(helmet());
app.use(cors());
app.use(mongoSanitize());

// Rate Limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.',
    data: null,
    errors: 'Rate limit exceeded',
    timestamp: new Date().toISOString()
  }
});
app.use('/api/', limiter);

// JSON parser
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/patients', require('./routes/patientRoutes'));
app.use('/api/plans', require('./routes/planRoutes'));
app.use('/api/tenant', require('./routes/tenantRoutes'));
app.use('/api/superadmin', require('./routes/superAdminRoutes'));
app.use('/api/departments', require('./routes/departmentRoutes'));
app.use('/api/sample-types', require('./routes/sampleTypeRoutes'));
app.use('/api', require('./routes/notificationRoutes'));

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'PathoPro LIMS SaaS API Server is running...',
    data: {
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    },
    errors: null,
    timestamp: new Date().toISOString()
  });
});

// Centralized error handling middleware
app.use((err, req, res, next) => {
  console.error('[CENTRALIZED API ERROR LOG]:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Server Error: ' + err.message,
    data: null,
    errors: err.message,
    timestamp: new Date().toISOString()
  });
});
const PORT = process.env.PORT || 5000;

// Start listening immediately to avoid blocking startup (Instant boot)
app.listen(PORT, () => {
  console.log(`--- Server successfully running on port ${PORT} ---`);
  
  // Initialize MongoDB and health checks asynchronously after server starts listening
  const startTime = Date.now();
  console.log('--- RUNNING POST-STARTUP ASYNCHRONOUS INITIALIZATION ---');

  // Check Required Env Variables
  const requiredEnvs = ['MONGODB_URI', 'JWT_SECRET'];
  const missingEnvs = requiredEnvs.filter(env => !process.env[env]);
  if (missingEnvs.length > 0) {
    console.error(`CRITICAL CONFIG ERROR: Missing required environment variable(s): ${missingEnvs.join(', ')}`);
    process.exit(1);
  }
  console.log('[PASS] Required environment variables checked.');

  // Check/Create Uploads Folder
  const uploadsPath = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadsPath)) {
    fs.mkdirSync(uploadsPath, { recursive: true });
    console.log('[INFO] Uploads directory created successfully.');
  } else {
    console.log('[PASS] Uploads directory verified.');
  }

  // Connect to MongoDB asynchronously
  mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
      console.log('[PASS] MongoDB Connection Health Check Succeeded.');
      
      // Load SMTP settings from database during startup
      try {
        const Setting = require('./models/Setting');
        const smtpDoc = await Setting.findOne({ labId: 'PLATFORM', type: 'SMTP' });
        if (smtpDoc && smtpDoc.settings) {
          console.log('[PASS] Platform SMTP configuration loaded from database during startup.');
        } else {
          console.log('[WARN] Platform SMTP is not configured. Please configure it in Super Admin Settings.');
        }
      } catch (err) {
        console.error('[ERROR] Failed to query SMTP settings from database during startup:', err.message);
      }
      const duration = Date.now() - startTime;
      console.log(`[PERF] Post-startup asynchronous initialization completed in ${duration}ms.`);
    })
    .catch(err => {
      console.error('CRITICAL DATABASE ERROR: Failed to connect to MongoDB after startup.', err.message);
      process.exit(1);
    });
});
