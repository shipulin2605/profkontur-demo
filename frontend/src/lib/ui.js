export const ROLE_LABELS = {
  student: 'Студент',
  employer: 'Работодатель',
  admin: 'Администратор',
};

export const ACCOUNT_STATUS_LABELS = {
  active: 'Активен',
  pending: 'Ожидает',
  suspended: 'Приостановлен',
};

export const READINESS_LABELS = {
  open: 'Открыт к предложениям',
  selective: 'Выбирает точечно',
  not_looking: 'Не рассматривает офферы',
};

export const INTEREST_LABELS = {
  low: 'Низкий интерес',
  medium: 'Умеренная конкуренция',
  high: 'Высокий спрос',
};

export const EMPLOYMENT_TYPE_LABELS = {
  internship: 'Стажировка',
  part_time: 'Частичная занятость',
  project: 'Проектная роль',
  full_time: 'Полная занятость',
};

export const READINESS_OPTIONS = [
  { value: 'open', label: READINESS_LABELS.open },
  { value: 'selective', label: READINESS_LABELS.selective },
  { value: 'not_looking', label: READINESS_LABELS.not_looking },
];

export const EMPLOYMENT_TYPE_OPTIONS = [
  { value: 'internship', label: EMPLOYMENT_TYPE_LABELS.internship },
  { value: 'part_time', label: EMPLOYMENT_TYPE_LABELS.part_time },
  { value: 'project', label: EMPLOYMENT_TYPE_LABELS.project },
  { value: 'full_time', label: EMPLOYMENT_TYPE_LABELS.full_time },
];

export const ACCOUNT_STATUS_OPTIONS = [
  { value: 'active', label: ACCOUNT_STATUS_LABELS.active },
  { value: 'pending', label: ACCOUNT_STATUS_LABELS.pending },
  { value: 'suspended', label: ACCOUNT_STATUS_LABELS.suspended },
];

export const AVATAR_OPTIONS = Array.from({ length: 12 }, (_, index) => ({
  value: `/assets/avatars/student-${String(index + 1).padStart(2, '0')}.svg`,
  label: `Аватар ${index + 1}`,
}));

export function formatCurrency(value) {
  if (value === null || value === undefined || value === '') {
    return 'Не указано';
  }

  return `${Number(value).toLocaleString('ru-RU')} ₽`;
}

export function formatCurrencyRange(min, max) {
  if (!min && !max) {
    return 'Без вилки';
  }
  if (min && max) {
    return `${formatCurrency(min)} - ${formatCurrency(max)}`;
  }
  if (min) {
    return `от ${formatCurrency(min)}`;
  }
  return `до ${formatCurrency(max)}`;
}

export function formatDate(value) {
  if (!value) return 'Не указано';
  return new Date(value).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

export function linesToArray(value) {
  return [...new Set(
    String(value || '')
      .split(/\n|,/)
      .map((item) => item.trim())
      .filter(Boolean)
  )];
}

export function arrayToLines(value) {
  return Array.isArray(value) ? value.join('\n') : '';
}

export function buildStudentForm(student = {}) {
  return {
    email: student.email || '',
    password: '',
    first_name: student.first_name || '',
    last_name: student.last_name || '',
    middle_name: student.middle_name || '',
    city: student.city || '',
    institution: student.institution || '',
    specialty: student.specialty || '',
    course: student.course || '',
    gpa: student.gpa || '',
    graduation_year: student.graduation_year || '',
    readiness_status: student.readiness_status || 'open',
    is_visible: student.is_visible ?? true,
    account_status: student.account_status || 'active',
    photo_url: student.photo_url || AVATAR_OPTIONS[0].value,
    bio: student.bio || '',
    additional_info: student.additional_info || '',
    skills: arrayToLines(student.skills),
    achievements: arrayToLines(student.achievements),
    certificates: arrayToLines(student.certificates),
    practices: arrayToLines(student.practices),
    preferred_roles: arrayToLines(student.preferred_roles),
    desired_employment_types: student.desired_employment_types || ['internship', 'part_time'],
  };
}

export function serializeStudentForm(form) {
  return {
    email: form.email || undefined,
    password: form.password || undefined,
    first_name: form.first_name,
    last_name: form.last_name,
    middle_name: form.middle_name || undefined,
    city: form.city || undefined,
    institution: form.institution || undefined,
    specialty: form.specialty || undefined,
    course: form.course ? Number(form.course) : undefined,
    gpa: form.gpa ? Number(form.gpa) : undefined,
    graduation_year: form.graduation_year ? Number(form.graduation_year) : undefined,
    readiness_status: form.readiness_status,
    is_visible: Boolean(form.is_visible),
    account_status: form.account_status || undefined,
    photo_url: form.photo_url || undefined,
    bio: form.bio || undefined,
    additional_info: form.additional_info || undefined,
    skills: linesToArray(form.skills),
    achievements: linesToArray(form.achievements),
    certificates: linesToArray(form.certificates),
    practices: linesToArray(form.practices),
    preferred_roles: linesToArray(form.preferred_roles),
    desired_employment_types: form.desired_employment_types || [],
  };
}

export function summarizeStudentMeta(student) {
  return [student.city, student.course && `${student.course} курс`, student.gpa && `ср. балл ${student.gpa}`]
    .filter(Boolean)
    .join(' • ');
}
