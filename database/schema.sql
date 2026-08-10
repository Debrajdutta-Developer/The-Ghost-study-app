-- ====================================================================
-- THE GHOST ACADEMIC REGISTRY - MULTI-ROLE ENTERPRISE POSTGRESQL SCHEMA
-- Institution: The Ghost Cybernetic Academy
-- Architectural Paradigm: High-Scale Zero-Trust Institutional LMS
-- ====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Drop existing tables cleanly in reverse dependency order to prevent FK conflicts
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS pubsub_logs CASCADE;
DROP TABLE IF EXISTS certificates CASCADE;
DROP TABLE IF EXISTS submissions CASCADE;
DROP TABLE IF EXISTS quiz_questions CASCADE;
DROP TABLE IF EXISTS quizzes CASCADE;
DROP TABLE IF EXISTS ai_daily_tasks CASCADE;
DROP TABLE IF EXISTS synced_coursework CASCADE;
DROP TABLE IF EXISTS course_modules CASCADE;
DROP TABLE IF EXISTS enrollments CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS faculty CASCADE;
DROP TABLE IF EXISTS students CASCADE;
DROP TABLE IF EXISTS super_admins CASCADE;

-- --------------------------------------------------------------------
-- 1. SUPER ADMINS TABLE (The Godfather Authority)
-- --------------------------------------------------------------------
CREATE TABLE super_admins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_code VARCHAR(32) UNIQUE NOT NULL,
    access_token_hash TEXT NOT NULL,
    full_name VARCHAR(128) DEFAULT 'The Godfather',
    role VARCHAR(32) DEFAULT 'SUPER_ADMIN',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 2. FACULTY / INSTRUCTORS TABLE (Sir / Madam Authority)
-- --------------------------------------------------------------------
CREATE TABLE faculty (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    faculty_id VARCHAR(32) UNIQUE NOT NULL, -- e.g., FAC-CS-101
    access_token_hash TEXT DEFAULT 'FACULTY_TOKEN_7700',
    full_name VARCHAR(128) NOT NULL,
    email VARCHAR(128) UNIQUE,
    department VARCHAR(128) NOT NULL DEFAULT 'Department of Neural Systems & AI',
    role VARCHAR(32) DEFAULT 'FACULTY',
    avatar_url TEXT DEFAULT 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    assigned_course_id UUID,
    status VARCHAR(32) DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 3. STUDENTS TABLE (Custom Admission ID + Access PIN + ID Card Token)
-- --------------------------------------------------------------------
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admission_id VARCHAR(32) UNIQUE NOT NULL, -- e.g., GHOST-2026-8801
    access_pin_hash TEXT DEFAULT '7700',
    full_name VARCHAR(128) NOT NULL,
    email VARCHAR(128) NOT NULL,
    personal_phone VARCHAR(32),
    guardian_phone VARCHAR(32),
    photo_url TEXT DEFAULT 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    department VARCHAR(128) DEFAULT 'Department of Neural Systems & AI',
    track_code VARCHAR(64) DEFAULT 'AI_ML', -- AI_ML, CYBER_SEC, QUANTUM_COMP, CLOUD_K8S
    course_id UUID,
    id_card_token TEXT NOT NULL,
    clearance_level VARCHAR(32) DEFAULT 'LEVEL_3_OPERATIVE',
    status VARCHAR(32) DEFAULT 'ACTIVE',
    issue_date DATE DEFAULT CURRENT_DATE,
    expiry_date DATE DEFAULT (CURRENT_DATE + INTERVAL '2 years'),
    cryptographic_uuid UUID DEFAULT uuid_generate_v4(),
    academic_score DECIMAL(5,2) DEFAULT 98.75,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_students_admission_id ON students(admission_id);
CREATE INDEX idx_students_id_card_token ON students(id_card_token);

-- --------------------------------------------------------------------
-- 4. COURSES & PRE-LOADED CURRICULA TABLE
-- --------------------------------------------------------------------
CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_code VARCHAR(32) UNIQUE NOT NULL,
    track_code VARCHAR(64) DEFAULT 'AI_ML',
    title VARCHAR(256) NOT NULL,
    duration VARCHAR(64) DEFAULT '12 Weeks',
    duration_weeks INT NOT NULL DEFAULT 12,
    total_hours INT NOT NULL DEFAULT 60,
    description TEXT NOT NULL,
    assigned_faculty_id UUID REFERENCES faculty(id) ON DELETE SET NULL,
    faculty_id UUID REFERENCES faculty(id) ON DELETE SET NULL,
    created_by VARCHAR(128) DEFAULT 'FACULTY_COMMISSION',
    status VARCHAR(32) DEFAULT 'active', -- 'active', 'pending'
    weekly_schedule VARCHAR(256) DEFAULT 'Mon, Wed, Fri • 18:00 - 20:00 UTC',
    google_meet_url TEXT DEFAULT 'https://meet.google.com/ghost-academy-live',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 5. COURSE MODULES TABLE
-- --------------------------------------------------------------------
CREATE TABLE course_modules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
    week_number INT NOT NULL,
    module_title VARCHAR(256) NOT NULL,
    topics_json JSONB NOT NULL,
    video_stream_url TEXT DEFAULT '/api/media/stream?videoId=vid_default',
    duration_minutes INT DEFAULT 90,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 6. ENROLLMENTS TABLE
-- --------------------------------------------------------------------
CREATE TABLE enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
    enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    progress_percentage DECIMAL(5,2) DEFAULT 0.00,
    grade VARCHAR(8) DEFAULT 'A+',
    CONSTRAINT unique_student_enrollment UNIQUE (student_id, course_id)
);

