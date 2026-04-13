const pool = require('../db');

const READINESS_VALUES = ['open', 'selective', 'not_looking'];
const EMPLOYMENT_TYPES = ['internship', 'part_time', 'project', 'full_time'];

const STUDENT_SELECT = `
  s.id,
  s.user_id,
  u.email,
  u.account_status,
  s.first_name,
  s.last_name,
  s.middle_name,
  s.age,
  s.city,
  s.education,
  s.bio,
  s.photo_url,
  s.is_visible,
  s.institution,
  s.specialty,
  s.course,
  s.gpa,
  COALESCE(s.achievements, ARRAY[]::TEXT[]) AS achievements,
  COALESCE(s.certificates, ARRAY[]::TEXT[]) AS certificates,
  COALESCE(s.practices, ARRAY[]::TEXT[]) AS practices,
  s.additional_info,
  s.readiness_status,
  COALESCE(s.preferred_roles, ARRAY[]::TEXT[]) AS preferred_roles,
  COALESCE(s.desired_employment_types, ARRAY[]::TEXT[]) AS desired_employment_types,
  s.graduation_year,
  COALESCE(skill_data.skills, ARRAY[]::TEXT[]) AS skills,
  COALESCE(skill_data.skill_count, 0) AS skill_count,
  COALESCE(offer_data.total_offers, 0) AS offer_count,
  COALESCE(offer_data.active_offers, 0) AS active_offer_count,
  COALESCE(offer_data.pending_offers, 0) AS pending_offer_count,
  COALESCE(offer_data.reviewing_offers, 0) AS reviewing_offer_count,
  COALESCE(offer_data.accepted_offers, 0) AS accepted_offer_count,
  offer_data.salary_min,
  offer_data.salary_max,
  COALESCE(offer_data.role_tracks, ARRAY[]::TEXT[]) AS role_tracks,
  COALESCE(offer_data.employment_types, ARRAY[]::TEXT[]) AS employment_types,
  offer_data.latest_offer_at
`;

const STUDENT_JOINS = `
  JOIN users u ON u.id = s.user_id
  LEFT JOIN LATERAL (
    SELECT
      ARRAY_AGG(sk.name ORDER BY sk.name) AS skills,
      COUNT(sk.id) AS skill_count
    FROM student_skills ss
    JOIN skills sk ON sk.id = ss.skill_id
    WHERE ss.student_id = s.id
  ) skill_data ON TRUE
  LEFT JOIN LATERAL (
    SELECT
      COUNT(*) FILTER (WHERE o.moderation_status <> 'archived') AS total_offers,
      COUNT(*) FILTER (
        WHERE o.status IN ('pending', 'reviewing') AND o.moderation_status = 'approved'
      ) AS active_offers,
      COUNT(*) FILTER (
        WHERE o.status = 'pending' AND o.moderation_status = 'approved'
      ) AS pending_offers,
      COUNT(*) FILTER (
        WHERE o.status = 'reviewing' AND o.moderation_status = 'approved'
      ) AS reviewing_offers,
      COUNT(*) FILTER (
        WHERE o.status = 'accepted' AND o.moderation_status = 'approved'
      ) AS accepted_offers,
      MIN(COALESCE(o.salary_from, o.salary_to)) FILTER (
        WHERE o.moderation_status = 'approved'
      ) AS salary_min,
      MAX(COALESCE(o.salary_to, o.salary_from)) FILTER (
        WHERE o.moderation_status = 'approved'
      ) AS salary_max,
      ARRAY_REMOVE(ARRAY_AGG(DISTINCT o.title) FILTER (
        WHERE o.moderation_status = 'approved'
      ), NULL) AS role_tracks,
      ARRAY_REMOVE(ARRAY_AGG(DISTINCT o.employment_type) FILTER (
        WHERE o.moderation_status = 'approved'
      ), NULL) AS employment_types,
      MAX(o.created_at) FILTER (
        WHERE o.moderation_status = 'approved'
      ) AS latest_offer_at
    FROM offers o
    WHERE o.student_id = s.id
  ) offer_data ON TRUE
`;

