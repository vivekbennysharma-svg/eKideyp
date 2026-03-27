// ============================================================
// index.js — Express app entry point
// ============================================================

require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
const { verifyConnection } = require('./mailer');

const authRoutes = require('./routes/auth.routes');
const classRoutes = require('./routes/class.routes');
const postRoutes = require('./routes/post.routes');
const gradeRoutes = require('./routes/grade.routes');
const messageRoutes = require('./routes/message.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ─────────────────────────────────────────────
app.use(express.json());
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? false  // same origin in production
    : 'http://localhost:5173',
  credentials: true,
}));
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  },
}));

// ── API Routes ─────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/grades', gradeRoutes);
app.use('/api/messages', messageRoutes);

// ── Serve React build in production ───────────────────────
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, '../client/dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// ── Auth guard helper (used in routes) ────────────────────
app.locals.requireAuth = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ error: 'Not authenticated' });
  next();
};

// ── Start ──────────────────────────────────────────────────
app.listen(PORT, async () => {
  console.log(`🚀 eKideyp server running on port ${PORT}`);
  await verifyConnection();
});

module.exports = app;