-- --------------------------------------------------------------------
-- 7. TIMED QUIZZES TABLE (Faculty AI Quiz Creator Engine)
-- --------------------------------------------------------------------
CREATE TABLE quizzes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR(256) NOT NULL,
    topic VARCHAR(256) NOT NULL,
    duration_minutes INT NOT NULL DEFAULT 15,
    total_points INT DEFAULT 100,
    created_by_faculty UUID REFERENCES faculty(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 8. QUIZ QUESTIONS TABLE
-- --------------------------------------------------------------------
CREATE TABLE quiz_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,
    question_type VARCHAR(32) DEFAULT 'MCQ', -- MCQ or CODING_CHALLENGE
    question_text TEXT NOT NULL,
    options_json JSONB, -- Array of string options for MCQ
    correct_option_index INT,
    starter_code TEXT,
    points INT DEFAULT 20
);

-- --------------------------------------------------------------------
-- 9. SUBMISSIONS & GRADING VAULT TABLE
-- --------------------------------------------------------------------
CREATE TABLE submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quiz_id UUID REFERENCES quizzes(id) ON DELETE SET NULL,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    submission_type VARCHAR(32) DEFAULT 'QUIZ_RESPONSE', -- QUIZ_RESPONSE or CODE_ASSIGNMENT
    content_text TEXT NOT NULL,
    tab_switch_violations INT DEFAULT 0,
    score INT DEFAULT 0,
    ai_feedback TEXT,
    graded_by VARCHAR(64) DEFAULT 'AUTONOMOUS_AI_FACULTY_REVIEWED',
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 10. CRYPTOGRAPHIC CERTIFICATES TABLE
-- --------------------------------------------------------------------
CREATE TABLE certificates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    certificate_id VARCHAR(64) UNIQUE NOT NULL,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
    student_name VARCHAR(128) NOT NULL,
    track_title VARCHAR(256) NOT NULL,
    duration_months INT DEFAULT 3,
    total_score DECIMAL(5,2) NOT NULL,
    godfather_signature_hash TEXT NOT NULL,
    sha256_hash VARCHAR(64) UNIQUE NOT NULL,
    issued_date DATE DEFAULT CURRENT_DATE,
    verification_status VARCHAR(128) DEFAULT 'OFFICIALLY ISSUED & VERIFIED BY THE GHOST ACADEMIC REGISTRY'
);

