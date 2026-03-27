// ============================================================
// auth.routes.js
// POST /api/auth/register     — send OTP to new user email
// POST /api/auth/verify-otp   — verify OTP, create account, set session
// POST /api/auth/login        — email + password login, set session
// POST /api/auth/logout       — destroy session
// GET  /api/auth/me           — return current session user
// ============================================================

const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../db');
const { sendOTPEmail } = require('../mailer');

function generateOTP() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// ── Register: validate + send OTP ─────────────────────────
router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role)
    return res.status(400).json({ error: 'All fields are required.' });
  if (!['teacher', 'student'].includes(role))
    return res.status(400).json({ error: 'Role must be teacher or student.' });
  if (password.length < 6)
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  if (db.users.find(u => u.email === email))
    return res.status(409).json({ error: 'An account with this email already exists.' });

  const otp = generateOTP();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

  db.pendingOTPs[email] = {
    otp,
    expiresAt,
    userData: { name, email, password, role },
  };

  try {
    await sendOTPEmail(email, otp, name);
    res.json({ message: 'Verification code sent to your email.' });
  } catch (err) {
    console.error('Mail error:', err.message);
    // In dev, expose OTP in response so you can still test
    res.json({
      message: 'Verification code sent (mail error in dev).',
      devOTP: process.env.NODE_ENV !== 'production' ? otp : undefined,
    });
  }
});

// ── Verify OTP: create account + start session ─────────────
router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp)
    return res.status(400).json({ error: 'Email and OTP are required.' });

  const pending = db.pendingOTPs[email];
  if (!pending)
    return res.status(400).json({ error: 'No pending verification for this email.' });
  if (Date.now() > pending.expiresAt)
    return res.status(400).json({ error: 'Verification code has expired. Please register again.' });
  if (pending.otp !== otp.trim())
    return res.status(400).json({ error: 'Incorrect verification code.' });

  // Create the user
  const { name, password, role } = pending.userData;
  const passwordHash = await bcrypt.hash(password, 10);
  const initials = name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();

  const newUser = {
    id: db.id(),
    name,
    email,
    passwordHash,
    role,
    avatar: initials,
    createdAt: db.now(),
  };

  db.users.push(newUser);
  delete db.pendingOTPs[email];

  // Start session
  req.session.user = { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, avatar: newUser.avatar };
  res.json({ user: req.session.user });
});

// ── Login: email + password only ──────────────────────────
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'Email and password are required.' });

  const user = db.users.find(u => u.email === email);
  if (!user)
    return res.status(401).json({ error: 'No account found with this email.' });

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid)
    return res.status(401).json({ error: 'Incorrect password.' });

  req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar };
  res.json({ user: req.session.user });
});

// ── Logout ─────────────────────────────────────────────────
router.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({ message: 'Logged out.' }));
});

// ── Me: return current user from session ──────────────────
router.get('/me', (req, res) => {
  if (!req.session.user) return res.status(401).json({ error: 'Not authenticated' });
  res.json({ user: req.session.user });
});

module.exports = router;
