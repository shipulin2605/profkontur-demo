const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const {
  normalizeStudentPayload,
} = require('../services/studentService');

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
}

// POST /api/auth/register
async function register(req, res) {
  const { email, password, role, ...profile } = req.body;

  if (!email || !password || !role) {
    return res.status(400).json({ error: 'email, password and role are required' });
  }
  if (!['student', 'employer'].includes(role)) {
    return res.status(400).json({ error: 'role must be student or employer' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const exists = await client.query('SELECT id FROM users WHERE email=$1', [email]);
    if (exists.rows.length) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'Email already registered' });
    }

    const hash = await bcrypt.hash(password, 10);
    const userRes = await client.query(
      `INSERT INTO users (email, password_hash, role, account_status)
       VALUES ($1, $2, $3, 'active')
       RETURNING id, email, role, account_status`,
      [email, hash, role]
    );
    const user = userRes.rows[0];

    if (role === 'student') {
      const normalized = normalizeStudentPayload(profile);
      if (!normalized.first_name || !normalized.last_name) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'first_name and last_name are required for students' });
      }

      const education = [
        normalized.institution,
        normalized.specialty,
        normalized.course ? `${normalized.course} курс` : null,
      ].filter(Boolean).join(', ') || null;

      await client.query(
        `INSERT INTO students (
           user_id, first_name, last_name, middle_name, age, city, education, bio, photo_url,
           is_visible, institution, specialty, course, gpa, achievements, certificates,
           practices, additional_info, readiness_status, preferred_roles, desired_employment_types,
           graduation_year
         )
         VALUES (
           $1, $2, $3, $4, $5, $6, $7, $8, $9,
           TRUE, $10, $11, $12, $13, $14, $15,
           $16, $17, $18, $19, $20, $21
         )`,
        [
          user.id,
          normalized.first_name,
          normalized.last_name,
          normalized.middle_name,
          normalized.age,
          normalized.city,
          education,
          normalized.bio,
          normalized.photo_url,
          normalized.institution,
          normalized.specialty,
          normalized.course,
          normalized.gpa,
          normalized.achievements || [],
          normalized.certificates || [],
          normalized.practices || [],
          normalized.additional_info,
          normalized.readiness_status || 'open',
          normalized.preferred_roles || [],
          normalized.desired_employment_types || [],
          normalized.graduation_year,
        ]
      );
    } else if (role === 'employer') {
      const { company_name, industry, city, description, website } = profile;
      if (!company_name) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'company_name is required for employers' });
      }
      await client.query(
        `INSERT INTO employers (user_id, company_name, industry, city, description, website)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [user.id, company_name, industry || null, city || null, description || null, website || null]
      );
    }

    await client.query('COMMIT');
    const token = signToken(user);
    return res.status(201).json({ token, user });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    return res.status(500).json({ error: 'Registration failed' });
  } finally {
    client.release();
  }
}

// POST /api/auth/login
async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }

  const userRes = await pool.query(
    'SELECT id, email, password_hash, role, account_status FROM users WHERE email=$1',
    [email]
  );
  const user = userRes.rows[0];
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  if (user.account_status !== 'active') {
    return res.status(403).json({ error: 'Account is not active. Please contact the administrator.' });
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  const token = signToken(user);
  return res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      account_status: user.account_status,
    },
  });
}

// GET /api/auth/me
async function me(req, res) {
  const userRes = await pool.query(
    'SELECT id, email, role, account_status, created_at FROM users WHERE id=$1',
    [req.user.id]
  );
  if (!userRes.rows[0]) return res.status(404).json({ error: 'User not found' });
  return res.json(userRes.rows[0]);
}

module.exports = { register, login, me };