-- --------------------------------------------------------------------
-- 11. PUBSUB LOGS TABLE (GCP Webhooks)
-- --------------------------------------------------------------------
CREATE TABLE pubsub_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id VARCHAR(128) UNIQUE NOT NULL,
    subscription VARCHAR(256) NOT NULL,
    event_type VARCHAR(64) NOT NULL,
    resource_id VARCHAR(128),
    http_status INT DEFAULT 204,
    received_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 12. FACULTY APPLICATIONS TABLE (Godfather Vetting Queue)
-- --------------------------------------------------------------------
CREATE TABLE faculty_applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    application_id VARCHAR(64) UNIQUE NOT NULL,
    full_name VARCHAR(128) NOT NULL,
    email VARCHAR(128) NOT NULL,
    qualification VARCHAR(256) NOT NULL,
    resume_url TEXT,
    photo_url TEXT,
    exam_score INT DEFAULT 0,
    exam_report TEXT,
    ip_address VARCHAR(45) DEFAULT '127.0.0.1',
    status VARCHAR(32) DEFAULT 'PENDING_GODFATHER_APPROVAL',
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 13. AUDIT LOGS TABLE
-- --------------------------------------------------------------------
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    action VARCHAR(128) NOT NULL,
    actor_id VARCHAR(128) NOT NULL,
    details JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ====================================================================
-- ROW-LEVEL SECURITY (RLS) POLICIES (Supabase / Postgres)
-- ====================================================================
ALTER TABLE super_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE faculty ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE pubsub_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE faculty_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Permissive Read Policies for Application Querying
CREATE POLICY public_certificates_read ON certificates FOR SELECT USING (true);
CREATE POLICY courses_read ON courses FOR SELECT USING (true);
CREATE POLICY course_modules_read ON course_modules FOR SELECT USING (true);
CREATE POLICY quizzes_read ON quizzes FOR SELECT USING (true);
CREATE POLICY quiz_questions_read ON quiz_questions FOR SELECT USING (true);
CREATE POLICY students_read ON students FOR SELECT USING (true);
CREATE POLICY faculty_read ON faculty FOR SELECT USING (true);
CREATE POLICY submissions_all ON submissions FOR ALL USING (true);
CREATE POLICY pubsub_logs_all ON pubsub_logs FOR ALL USING (true);
CREATE POLICY faculty_applications_all ON faculty_applications FOR ALL USING (true);
CREATE POLICY audit_logs_all ON audit_logs FOR ALL USING (true);

-- ====================================================================
-- INITIAL PRE-SEEDED SEED DATA
-- ====================================================================
INSERT INTO faculty (id, faculty_id, access_token_hash, full_name, department) VALUES
('f0000000-0000-0000-0000-000000000001', 'FAC-CS-101', 'FACULTY_TOKEN_7700', 'Dr. Victor Vance (Sir)', 'Department of Neural Architectures'),
('f0000000-0000-0000-0000-000000000002', 'FAC-CS-102', 'FACULTY_TOKEN_7700', 'Prof. Elena Rostova (Madam)', 'Department of Cybernetic Defense')
ON CONFLICT (faculty_id) DO NOTHING;

INSERT INTO students (id, admission_id, access_pin_hash, full_name, department, track_code, clearance_level) VALUES
('a0000000-0000-0000-0000-000000000001', 'GHOST-2026-8801', '7700', 'Operative Alex Mercer', 'Department of Neural Systems & AI', 'AI_ML', 'LEVEL_5_GODFATHER_CLEARANCE'),
('a0000000-0000-0000-0000-000000000002', 'GHOST-2026-9902', '7700', 'Operative Sarah Connor', 'Department of Cybernetic Warfare & Zero-Trust', 'CYBER_SEC', 'LEVEL_4_CHIEF_ARCHITECT')
ON CONFLICT (admission_id) DO NOTHING;
