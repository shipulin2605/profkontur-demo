ALTER TABLE users
  ADD COLUMN IF NOT EXISTS account_status VARCHAR(20) DEFAULT 'active';

ALTER TABLE users
  DROP CONSTRAINT IF EXISTS users_account_status_check;

ALTER TABLE users
  ADD CONSTRAINT users_account_status_check
  CHECK (account_status IN ('active', 'pending', 'suspended'));

UPDATE users
SET account_status = 'active'
WHERE account_status IS NULL;

ALTER TABLE students
  ADD COLUMN IF NOT EXISTS middle_name VARCHAR(100),
  ADD COLUMN IF NOT EXISTS institution VARCHAR(255),
  ADD COLUMN IF NOT EXISTS specialty VARCHAR(255),
  ADD COLUMN IF NOT EXISTS course SMALLINT,
  ADD COLUMN IF NOT EXISTS gpa NUMERIC(3,2),
  ADD COLUMN IF NOT EXISTS achievements TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS certificates TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS practices TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS additional_info TEXT,
  ADD COLUMN IF NOT EXISTS readiness_status VARCHAR(20) DEFAULT 'open',
  ADD COLUMN IF NOT EXISTS preferred_roles TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS desired_employment_types TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS graduation_year SMALLINT;

ALTER TABLE students
  DROP CONSTRAINT IF EXISTS students_readiness_status_check;

ALTER TABLE students
  ADD CONSTRAINT students_readiness_status_check
  CHECK (readiness_status IN ('open', 'selective', 'not_looking'));

UPDATE students
SET
  institution = COALESCE(institution, split_part(COALESCE(education, ''), ',', 1)),
  specialty = COALESCE(specialty, NULLIF(split_part(COALESCE(education, ''), ',', 2), '')),
  readiness_status = COALESCE(readiness_status, 'open'),
  achievements = COALESCE(achievements, ARRAY[]::TEXT[]),
  certificates = COALESCE(certificates, ARRAY[]::TEXT[]),
  practices = COALESCE(practices, ARRAY[]::TEXT[]),
  preferred_roles = COALESCE(preferred_roles, ARRAY[]::TEXT[]),
  desired_employment_types = COALESCE(desired_employment_types, ARRAY[]::TEXT[]);

ALTER TABLE offers
  ADD COLUMN IF NOT EXISTS employment_type VARCHAR(20) DEFAULT 'internship',
  ADD COLUMN IF NOT EXISTS moderation_status VARCHAR(20) DEFAULT 'approved';

ALTER TABLE offers
  DROP CONSTRAINT IF EXISTS offers_status_check;

ALTER TABLE offers
  ADD CONSTRAINT offers_status_check
  CHECK (status IN ('pending', 'reviewing', 'accepted', 'rejected', 'withdrawn'));

ALTER TABLE offers
  DROP CONSTRAINT IF EXISTS offers_employment_type_check;

ALTER TABLE offers
  ADD CONSTRAINT offers_employment_type_check
  CHECK (employment_type IN ('internship', 'part_time', 'project', 'full_time'));

ALTER TABLE offers
  DROP CONSTRAINT IF EXISTS offers_moderation_status_check;

ALTER TABLE offers
  ADD CONSTRAINT offers_moderation_status_check
  CHECK (moderation_status IN ('approved', 'review', 'flagged', 'archived'));

UPDATE offers
SET
  employment_type = COALESCE(employment_type, 'internship'),
  moderation_status = COALESCE(moderation_status, 'approved');