function toNumber(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeText(value) {
  if (typeof value !== 'string') {
    return value === undefined ? undefined : null;
  }
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function normalizeArray(value) {
  if (value === undefined) {
    return undefined;
  }
  if (!Array.isArray(value)) {
    return [];
  }

  return [...new Set(
    value
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean)
  )];
}

function normalizeEmploymentTypes(value) {
  const list = normalizeArray(value);
  if (list === undefined) {
    return undefined;
  }
  return list.filter((item) => EMPLOYMENT_TYPES.includes(item));
}

function fullName(row) {
  return [row.last_name, row.first_name, row.middle_name].filter(Boolean).join(' ');
}

function computeDemandScore(student) {
  const gpaScore = Math.round((student.gpa || 0) * 10);
  const offersScore = student.active_offer_count * 16 + student.offer_count * 5;
  const skillsScore = Math.min(student.skill_count * 4, 20);
  const readinessScore = student.readiness_status === 'open'
    ? 12
    : student.readiness_status === 'selective'
      ? 6
      : 0;

  return Math.min(100, gpaScore + offersScore + skillsScore + readinessScore);
}

function computeInterestLevel(student) {
  if (student.active_offer_count >= 3 || student.demand_score >= 85) {
    return 'high';
  }
  if (student.active_offer_count >= 1 || student.offer_count >= 2 || student.demand_score >= 65) {
    return 'medium';
  }
  return 'low';
}

function mapStudentRow(row) {
  const student = {
    ...row,
    age: toNumber(row.age),
    course: toNumber(row.course),
    gpa: row.gpa === null || row.gpa === undefined ? null : Number(row.gpa),
    skill_count: Number(row.skill_count || 0),
    offer_count: Number(row.offer_count || 0),
    active_offer_count: Number(row.active_offer_count || 0),
    pending_offer_count: Number(row.pending_offer_count || 0),
    reviewing_offer_count: Number(row.reviewing_offer_count || 0),
    accepted_offer_count: Number(row.accepted_offer_count || 0),
    salary_min: toNumber(row.salary_min),
    salary_max: toNumber(row.salary_max),
    achievements: row.achievements || [],
    certificates: row.certificates || [],
    practices: row.practices || [],
    preferred_roles: row.preferred_roles || [],
    desired_employment_types: row.desired_employment_types || [],
    skills: row.skills || [],
    role_tracks: row.role_tracks || [],
    employment_types: row.employment_types || [],
  };

  student.full_name = fullName(student);
  student.demand_score = computeDemandScore(student);
  student.interest_level = computeInterestLevel(student);
  student.competition = {
    total_offers: student.offer_count,
    active_offers: student.active_offer_count,
    pending_offers: student.pending_offer_count,
    reviewing_offers: student.reviewing_offer_count,
    accepted_offers: student.accepted_offer_count,
    salary_min: student.salary_min,
    salary_max: student.salary_max,
    role_tracks: student.role_tracks,
    employment_types: student.employment_types,
    interest_level: student.interest_level,
  };

  return student;
}

function buildEducationSummary(student) {
  if (student.education) {
    return student.education;
  }

  const parts = [
    student.institution,
    student.specialty,
    student.course ? `${student.course} курс` : null,
  ].filter(Boolean);

  return parts.join(', ') || null;
}

function normalizeStudentPayload(payload) {
  const readiness = payload.readiness_status;
  return {
    first_name: normalizeText(payload.first_name),
    last_name: normalizeText(payload.last_name),
    middle_name: normalizeText(payload.middle_name),
    age: toNumber(payload.age),
    city: normalizeText(payload.city),
    bio: normalizeText(payload.bio),
    photo_url: normalizeText(payload.photo_url),
    is_visible: payload.is_visible === undefined ? undefined : Boolean(payload.is_visible),
    institution: normalizeText(payload.institution),
    specialty: normalizeText(payload.specialty),
    course: toNumber(payload.course),
    gpa: toNumber(payload.gpa),
    achievements: normalizeArray(payload.achievements),
    certificates: normalizeArray(payload.certificates),
    practices: normalizeArray(payload.practices),
    additional_info: normalizeText(payload.additional_info),
    readiness_status: readiness && READINESS_VALUES.includes(readiness) ? readiness : undefined,
    preferred_roles: normalizeArray(payload.preferred_roles),
    desired_employment_types: normalizeEmploymentTypes(payload.desired_employment_types),
    graduation_year: toNumber(payload.graduation_year),
    skills: normalizeArray(payload.skills),
    email: normalizeText(payload.email),
    account_status: normalizeText(payload.account_status),
  };
}

async function replaceStudentSkills(client, studentId, skills) {
  await client.query('DELETE FROM student_skills WHERE student_id = $1', [studentId]);

  for (const skillName of skills || []) {
    const skillResult = await client.query(
      `INSERT INTO skills (name) VALUES ($1)
       ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [skillName]
    );
    await client.query(
      `INSERT INTO student_skills (student_id, skill_id)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [studentId, skillResult.rows[0].id]
    );
  }
}

async function getRawStudentById(executor, studentId) {
  const result = await executor.query(
    `SELECT ${STUDENT_SELECT}
     FROM students s
     ${STUDENT_JOINS}
     WHERE s.id = $1`,
    [studentId]
  );
  return result.rows[0] || null;
}

async function getRawStudentByUserId(executor, userId) {
  const result = await executor.query(
    `SELECT ${STUDENT_SELECT}
     FROM students s
     ${STUDENT_JOINS}
     WHERE s.user_id = $1`,
    [userId]
  );
  return result.rows[0] || null;
}

function buildStudentFilters(filters, options = {}) {
  const conditions = [];
  const params = [];

  if (options.visibleOnly) {
    conditions.push('s.is_visible = TRUE');
    conditions.push(`u.account_status = 'active'`);
  }

  if (filters.search) {
    params.push(`%${filters.search}%`);
    conditions.push(
      `(CONCAT_WS(' ', s.first_name, s.last_name, s.middle_name) ILIKE $${params.length}
        OR s.institution ILIKE $${params.length}
        OR s.specialty ILIKE $${params.length})`
    );
  }

  if (filters.city) {
    params.push(`%${filters.city}%`);
    conditions.push(`s.city ILIKE $${params.length}`);
  }

  if (filters.specialty) {
    params.push(`%${filters.specialty}%`);
    conditions.push(`s.specialty ILIKE $${params.length}`);
  }

  if (filters.course) {
    params.push(Number(filters.course));
    conditions.push(`s.course = $${params.length}`);
  }

  if (filters.gpa_min) {
    params.push(Number(filters.gpa_min));
    conditions.push(`COALESCE(s.gpa, 0) >= $${params.length}`);
  }

  if (filters.readiness_status) {
    params.push(filters.readiness_status);
    conditions.push(`s.readiness_status = $${params.length}`);
  }

  if (filters.skill) {
    params.push(`%${filters.skill}%`);
    conditions.push(
      `EXISTS (
        SELECT 1
        FROM student_skills ss
        JOIN skills sk ON sk.id = ss.skill_id
        WHERE ss.student_id = s.id AND sk.name ILIKE $${params.length}
      )`
    );
  }

  return { params, where: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '' };
}

async function listStudents(filters = {}, options = {}) {
  const { params, where } = buildStudentFilters(filters, options);
  const limit = Math.min(Number(filters.limit) || 50, 100);
  const offset = Math.max((Number(filters.page) - 1 || 0) * limit, 0);

  params.push(limit, offset);

  const result = await pool.query(
    `SELECT ${STUDENT_SELECT}, COUNT(*) OVER() AS total_count
     FROM students s
     ${STUDENT_JOINS}
     ${where}
     ORDER BY
       COALESCE(offer_data.active_offers, 0) DESC,
       COALESCE(s.gpa, 0) DESC,
       s.updated_at DESC,
       s.id DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  const items = result.rows.map(mapStudentRow);
  return {
    items,
    total: result.rows[0] ? Number(result.rows[0].total_count || 0) : 0,
  };
}

async function getStudentById(studentId, options = {}) {
  const student = await getRawStudentById(pool, studentId);
  if (!student) {
    return null;
  }
  if (options.visibleOnly && (!student.is_visible || student.account_status !== 'active')) {
    return null;
  }
  return mapStudentRow(student);
}

async function getStudentByUserId(userId) {
  const student = await getRawStudentByUserId(pool, userId);
  return student ? mapStudentRow(student) : null;
}

function mergeStudentData(current, payload) {
  const normalized = normalizeStudentPayload(payload);
  const merged = {
    first_name: normalized.first_name ?? current.first_name,
    last_name: normalized.last_name ?? current.last_name,
    middle_name: normalized.middle_name ?? current.middle_name,
    age: normalized.age ?? current.age,
    city: normalized.city ?? current.city,
    bio: normalized.bio ?? current.bio,
    photo_url: normalized.photo_url ?? current.photo_url,
    is_visible: normalized.is_visible ?? current.is_visible,
    institution: normalized.institution ?? current.institution,
    specialty: normalized.specialty ?? current.specialty,
    course: normalized.course ?? current.course,
    gpa: normalized.gpa ?? current.gpa,
    achievements: normalized.achievements ?? current.achievements,
    certificates: normalized.certificates ?? current.certificates,
    practices: normalized.practices ?? current.practices,
    additional_info: normalized.additional_info ?? current.additional_info,
    readiness_status: normalized.readiness_status ?? current.readiness_status ?? 'open',
    preferred_roles: normalized.preferred_roles ?? current.preferred_roles,
    desired_employment_types:
      normalized.desired_employment_types ?? current.desired_employment_types,
    graduation_year: normalized.graduation_year ?? current.graduation_year,
    skills: normalized.skills ?? current.skills,
  };

  merged.education = buildEducationSummary(merged);
  merged.email = normalized.email ?? current.email;
  merged.account_status = normalized.account_status ?? current.account_status;

  return merged;
}

async function updateStudentRecord(executor, studentId, payload) {
  const current = await getRawStudentById(executor, studentId);
  if (!current) {
    return null;
  }

  const merged = mergeStudentData(current, payload);

  await executor.query(
    `UPDATE students
     SET
       first_name = $1,
       last_name = $2,
       middle_name = $3,
       age = $4,
       city = $5,
       education = $6,
       bio = $7,
       photo_url = $8,
       is_visible = $9,
       institution = $10,
       specialty = $11,
       course = $12,
       gpa = $13,
       achievements = $14,
       certificates = $15,
       practices = $16,
       additional_info = $17,
       readiness_status = $18,
       preferred_roles = $19,
       desired_employment_types = $20,
       graduation_year = $21,
       updated_at = NOW()
     WHERE id = $22`,
    [
      merged.first_name,
      merged.last_name,
      merged.middle_name,
      merged.age,
      merged.city,
      merged.education,
      merged.bio,
      merged.photo_url,
      merged.is_visible,
      merged.institution,
      merged.specialty,
      merged.course,
      merged.gpa,
      merged.achievements,
      merged.certificates,
      merged.practices,
      merged.additional_info,
      merged.readiness_status,
      merged.preferred_roles,
      merged.desired_employment_types,
      merged.graduation_year,
      studentId,
    ]
  );

  if (merged.skills) {
    await replaceStudentSkills(executor, studentId, merged.skills);
  }

  if (payload.email !== undefined || payload.account_status !== undefined) {
    await executor.query(
      `UPDATE users
       SET
         email = $1,
         account_status = $2
       WHERE id = $3`,
      [merged.email, merged.account_status || 'active', current.user_id]
    );
  }

  return getRawStudentById(executor, studentId);
}

async function updateStudentByUserId(userId, payload) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const current = await getRawStudentByUserId(client, userId);
    if (!current) {
      await client.query('ROLLBACK');
      return null;
    }

    const updated = await updateStudentRecord(client, current.id, payload);
    await client.query('COMMIT');
    return updated ? mapStudentRow(updated) : null;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function createStudent(payload) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const normalized = normalizeStudentPayload(payload);
    const email = normalized.email;
    const password = normalizeText(payload.password);
    if (!email || !password || !normalized.first_name || !normalized.last_name) {
      throw new Error('email, password, first_name и last_name обязательны');
    }

    const existing = await client.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows[0]) {
      throw new Error('Пользователь с таким email уже существует');
    }

    const bcrypt = require('bcryptjs');
    const passwordHash = await bcrypt.hash(password, 10);
    const userResult = await client.query(
      `INSERT INTO users (email, password_hash, role, account_status)
       VALUES ($1, $2, 'student', $3)
       RETURNING id`,
      [email, passwordHash, normalized.account_status || 'active']
    );

    const education = buildEducationSummary(normalized);
    const studentResult = await client.query(
      `INSERT INTO students (
         user_id, first_name, last_name, middle_name, age, city, education, bio, photo_url,
         is_visible, institution, specialty, course, gpa, achievements, certificates,
         practices, additional_info, readiness_status, preferred_roles,
         desired_employment_types, graduation_year, updated_at
       )
       VALUES (
         $1, $2, $3, $4, $5, $6, $7, $8, $9,
         $10, $11, $12, $13, $14, $15, $16,
         $17, $18, $19, $20,
         $21, $22, NOW()
       )
       RETURNING id`,
      [
        userResult.rows[0].id,
        normalized.first_name,
        normalized.last_name,
        normalized.middle_name,
        normalized.age,
        normalized.city,
        education,
        normalized.bio,
        normalized.photo_url,
        normalized.is_visible ?? true,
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

    await replaceStudentSkills(client, studentResult.rows[0].id, normalized.skills || []);

    await client.query('COMMIT');
    return getStudentById(studentResult.rows[0].id);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function updateStudentById(studentId, payload) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const updated = await updateStudentRecord(client, studentId, payload);
    if (!updated) {
      await client.query('ROLLBACK');
      return null;
    }
    await client.query('COMMIT');
    return mapStudentRow(updated);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function deleteStudent(studentId) {
  const result = await pool.query(
    `DELETE FROM users
     WHERE id = (SELECT user_id FROM students WHERE id = $1)
     RETURNING id`,
    [studentId]
  );

  return Boolean(result.rows[0]);
}

module.exports = {
  EMPLOYMENT_TYPES,
  READINESS_VALUES,
  listStudents,
  getStudentById,
  getStudentByUserId,
  updateStudentByUserId,
  createStudent,
  updateStudentById,
  deleteStudent,
  normalizeStudentPayload,
};
