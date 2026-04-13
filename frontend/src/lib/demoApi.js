import { DEMO_BASE_STATE } from './demoData.js';

const STORAGE_KEY = 'profkontur-demo-state-v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function isBrowser() {
  return typeof window !== 'undefined';
}

function getStoredState() {
  if (!isBrowser()) {
    return clone(DEMO_BASE_STATE);
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const initial = clone(DEMO_BASE_STATE);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }

  try {
    return JSON.parse(raw);
  } catch {
    const initial = clone(DEMO_BASE_STATE);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
}

function saveState(state) {
  if (isBrowser()) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
  return state;
}

function resetState() {
  return saveState(clone(DEMO_BASE_STATE));
}

function getTokenFromStorage() {
  if (!isBrowser()) return null;
  return window.localStorage.getItem('token');
}

function makeToken(userId) {
  return `demo-token:${userId}`;
}

function getCurrentUser(state) {
  const token = getTokenFromStorage();
  if (!token?.startsWith('demo-token:')) return null;
  const userId = Number(token.split(':')[1]);
  return state.users.find((user) => user.id === userId) || null;
}

function fullName(student) {
  return [student.last_name, student.first_name, student.middle_name].filter(Boolean).join(' ');
}

function offerCompetition(offers) {
  const visibleOffers = offers.filter((offer) => offer.moderation_status !== 'archived');
  const approvedOffers = visibleOffers.filter((offer) => offer.moderation_status === 'approved');
  const salaryValues = approvedOffers.flatMap((offer) => [offer.salary_from, offer.salary_to].filter(Boolean));
  const activeOffers = approvedOffers.filter((offer) => ['pending', 'reviewing'].includes(offer.status));
  const demandBase = activeOffers.length >= 3 || approvedOffers.length >= 4 ? 'high' : activeOffers.length >= 1 || approvedOffers.length >= 2 ? 'medium' : 'low';

  return {
    total_offers: visibleOffers.length,
    active_offers: activeOffers.length,
    pending_offers: approvedOffers.filter((offer) => offer.status === 'pending').length,
    reviewing_offers: approvedOffers.filter((offer) => offer.status === 'reviewing').length,
    accepted_offers: approvedOffers.filter((offer) => offer.status === 'accepted').length,
    salary_min: salaryValues.length ? Math.min(...salaryValues) : null,
    salary_max: salaryValues.length ? Math.max(...salaryValues) : null,
    role_tracks: [...new Set(approvedOffers.map((offer) => offer.title))],
    employment_types: [...new Set(approvedOffers.map((offer) => offer.employment_type))],
    interest_level: demandBase,
  };
}

function decorateStudent(state, student) {
  const user = state.users.find((item) => item.id === student.user_id);
  const studentOffers = state.offers.filter((offer) => offer.student_id === student.id);
  const competition = offerCompetition(studentOffers);
  const skillCount = (student.skills || []).length;
  const demandScore = Math.min(
    100,
    Math.round((student.gpa || 0) * 10) +
      competition.active_offers * 16 +
      competition.total_offers * 5 +
      Math.min(skillCount * 4, 20) +
      (student.readiness_status === 'open' ? 12 : student.readiness_status === 'selective' ? 6 : 0)
  );

  return {
    ...student,
    email: user?.email || student.email,
    account_status: user?.account_status || 'active',
    full_name: fullName(student),
    skill_count: skillCount,
    offer_count: competition.total_offers,
    active_offer_count: competition.active_offers,
    pending_offer_count: competition.pending_offers,
    reviewing_offer_count: competition.reviewing_offers,
    accepted_offer_count: competition.accepted_offers,
    salary_min: competition.salary_min,
    salary_max: competition.salary_max,
    role_tracks: competition.role_tracks,
    employment_types: competition.employment_types,
    demand_score: demandScore,
    interest_level: competition.interest_level,
    competition,
  };
}

function sortStudents(items) {
  return items.sort((left, right) => {
    if (right.active_offer_count !== left.active_offer_count) {
      return right.active_offer_count - left.active_offer_count;
    }
    if ((right.gpa || 0) !== (left.gpa || 0)) {
      return (right.gpa || 0) - (left.gpa || 0);
    }
    return right.id - left.id;
  });
}

function listStudents(state, query, visibleOnly = true) {
  let items = state.students
    .map((student) => decorateStudent(state, student))
    .filter((student) => !visibleOnly || (student.is_visible && student.account_status === 'active'));

  const search = query.get('search')?.toLowerCase();
  const specialty = query.get('specialty')?.toLowerCase();
  const skill = query.get('skill')?.toLowerCase();
  const readiness = query.get('readiness_status');
  const course = query.get('course');
  const gpaMin = Number(query.get('gpa_min') || 0);

  if (search) {
    items = items.filter((student) =>
      [
        student.full_name,
        student.institution,
        student.specialty,
      ].join(' ').toLowerCase().includes(search)
    );
  }
  if (specialty) {
    items = items.filter((student) => student.specialty.toLowerCase().includes(specialty));
  }
  if (skill) {
    items = items.filter((student) => student.skills.some((item) => item.toLowerCase().includes(skill)));
  }
  if (readiness) {
    items = items.filter((student) => student.readiness_status === readiness);
  }
  if (course) {
    items = items.filter((student) => String(student.course) === String(course));
  }
  if (gpaMin) {
    items = items.filter((student) => Number(student.gpa || 0) >= gpaMin);
  }

  return {
    items: sortStudents(items),
    total: items.length,
  };
}

function getStudentById(state, studentId) {
  const student = state.students.find((item) => item.id === Number(studentId));
  return student ? decorateStudent(state, student) : null;
}

function getEmployerProfile(state, userId) {
  return state.employers.find((employer) => employer.user_id === userId) || null;
}

function getStudentProfileByUserId(state, userId) {
  const student = state.students.find((item) => item.user_id === userId);
  return student ? decorateStudent(state, student) : null;
}

function getEmployerOffers(state, employerId) {
  return state.offers
    .filter((offer) => offer.employer_id === employerId)
    .sort((left, right) => new Date(right.created_at) - new Date(left.created_at))
    .map((offer) => {
      const student = decorateStudent(state, state.students.find((item) => item.id === offer.student_id));
      return {
        ...offer,
        first_name: student.first_name,
        last_name: student.last_name,
        student_city: student.city,
        photo_url: student.photo_url,
        specialty: student.specialty,
        course: student.course,
        gpa: student.gpa,
        readiness_status: student.readiness_status,
      };
    });
}

function getStudentOffersPayload(state, studentId) {
  const offers = state.offers
    .filter((offer) => offer.student_id === studentId && offer.moderation_status !== 'archived')
    .sort((left, right) => new Date(right.created_at) - new Date(left.created_at))
    .map((offer) => {
      const employer = state.employers.find((item) => item.id === offer.employer_id);
      return {
        ...offer,
        company_name: employer.company_name,
        industry: employer.industry,
        company_city: employer.city,
        company_description: employer.description,
      };
    });

  return {
    profile: getStudentById(state, studentId),
    offers,
    competition: offerCompetition(state.offers.filter((offer) => offer.student_id === studentId)),
  };
}

function parseBody(options) {
  if (!options?.body) return {};
  if (typeof options.body === 'string') {
    return JSON.parse(options.body);
  }
  return options.body;
}

function nextId(items) {
  return items.length ? Math.max(...items.map((item) => Number(item.id))) + 1 : 1;
}

function requireAuth(state) {
  const currentUser = getCurrentUser(state);
  if (!currentUser) {
    throw new Error('Unauthorized');
  }
  return currentUser;
}

function requireRole(state, ...roles) {
  const currentUser = requireAuth(state);
  if (!roles.includes(currentUser.role)) {
    throw new Error('Forbidden');
  }
  return currentUser;
}

function updateStudentRecord(state, studentId, payload) {
  const index = state.students.findIndex((student) => student.id === Number(studentId));
  if (index === -1) return null;
  const current = state.students[index];
  const updated = {
    ...current,
    ...payload,
    age: payload.age ?? current.age,
    course: payload.course ?? current.course,
    gpa: payload.gpa ?? current.gpa,
    achievements: payload.achievements ?? current.achievements,
    certificates: payload.certificates ?? current.certificates,
    practices: payload.practices ?? current.practices,
    preferred_roles: payload.preferred_roles ?? current.preferred_roles,
    desired_employment_types: payload.desired_employment_types ?? current.desired_employment_types,
    education: payload.education || `${payload.institution ?? current.institution}, ${payload.specialty ?? current.specialty}, ${payload.course ?? current.course} курс`,
    updated_at: new Date().toISOString(),
  };
  state.students[index] = updated;
  return decorateStudent(state, updated);
}

function deleteUserWithRelations(state, userId) {
  const user = state.users.find((item) => item.id === Number(userId));
  if (!user) return false;

  if (user.role === 'student') {
    const student = state.students.find((item) => item.user_id === user.id);
    if (student) {
      state.offers = state.offers.filter((offer) => offer.student_id !== student.id);
      state.students = state.students.filter((item) => item.id !== student.id);
    }
  }

  if (user.role === 'employer') {
    const employer = state.employers.find((item) => item.user_id === user.id);
    if (employer) {
      state.offers = state.offers.filter((offer) => offer.employer_id !== employer.id);
      state.employers = state.employers.filter((item) => item.id !== employer.id);
    }
  }

  state.users = state.users.filter((item) => item.id !== user.id);
  return true;
}

async function handleAuth(state, method, pathname, body) {
  if (method === 'POST' && pathname === '/auth/login') {
    const user = state.users.find((item) => item.email === body.email);
    if (!user || user.password !== body.password) {
      throw new Error('Invalid credentials');
    }
    if (user.account_status !== 'active') {
      throw new Error('Account is not active. Please contact the administrator.');
    }
    return {
      token: makeToken(user.id),
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        account_status: user.account_status,
      },
    };
  }

  if (method === 'POST' && pathname === '/auth/register') {
    if (state.users.some((item) => item.email === body.email)) {
      throw new Error('Email already registered');
    }

    const userId = nextId(state.users);
    const createdAt = new Date().toISOString();
    const user = {
      id: userId,
      email: body.email,
      password: body.password,
      role: body.role,
      account_status: 'active',
      created_at: createdAt,
    };
    state.users.push(user);

    if (body.role === 'student') {
      const studentId = nextId(state.students);
      state.students.push({
        id: studentId,
        user_id: userId,
        age: 19,
        first_name: body.first_name,
        last_name: body.last_name,
        middle_name: body.middle_name || null,
        city: body.city || 'Москва',
        institution: body.institution || 'Колледж-партнер ПрофКонтура',
        specialty: body.specialty || 'Информационные системы и программирование',
        course: body.course || 2,
        gpa: body.gpa || 4.2,
        graduation_year: body.graduation_year || 2027,
        readiness_status: body.readiness_status || 'open',
        photo_url: body.photo_url || '/assets/avatars/student-01.svg',
        bio: body.bio || 'Новый профиль студента в демо-режиме.',
        additional_info: body.additional_info || 'Создан через frontend-only demo mode.',
        achievements: body.achievements || [],
        certificates: body.certificates || [],
        practices: body.practices || [],
        preferred_roles: body.preferred_roles || [],
        desired_employment_types: body.desired_employment_types || ['internship'],
        skills: body.skills || ['Командная работа'],
        education: `${body.institution || 'Колледж-партнер ПрофКонтура'}, ${body.specialty || 'Информационные системы и программирование'}, ${body.course || 2} курс`,
        is_visible: true,
        created_at: createdAt,
        updated_at: createdAt,
      });
    } else {
      const employerId = nextId(state.employers);
      state.employers.push({
        id: employerId,
        user_id: userId,
        company_name: body.company_name,
        industry: body.industry || 'Партнер СПО',
        city: body.city || 'Москва',
        description: body.description || 'Новый работодатель в демо-режиме.',
        website: null,
        logo_url: '/assets/logo-profkontur.svg',
        email: body.email,
        created_at: createdAt,
        updated_at: createdAt,
      });
    }

    saveState(state);
    return {
      token: makeToken(user.id),
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        account_status: user.account_status,
      },
    };
  }

  if (method === 'GET' && pathname === '/auth/me') {
    const user = requireAuth(state);
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      account_status: user.account_status,
      created_at: user.created_at,
    };
  }

  return null;
}

