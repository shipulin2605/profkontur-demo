const pool = require('../db');
const {
  listStudents,
  getStudentByUserId,
  createStudent,
  updateStudentById,
  deleteStudent,
} = require('../services/studentService');
const { seedDemoData } = require('../db/demoData');

function parseLimit(queryLimit, fallback = 50) {
  return Math.min(Number(queryLimit) || fallback, 100);
}

function parsePage(queryPage) {
  return Math.max(Number(queryPage) || 1, 1);
}

// GET /api/admin/overview
async function getOverview(req, res) {
  const [userStats, offerStats] = await Promise.all([
    pool.query(
      `SELECT
         COUNT(*) AS total_users,
         COUNT(*) FILTER (WHERE role = 'student') AS students,
         COUNT(*) FILTER (WHERE role = 'employer') AS employers,
         COUNT(*) FILTER (WHERE role = 'admin') AS admins,
         COUNT(*) FILTER (WHERE account_status = 'suspended') AS suspended_users
       FROM users`
    ),
    pool.query(
      `SELECT
         COUNT(*) AS total_offers,
         COUNT(*) FILTER (WHERE status = 'pending') AS pending_offers,
         COUNT(*) FILTER (WHERE status = 'reviewing') AS reviewing_offers,
         COUNT(*) FILTER (WHERE moderation_status = 'flagged') AS flagged_offers
       FROM offers`
    ),
  ]);

  const studentStats = await pool.query(
    `SELECT
       COUNT(*) AS total_students,
       COUNT(*) FILTER (WHERE is_visible = TRUE) AS visible_students,
       COUNT(*) FILTER (WHERE readiness_status = 'open') AS open_students,
       COUNT(*) FILTER (WHERE readiness_status = 'selective') AS selective_students
     FROM students`
  );

  return res.json({
    ...userStats.rows[0],
    ...offerStats.rows[0],
    ...studentStats.rows[0],
  });
}

// GET /api/admin/users
async function listUsers(req, res) {
  const { role, account_status } = req.query;
  const page = parsePage(req.query.page);
  const limit = parseLimit(req.query.limit);
  const offset = (page - 1) * limit;
  const params = [];
  const conditions = [];

  if (role) {
    params.push(role);
    conditions.push(`u.role = $${params.length}`);
  }
  if (account_status) {
    params.push(account_status);
    conditions.push(`u.account_status = $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  params.push(limit, offset);

  const result = await pool.query(
    `SELECT
        u.id,
        u.email,
        u.role,
        u.account_status,
        u.created_at,
        COALESCE(
          NULLIF(CONCAT_WS(' ', s.last_name, s.first_name), ''),
          e.company_name
        ) AS display_name,
        COUNT(*) OVER() AS total_count
     FROM users u
     LEFT JOIN students s ON s.user_id = u.id
     LEFT JOIN employers e ON e.user_id = u.id
     ${where}
     ORDER BY u.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return res.json({
    items: result.rows.map(({ total_count, ...row }) => row),
    total: result.rows[0] ? Number(result.rows[0].total_count || 0) : 0,
  });
}

// GET /api/admin/users/:id
async function getUser(req, res) {
  const { id } = req.params;
  const userRes = await pool.query(
    'SELECT id, email, role, account_status, created_at FROM users WHERE id=$1',
    [id]
  );
  if (!userRes.rows[0]) return res.status(404).json({ error: 'User not found' });
  const user = userRes.rows[0];

  let profile = null;
  if (user.role === 'student') {
    profile = await getStudentByUserId(id);
  } else if (user.role === 'employer') {
    const r = await pool.query('SELECT * FROM employers WHERE user_id=$1', [id]);
    profile = r.rows[0];
  }

  return res.json({ ...user, profile });
}

// PUT /api/admin/users/:id
async function updateUser(req, res) {
  const { id } = req.params;
  const { email, account_status, role } = req.body;

  const current = await pool.query(
    'SELECT id, email, role, account_status FROM users WHERE id = $1',
    [id]
  );
  if (!current.rows[0]) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (role && role !== current.rows[0].role) {
    return res.status(400).json({ error: 'Role reassignment is disabled in this MVP' });
  }

  if (
    account_status &&
    !['active', 'pending', 'suspended'].includes(account_status)
  ) {
    return res.status(400).json({ error: 'Invalid account_status' });
  }

  const result = await pool.query(
    `UPDATE users SET
       email = COALESCE($1, email),
       account_status = COALESCE($2, account_status)
     WHERE id=$3 RETURNING id, email, role, account_status`,
    [email || null, account_status || null, id]
  );
  return res.json(result.rows[0]);
}

// DELETE /api/admin/users/:id
async function deleteUser(req, res) {
  const { id } = req.params;
  if (Number(id) === req.user.id) {
    return res.status(400).json({ error: 'Cannot delete yourself' });
  }
  const result = await pool.query(
    'DELETE FROM users WHERE id=$1 RETURNING id',
    [id]
  );
  if (!result.rows[0]) return res.status(404).json({ error: 'User not found' });
  return res.json({ message: 'User deleted' });
}

// GET /api/admin/students
async function listStudentsAdmin(req, res) {
  const data = await listStudents(req.query, { visibleOnly: false });
  return res.json(data);
}

// POST /api/admin/students
async function createStudentAdmin(req, res) {
  try {
    const student = await createStudent(req.body);
    return res.status(201).json(student);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'User with this email already exists' });
    }
    return res.status(400).json({ error: error.message });
  }
}

