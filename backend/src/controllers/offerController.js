const pool = require('../db');

// POST /api/offers  — employer sends offer to student
async function createOffer(req, res) {
  const { student_id, title, description, salary_from, salary_to, employment_type } = req.body;
  if (!student_id || !title) {
    return res.status(400).json({ error: 'student_id and title are required' });
  }
  if (
    employment_type &&
    !['internship', 'part_time', 'project', 'full_time'].includes(employment_type)
  ) {
    return res.status(400).json({ error: 'Invalid employment_type' });
  }

  const empRes = await pool.query(
    'SELECT id FROM employers WHERE user_id=$1',
    [req.user.id]
  );
  if (!empRes.rows[0]) return res.status(404).json({ error: 'Employer profile not found' });
  const employerId = empRes.rows[0].id;

  const studentExists = await pool.query(
    `SELECT s.id
     FROM students s
     JOIN users u ON u.id = s.user_id
     WHERE s.id = $1 AND s.is_visible = TRUE AND u.account_status = 'active'`,
    [student_id]
  );
  if (!studentExists.rows[0]) {
    return res.status(404).json({ error: 'Student not found or not visible' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO offers (
         employer_id, student_id, title, description, salary_from, salary_to, employment_type
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING *`,
      [
        employerId,
        student_id,
        title,
        description || null,
        salary_from || null,
        salary_to || null,
        employment_type || 'internship',
      ]
    );
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'You already sent an offer to this student' });
    }
    throw err;
  }
}

// GET /api/offers  — employer sees their own offers
async function myOffers(req, res) {
  const empRes = await pool.query(
    'SELECT id FROM employers WHERE user_id=$1',
    [req.user.id]
  );
  if (!empRes.rows[0]) return res.status(404).json({ error: 'Employer profile not found' });

  const result = await pool.query(
    `SELECT o.*, s.first_name, s.last_name, s.city AS student_city, s.photo_url,
            s.specialty, s.course, s.gpa, s.readiness_status
     FROM offers o
     JOIN students s ON s.id = o.student_id
     WHERE o.employer_id = $1
     ORDER BY o.created_at DESC`,
    [empRes.rows[0].id]
  );
  return res.json(result.rows);
}

// GET /api/offers/student/:studentId — employer sees competition (other offers on a student)
async function offersForStudent(req, res) {
  const { studentId } = req.params;
  const employerRes = await pool.query(
    'SELECT id FROM employers WHERE user_id = $1',
    [req.user.id]
  );
  if (!employerRes.rows[0]) {
    return res.status(404).json({ error: 'Employer profile not found' });
  }

  const result = await pool.query(
    `SELECT
        COUNT(*) AS total_offers,
        COUNT(*) FILTER (WHERE o.status = 'pending') AS pending_offers,
        COUNT(*) FILTER (WHERE o.status = 'reviewing') AS reviewing_offers,
        COUNT(*) FILTER (WHERE o.status = 'accepted') AS accepted_offers,
        MIN(COALESCE(o.salary_from, o.salary_to)) AS salary_min,
        MAX(COALESCE(o.salary_to, o.salary_from)) AS salary_max,
        ARRAY_REMOVE(ARRAY_AGG(DISTINCT o.title), NULL) AS role_tracks,
        ARRAY_REMOVE(ARRAY_AGG(DISTINCT o.employment_type), NULL) AS employment_types
     FROM offers o
     WHERE o.student_id = $1
       AND o.employer_id <> $2
       AND o.moderation_status = 'approved'`,
    [studentId, employerRes.rows[0].id]
  );

  const summary = result.rows[0];
  const totalOffers = Number(summary.total_offers || 0);
  const activeOffers = Number(summary.pending_offers || 0) + Number(summary.reviewing_offers || 0);
  const interestLevel = activeOffers >= 3 || totalOffers >= 4
    ? 'high'
    : activeOffers >= 1 || totalOffers >= 2
      ? 'medium'
      : 'low';

  return res.json({
    total_offers: totalOffers,
    pending_offers: Number(summary.pending_offers || 0),
    reviewing_offers: Number(summary.reviewing_offers || 0),
    accepted_offers: Number(summary.accepted_offers || 0),
    salary_min: summary.salary_min ? Number(summary.salary_min) : null,
    salary_max: summary.salary_max ? Number(summary.salary_max) : null,
    role_tracks: summary.role_tracks || [],
    employment_types: summary.employment_types || [],
    interest_level: interestLevel,
  });
}

// PUT /api/offers/:id/status — student accepts or rejects offer
async function updateOfferStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;

  if (!['reviewing', 'accepted', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'status must be reviewing, accepted or rejected' });
  }

  const studentRes = await pool.query(
    'SELECT id FROM students WHERE user_id=$1',
    [req.user.id]
  );
  if (!studentRes.rows[0]) return res.status(404).json({ error: 'Student profile not found' });

  const result = await pool.query(
    `UPDATE offers SET status=$1, updated_at=NOW()
     WHERE id=$2 AND student_id=$3 AND status IN ('pending', 'reviewing')
     RETURNING *`,
    [status, id, studentRes.rows[0].id]
  );
  if (!result.rows[0]) {
    return res.status(404).json({ error: 'Offer not found or already processed' });
  }
  return res.json(result.rows[0]);
}

// PUT /api/offers/:id/withdraw — employer withdraws offer
async function withdrawOffer(req, res) {
  const { id } = req.params;

  const empRes = await pool.query(
    'SELECT id FROM employers WHERE user_id=$1',
    [req.user.id]
  );
  if (!empRes.rows[0]) return res.status(404).json({ error: 'Employer profile not found' });

  const result = await pool.query(
    `UPDATE offers SET status='withdrawn', updated_at=NOW()
     WHERE id=$1 AND employer_id=$2 AND status IN ('pending', 'reviewing')
     RETURNING *`,
    [id, empRes.rows[0].id]
  );
  if (!result.rows[0]) {
    return res.status(404).json({ error: 'Offer not found or already processed' });
  }
  return res.json(result.rows[0]);
}

module.exports = { createOffer, myOffers, offersForStudent, updateOfferStatus, withdrawOffer };