async function handleStudents(state, method, pathname, body, query) {
  if (method === 'GET' && pathname === '/students') {
    requireRole(state, 'employer', 'admin');
    return listStudents(state, query, true);
  }

  if (method === 'GET' && pathname === '/students/me') {
    const user = requireRole(state, 'student');
    return getStudentProfileByUserId(state, user.id);
  }

  if (method === 'PUT' && pathname === '/students/me') {
    const user = requireRole(state, 'student');
    const updated = updateStudentRecord(
      state,
      state.students.find((student) => student.user_id === user.id)?.id,
      body
    );
    saveState(state);
    return updated;
  }

  if (method === 'GET' && pathname === '/students/me/offers') {
    const user = requireRole(state, 'student');
    const student = state.students.find((item) => item.user_id === user.id);
    return getStudentOffersPayload(state, student.id);
  }

  const match = pathname.match(/^\/students\/(\d+)$/);
  if (method === 'GET' && match) {
    requireRole(state, 'employer', 'admin');
    const student = getStudentById(state, Number(match[1]));
    if (!student || (!student.is_visible && getCurrentUser(state)?.role !== 'admin')) {
      throw new Error('Student not found');
    }
    return student;
  }

  return null;
}

async function handleOffers(state, method, pathname, body) {
  if (method === 'POST' && pathname === '/offers') {
    const user = requireRole(state, 'employer');
    const employer = getEmployerProfile(state, user.id);
    const student = state.students.find((item) => item.id === Number(body.student_id));
    if (!student || !student.is_visible) {
      throw new Error('Student not found or not visible');
    }
    if (state.offers.some((offer) => offer.employer_id === employer.id && offer.student_id === student.id && offer.moderation_status !== 'archived')) {
      throw new Error('You already sent an offer to this student');
    }

    const created = {
      id: nextId(state.offers),
      employer_id: employer.id,
      student_id: student.id,
      title: body.title,
      description: body.description || null,
      salary_from: body.salary_from || null,
      salary_to: body.salary_to || null,
      status: 'pending',
      employment_type: body.employment_type || 'internship',
      moderation_status: 'approved',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    state.offers.push(created);
    saveState(state);
    return created;
  }

  if (method === 'GET' && pathname === '/offers') {
    const user = requireRole(state, 'employer');
    const employer = getEmployerProfile(state, user.id);
    return getEmployerOffers(state, employer.id);
  }

  const competitionMatch = pathname.match(/^\/offers\/student\/(\d+)$/);
  if (method === 'GET' && competitionMatch) {
    const user = requireRole(state, 'employer');
    const employer = getEmployerProfile(state, user.id);
    const offers = state.offers.filter((offer) => offer.student_id === Number(competitionMatch[1]) && offer.employer_id !== employer.id);
    return offerCompetition(offers);
  }

  const statusMatch = pathname.match(/^\/offers\/(\d+)\/status$/);
  if (method === 'PUT' && statusMatch) {
    const user = requireRole(state, 'student');
    const student = state.students.find((item) => item.user_id === user.id);
    const offer = state.offers.find((item) => item.id === Number(statusMatch[1]) && item.student_id === student.id);
    if (!offer) throw new Error('Offer not found or already processed');
    offer.status = body.status;
    offer.updated_at = new Date().toISOString();
    saveState(state);
    return clone(offer);
  }

  const withdrawMatch = pathname.match(/^\/offers\/(\d+)\/withdraw$/);
  if (method === 'PUT' && withdrawMatch) {
    const user = requireRole(state, 'employer');
    const employer = getEmployerProfile(state, user.id);
    const offer = state.offers.find((item) => item.id === Number(withdrawMatch[1]) && item.employer_id === employer.id);
    if (!offer) throw new Error('Offer not found or already processed');
    offer.status = 'withdrawn';
    offer.updated_at = new Date().toISOString();
    saveState(state);
    return clone(offer);
  }

  return null;
}

async function handleAdmin(state, method, pathname, body, query) {
  const currentUser = requireRole(state, 'admin');
  if (!currentUser) return null;

  if (method === 'GET' && pathname === '/admin/overview') {
    return {
      total_users: state.users.length,
      students: state.users.filter((user) => user.role === 'student').length,
      employers: state.users.filter((user) => user.role === 'employer').length,
      admins: state.users.filter((user) => user.role === 'admin').length,
      suspended_users: state.users.filter((user) => user.account_status === 'suspended').length,
      total_offers: state.offers.length,
      pending_offers: state.offers.filter((offer) => offer.status === 'pending').length,
      reviewing_offers: state.offers.filter((offer) => offer.status === 'reviewing').length,
      flagged_offers: state.offers.filter((offer) => offer.moderation_status === 'flagged').length,
      total_students: state.students.length,
      visible_students: state.students.filter((student) => student.is_visible).length,
      open_students: state.students.filter((student) => student.readiness_status === 'open').length,
      selective_students: state.students.filter((student) => student.readiness_status === 'selective').length,
    };
  }

  if (method === 'GET' && pathname === '/admin/users') {
    const role = query.get('role');
    const items = state.users
      .filter((user) => !role || user.role === role)
      .map((user) => {
        const student = state.students.find((item) => item.user_id === user.id);
        const employer = state.employers.find((item) => item.user_id === user.id);
        return {
          id: user.id,
          email: user.email,
          role: user.role,
          account_status: user.account_status,
          created_at: user.created_at,
          display_name: student ? fullName(student) : employer ? employer.company_name : user.email,
        };
      });
    return { items, total: items.length };
  }

  const userMatch = pathname.match(/^\/admin\/users\/(\d+)$/);
  if (userMatch && method === 'PUT') {
    const user = state.users.find((item) => item.id === Number(userMatch[1]));
    if (!user) throw new Error('User not found');
    user.email = body.email || user.email;
    user.account_status = body.account_status || user.account_status;
    saveState(state);
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      account_status: user.account_status,
    };
  }
  if (userMatch && method === 'DELETE') {
    const deleted = deleteUserWithRelations(state, Number(userMatch[1]));
    if (!deleted) throw new Error('User not found');
    saveState(state);
    return { message: 'User deleted' };
  }

  if (method === 'GET' && pathname === '/admin/employers') {
    const items = state.employers.map((employer) => {
      const user = state.users.find((item) => item.id === employer.user_id);
      return {
        ...employer,
        email: user.email,
        account_status: user.account_status,
        offers_sent: state.offers.filter((offer) => offer.employer_id === employer.id).length,
      };
    });
    return { items, total: items.length };
  }

  if (method === 'GET' && pathname === '/admin/students') {
    return listStudents(state, query, false);
  }

  if (method === 'POST' && pathname === '/admin/students') {
    if (state.users.some((user) => user.email === body.email)) {
      throw new Error('User with this email already exists');
    }
    const createdAt = new Date().toISOString();
    const userId = nextId(state.users);
    const studentId = nextId(state.students);
    state.users.push({
      id: userId,
      email: body.email,
      password: body.password || 'student123',
      role: 'student',
      account_status: body.account_status || 'active',
      created_at: createdAt,
    });
    state.students.push({
      id: studentId,
      user_id: userId,
      age: body.age || 19,
      first_name: body.first_name,
      last_name: body.last_name,
      middle_name: body.middle_name || null,
      city: body.city || '',
      institution: body.institution || '',
      specialty: body.specialty || '',
      course: body.course || 2,
      gpa: body.gpa || 4.2,
      graduation_year: body.graduation_year || 2027,
      readiness_status: body.readiness_status || 'open',
      photo_url: body.photo_url || '/assets/avatars/student-01.svg',
      bio: body.bio || '',
      additional_info: body.additional_info || '',
      achievements: body.achievements || [],
      certificates: body.certificates || [],
      practices: body.practices || [],
      preferred_roles: body.preferred_roles || [],
      desired_employment_types: body.desired_employment_types || ['internship'],
      skills: body.skills || [],
      education: `${body.institution || ''}, ${body.specialty || ''}, ${body.course || 2} курс`,
      is_visible: body.is_visible ?? true,
      created_at: createdAt,
      updated_at: createdAt,
    });
    saveState(state);
    return getStudentById(state, studentId);
  }

  const adminStudentMatch = pathname.match(/^\/admin\/students\/(\d+)$/);
  if (adminStudentMatch && method === 'PUT') {
    const student = state.students.find((item) => item.id === Number(adminStudentMatch[1]));
    if (!student) throw new Error('Student not found');
    const user = state.users.find((item) => item.id === student.user_id);
    if (body.email) user.email = body.email;
    if (body.account_status) user.account_status = body.account_status;
    const updated = updateStudentRecord(state, student.id, body);
    saveState(state);
    return updated;
  }
  if (adminStudentMatch && method === 'DELETE') {
    const student = state.students.find((item) => item.id === Number(adminStudentMatch[1]));
    if (!student) throw new Error('Student not found');
    deleteUserWithRelations(state, student.user_id);
    saveState(state);
    return { message: 'Student deleted' };
  }

  if (method === 'GET' && pathname === '/admin/offers') {
    const status = query.get('status');
    const moderation = query.get('moderation_status');
    const items = state.offers
      .filter((offer) => !status || offer.status === status)
      .filter((offer) => !moderation || offer.moderation_status === moderation)
      .sort((left, right) => new Date(right.created_at) - new Date(left.created_at))
      .map((offer) => {
        const employer = state.employers.find((item) => item.id === offer.employer_id);
        const student = state.students.find((item) => item.id === offer.student_id);
        return {
          ...offer,
          company_name: employer.company_name,
          first_name: student.first_name,
          last_name: student.last_name,
          specialty: student.specialty,
        };
      });
    return { items, total: items.length };
  }

  const adminOfferMatch = pathname.match(/^\/admin\/offers\/(\d+)$/);
  if (adminOfferMatch && method === 'PUT') {
    const offer = state.offers.find((item) => item.id === Number(adminOfferMatch[1]));
    if (!offer) throw new Error('Offer not found');
    offer.status = body.status || offer.status;
    offer.moderation_status = body.moderation_status || offer.moderation_status;
    offer.updated_at = new Date().toISOString();
    saveState(state);
    return clone(offer);
  }
  if (adminOfferMatch && method === 'DELETE') {
    state.offers = state.offers.filter((item) => item.id !== Number(adminOfferMatch[1]));
    saveState(state);
    return { message: 'Offer deleted' };
  }

  if (method === 'POST' && pathname === '/admin/refresh-demo-data') {
    resetState();
    return {
      students: DEMO_BASE_STATE.students.length,
      employers: DEMO_BASE_STATE.employers.length,
      offers: DEMO_BASE_STATE.offers.length,
      accounts: DEMO_BASE_STATE.users
        .filter((user) => ['admin', 'student', 'employer'].includes(user.role))
        .slice(0, 5)
        .map((user) => ({ role: user.role, email: user.email, password: user.password })),
    };
  }

  return null;
}

export async function demoRequest(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const body = parseBody(options);
  const state = getStoredState();
  const url = new URL(path, 'http://demo.local');
  const pathname = url.pathname;
  const query = url.searchParams;

  try {
    const handlers = [handleAuth, handleStudents, handleOffers, handleAdmin];
    for (const handler of handlers) {
      const result = await handler(state, method, pathname, body, query);
      if (result !== null) {
        return clone(result);
      }
    }
    throw new Error(`Demo handler not implemented for ${method} ${pathname}`);
  } catch (error) {
    throw new Error(error.message || 'Demo request failed');
  }
}

export function resetDemoStateForTests() {
  return resetState();
}
