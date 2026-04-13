const pool = require('../db');
const {
  listStudents: listStudentProfiles,
  getStudentById,
  getStudentByUserId,
  updateStudentByUserId,
} = require('../services/studentService');

// GET /api/students  — employer & admin see all visible students with filters
async function listStudents(req, res) {
  const data = await listStudentProfiles(req.query, { visibleOnly: true });
  return res.json(data);
}

// GET /api/students/:id
async function getStudent(req, res) {
  const { id } = req.params;
  const student = await getStudentById(id, { visibleOnly: req.user.role !== 'admin' });
  if (!student) return res.status(404).json({ error: 'Student not found' });
  return res.json(student);
}

// GET /api/students/me
async function getMyProfile(req, res) {
  const student = await getStudentByUserId(req.user.id);
  if (!student) return res.status(404).json({ error: 'Profile not found' });
  return res.json(student);
}

// PUT /api/students/me  — student updates own profile
async function updateMyProfile(req, res) {
  const student = await updateStudentByUserId(req.user.id, req.body);
  if (!student) return res.status(404).json({ error: 'Profile not found' });
  return res.json(student);
}

// GET /api/students/me/offers — student sees their offers + competition count
async function myOffers(req, res) {
  const student = await getStudentByUserId(req.user.id);
  if (!student) return res.status(404).json({ error: 'Profile not found' });
  const studentId = student.id;

  const offers = await pool.query(
    `SELECT o.id, o.title, o.description, o.salary_from, o.salary_to, o.status,
            o.created_at, o.updated_at, o.employment_type, o.moderation_status,
            e.company_name, e.industry, e.city AS company_city, e.description AS company_description
     FROM offers o
     JOIN employers e ON e.id = o.employer_id
     WHERE o.student_id = $1 AND o.moderation_status <> 'archived'
     ORDER BY o.created_at DESC`,
    [studentId]
  );

  const competitionRes = await pool.query(
    `SELECT COUNT(*) AS total_offers,
            COUNT(*) FILTER (WHERE status='pending') AS pending_offers,
            COUNT(*) FILTER (WHERE status='reviewing') AS reviewing_offers,
            COUNT(*) FILTER (WHERE status='accepted') AS accepted_offers,
            MIN(COALESCE(salary_from, salary_to)) AS salary_min,
            MAX(COALESCE(salary_to, salary_from)) AS salary_max
     FROM offers
     WHERE student_id = $1 AND moderation_status = 'approved'`,
    [studentId]
  );

  return res.json({
    profile: student,
    offers: offers.rows,
    competition: {
      ...competitionRes.rows[0],
      total_offers: Number(competitionRes.rows[0].total_offers || 0),
      pending_offers: Number(competitionRes.rows[0].pending_offers || 0),
      reviewing_offers: Number(competitionRes.rows[0].reviewing_offers || 0),
      accepted_offers: Number(competitionRes.rows[0].accepted_offers || 0),
      salary_min: competitionRes.rows[0].salary_min ? Number(competitionRes.rows[0].salary_min) : null,
      salary_max: competitionRes.rows[0].salary_max ? Number(competitionRes.rows[0].salary_max) : null,
    },
  });
}

module.exports = { listStudents, getStudent, getMyProfile, updateMyProfile, myOffers };