// PUT /api/admin/students/:id
async function updateStudentAdmin(req, res) {
  try {
    const student = await updateStudentById(req.params.id, req.body);
    if (!student) return res.status(404).json({ error: 'Student not found' });
    return res.json(student);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'User with this email already exists' });
    }
    return res.status(400).json({ error: error.message });
  }
}

// DELETE /api/admin/students/:id
async function deleteStudentAdmin(req, res) {
  const deleted = await deleteStudent(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Student not found' });
  return res.json({ message: 'Student deleted' });
}

// GET /api/admin/employers
async function listEmployers(req, res) {
  const page = parsePage(req.query.page);
  const limit = parseLimit(req.query.limit);
  const offset = (page - 1) * limit;
  const result = await pool.query(
    `SELECT
        e.*,
        u.email,
        u.account_status,
        COUNT(o.id) AS offers_sent,
        COUNT(*) OVER() AS total_count
     FROM employers e
     JOIN users u ON u.id = e.user_id
     LEFT JOIN offers o ON o.employer_id = e.id
     GROUP BY e.id, u.email, u.account_status
     ORDER BY e.updated_at DESC, e.id DESC
     LIMIT $1 OFFSET $2`,
    [limit, offset]
  );

  return res.json({
    items: result.rows.map((row) => ({
      ...row,
      offers_sent: Number(row.offers_sent || 0),
    })).map(({ total_count, ...row }) => row),
    total: result.rows[0] ? Number(result.rows[0].total_count || 0) : 0,
  });
}

// GET /api/admin/offers
async function listOffers(req, res) {
  const { status, moderation_status } = req.query;
  const page = parsePage(req.query.page);
  const limit = parseLimit(req.query.limit);
  const offset = (page - 1) * limit;
  const params = [];
  const conditions = [];

  if (status) {
    params.push(status);
    conditions.push(`o.status = $${params.length}`);
  }
  if (moderation_status) {
    params.push(moderation_status);
    conditions.push(`o.moderation_status = $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  params.push(limit, offset);

  const result = await pool.query(
    `SELECT
        o.id,
        o.title,
        o.status,
        o.moderation_status,
        o.employment_type,
        o.salary_from,
        o.salary_to,
        o.created_at,
        e.company_name,
        s.first_name,
        s.last_name,
        s.specialty,
        COUNT(*) OVER() AS total_count
     FROM offers o
     JOIN employers e ON e.id = o.employer_id
     JOIN students s ON s.id = o.student_id
     ${where}
     ORDER BY o.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return res.json({
    items: result.rows.map(({ total_count, ...row }) => row),
    total: result.rows[0] ? Number(result.rows[0].total_count || 0) : 0,
  });
}

// PUT /api/admin/offers/:id
async function updateOffer(req, res) {
  const { status, moderation_status } = req.body;
  if (
    status &&
    !['pending', 'reviewing', 'accepted', 'rejected', 'withdrawn'].includes(status)
  ) {
    return res.status(400).json({ error: 'Invalid offer status' });
  }
  if (
    moderation_status &&
    !['approved', 'review', 'flagged', 'archived'].includes(moderation_status)
  ) {
    return res.status(400).json({ error: 'Invalid moderation status' });
  }

  const result = await pool.query(
    `UPDATE offers
     SET
       status = COALESCE($1, status),
       moderation_status = COALESCE($2, moderation_status),
       updated_at = NOW()
     WHERE id = $3
     RETURNING *`,
    [status || null, moderation_status || null, req.params.id]
  );

  if (!result.rows[0]) return res.status(404).json({ error: 'Offer not found' });
  return res.json(result.rows[0]);
}

// DELETE /api/admin/offers/:id
async function deleteOffer(req, res) {
  const { id } = req.params;
  const result = await pool.query('DELETE FROM offers WHERE id=$1 RETURNING id', [id]);
  if (!result.rows[0]) return res.status(404).json({ error: 'Offer not found' });
  return res.json({ message: 'Offer deleted' });
}

// POST /api/admin/refresh-demo-data
async function refreshDemoData(req, res) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const summary = await seedDemoData(client);
    await client.query('COMMIT');
    return res.json(summary);
  } catch (error) {
    await client.query('ROLLBACK');
    return res.status(500).json({ error: error.message || 'Failed to refresh demo data' });
  } finally {
    client.release();
  }
}

module.exports = {
  getOverview,
  listUsers,
  getUser,
  updateUser,
  deleteUser,
  listStudentsAdmin,
  createStudentAdmin,
  updateStudentAdmin,
  deleteStudentAdmin,
  listEmployers,
  listOffers,
  updateOffer,
  deleteOffer,
  refreshDemoData,
};
