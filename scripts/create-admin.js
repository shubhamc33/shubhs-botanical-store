const readline = require('readline');
const crypto = require('crypto');
require('dotenv').config();
const db = require('../config/db');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise(resolve => rl.question(q, resolve));
(async () => {
  try {
    const name = (await ask('Admin full name: ')).trim();
    const email = (await ask('Admin email: ')).trim().toLowerCase();
    const phone = (await ask('Phone (optional): ')).trim();
    const password = await ask('Admin password (minimum 8 characters): ');
    if (!name || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8) throw new Error('Please provide a name, valid email and password of at least 8 characters.');
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    await db.execute('INSERT INTO users (name,email,password_hash,phone,role) VALUES (?,?,?,?,?)', [name,email,`scrypt:${salt}:${hash}`,phone || null,'admin']);
    console.log('Admin account created. You can now sign in through login.html.');
  } catch (error) { console.error('Admin setup failed:', error.message); process.exitCode = 1; }
  finally { rl.close(); await db.end(); }
})();
