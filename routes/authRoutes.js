const express = require('express');
const crypto = require('crypto');
const db = require('../config/db');
const { sign, authRequired } = require('../middleware/auth');
const router = express.Router();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}
function verifyPassword(password, stored) {
  try {
    const [scheme, salt, hash] = stored.split(':');
    if (scheme !== 'scrypt') return false;
    const candidate = crypto.scryptSync(password, salt, 64);
    const original = Buffer.from(hash, 'hex');
    return candidate.length === original.length && crypto.timingSafeEqual(candidate, original);
  } catch { return false; }
}
function issueToken(user) {
  return sign({ id: user.user_id, name: user.name, email: user.email, role: user.role, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7 });
}

router.post('/register', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const phone = String(req.body.phone || '').trim();
    const password = String(req.body.password || '');
    if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8) {
      return res.status(400).json({ message: 'Enter a valid name and email. Password must be at least 8 characters.' });
    }
    const [existing] = await db.execute('SELECT user_id FROM users WHERE email = ?', [email]);
    if (existing.length) return res.status(409).json({ message: 'An account with this email already exists.' });
    const [result] = await db.execute(
      'INSERT INTO users (name, email, password_hash, phone, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashPassword(password), phone || null, 'customer']
    );
    const user = { user_id: result.insertId, name, email, role: 'customer' };
    res.status(201).json({ message: 'Account created successfully.', token: issueToken(user), user });
  } catch (error) {
    console.error('Registration error:', error.message);
    res.status(500).json({ message: 'Unable to create account.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const [rows] = await db.execute('SELECT user_id, name, email, password_hash, role FROM users WHERE email = ?', [email]);
    if (!rows.length || !verifyPassword(password, rows[0].password_hash)) {
      return res.status(401).json({ message: 'Incorrect email or password.' });
    }
    const { password_hash, ...user } = rows[0];
    res.json({ message: 'Welcome back.', token: issueToken(user), user });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ message: 'Unable to log in.' });
  }
});

router.get('/google-config', (req, res) => {
  const clientId = String(process.env.GOOGLE_CLIENT_ID || '').trim();
  res.json({ enabled: Boolean(clientId), clientId });
});

router.post('/google', async (req, res) => {
  try {
    const clientId = String(process.env.GOOGLE_CLIENT_ID || '').trim();
    const idToken = String(req.body.credential || '').trim();
    if (!clientId) return res.status(503).json({ message: 'Google Sign-In is not configured.' });
    if (!idToken) return res.status(400).json({ message: 'Missing Google credential.' });

    const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
    const payload = await verifyRes.json().catch(() => ({}));
    if (!verifyRes.ok || payload.aud !== clientId || payload.email_verified !== 'true' || !payload.email) {
      return res.status(401).json({ message: 'Invalid or expired Google credential.' });
    }

    const email = String(payload.email).trim().toLowerCase();
    const name = String(payload.name || email.split('@')[0]).trim().slice(0, 100);
    const [existing] = await db.execute('SELECT user_id, name, email, role FROM users WHERE email = ?', [email]);
    let user;
    if (existing.length) {
      user = existing[0];
    } else {
      const randomPass = crypto.randomBytes(24).toString('hex');
      const [result] = await db.execute(
        'INSERT INTO users (name, email, password_hash, phone, role) VALUES (?, ?, ?, ?, ?)',
        [name, email, hashPassword(randomPass), null, 'customer']
      );
      user = { user_id: result.insertId, name, email, role: 'customer' };
    }
    res.json({ message: 'Signed in with Google.', token: issueToken(user), user });
  } catch (error) {
    console.error('Google auth error:', error.message);
    res.status(500).json({ message: 'Unable to sign in with Google.' });
  }
});

router.get('/me', authRequired, async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT user_id, name, email, phone, role, created_at FROM users WHERE user_id = ?', [req.user.id]);
    if (!rows.length) return res.status(404).json({ message: 'Account not found.' });
    res.json(rows[0]);
  } catch (error) { res.status(500).json({ message: 'Unable to load account.' }); }
});

module.exports = router;
