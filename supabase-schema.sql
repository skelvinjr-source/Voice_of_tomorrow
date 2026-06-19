-- Supabase Database Schema for Voices of Tomorrow
-- Run this SQL in your Supabase SQL Editor

-- 1. Site Content Table (for stats, mission, hero text, etc.)
CREATE TABLE site_content (
    id BIGSERIAL PRIMARY KEY,
    key VARCHAR(100) UNIQUE NOT NULL,
    value TEXT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default values
INSERT INTO site_content (key, value) VALUES
('total_members', '50,000+'),
('countries', '120+'),
('projects_launched', '5,000+'),
('lives_impacted', '2M+'),
('mission_statement', 'Voices of Tomorrow is a global youth empowerment platform dedicated to amplifying the voices of young people everywhere. We believe that every young person has a unique story, brilliant ideas, and the power to create positive change in their communities and beyond.'),
('hero_title', 'Empowering Youth Worldwide'),
('hero_subtitle', 'Join a global community of young changemakers who are sharing their stories, ideas, and projects to create a better tomorrow. Your voice matters. Your dreams matter. Your impact matters.');

-- 2. Members Table (for user registrations from join form)
CREATE TABLE members (
    id BIGSERIAL PRIMARY KEY,
    auth_user_id UUID UNIQUE, -- Links to Supabase Auth user
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    age INTEGER,
    country VARCHAR(100),
    membership_type VARCHAR(50), -- 'explorer', 'changemaker', 'leader'
    interests TEXT[],
    story TEXT,
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'pending', 'suspended'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Projects Table (for project submissions)
CREATE TABLE projects (
    id BIGSERIAL PRIMARY KEY,
    project_name VARCHAR(255) NOT NULL,
    member_id BIGINT REFERENCES members(id),
    submitter_name VARCHAR(255),
    submitter_email VARCHAR(255),
    category VARCHAR(100),
    description TEXT,
    impact_description TEXT,
    website VARCHAR(255),
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
    reviewed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Featured Stories Table (for homepage featured stories)
CREATE TABLE featured_stories (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    person_name VARCHAR(255),
    person_age INTEGER,
    country VARCHAR(100),
    category VARCHAR(100),
    story TEXT NOT NULL,
    icon VARCHAR(10), -- emoji like '📚', '♻️', '🎨'
    is_featured BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default featured stories
INSERT INTO featured_stories (title, person_name, person_age, country, category, story, icon, display_order) VALUES
('Maria''s Library Project', 'Maria Silva', 16, 'Brazil', 'Education', 'At just 16, Maria built a mobile library serving 500+ children in rural Brazil. She collected donations and transformed an old bus into a traveling education hub that brings books and learning opportunities to remote villages.', '📚', 1),
('Ahmed''s Clean Ocean Initiative', 'Ahmed Hassan', 17, 'Egypt', 'Environment', 'Ahmed, 17, organized 50+ beach cleanups in Egypt, removing over 10 tons of plastic waste. His youth volunteer network now operates in 15 coastal cities, teaching environmental awareness to thousands of young people.', '♻️', 2),
('Lily''s Art for Mental Health', 'Lily Chen', 15, 'Canada', 'Mental Health', 'Canadian artist Lily, 15, uses her artwork to break the stigma around youth mental health. Her online gallery and workshops have reached over 10,000 teens, creating safe spaces for expression and healing.', '🎨', 3);

-- 5. Admin Users Table (for backoffice authentication)
CREATE TABLE admin_users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'admin', -- 'admin', 'moderator', 'editor'
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Note: In production, hash passwords properly!
-- For now, you'll use Supabase Auth instead of this table

-- 6. Enable Row Level Security (RLS)
ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE featured_stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- 7. Create Policies (Public read access, authenticated write access)

-- Site Content: Everyone can read, only authenticated users can update
CREATE POLICY "Allow public read access on site_content"
    ON site_content FOR SELECT
    USING (true);

CREATE POLICY "Allow authenticated users to update site_content"
    ON site_content FOR UPDATE
    USING (auth.role() = 'authenticated');

-- Members: Public can insert (registration), authenticated can read/update
CREATE POLICY "Allow public insert on members"
    ON members FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Allow authenticated read on members"
    ON members FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated update on members"
    ON members FOR UPDATE
    USING (auth.role() = 'authenticated');

-- Projects: Public can insert (submissions), authenticated can read/update
CREATE POLICY "Allow public insert on projects"
    ON projects FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Allow authenticated read on projects"
    ON projects FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated update on projects"
    ON projects FOR UPDATE
    USING (auth.role() = 'authenticated');

-- Featured Stories: Everyone can read, authenticated can manage
CREATE POLICY "Allow public read access on featured_stories"
    ON featured_stories FOR SELECT
    USING (true);

CREATE POLICY "Allow authenticated users to manage featured_stories"
    ON featured_stories FOR ALL
    USING (auth.role() = 'authenticated');

-- 8. Create function to update timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 9. Create trigger for site_content
CREATE TRIGGER update_site_content_timestamp
    BEFORE UPDATE ON site_content
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- 10. Audit/History Tracking System
-- This table tracks all changes to important data

CREATE TABLE audit_log (
    id BIGSERIAL PRIMARY KEY,
    table_name VARCHAR(100) NOT NULL,
    record_id BIGINT NOT NULL,
    operation VARCHAR(10) NOT NULL, -- 'INSERT', 'UPDATE', 'DELETE'
    old_data JSONB,
    new_data JSONB,
    changed_by VARCHAR(255), -- email or username of who made the change
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_audit_log_table_record ON audit_log(table_name, record_id);
CREATE INDEX idx_audit_log_changed_at ON audit_log(changed_at DESC);

-- Enable RLS on audit_log
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Only authenticated users can read audit logs
CREATE POLICY "Allow authenticated read on audit_log"
    ON audit_log FOR SELECT
    USING (auth.role() = 'authenticated');

-- 11. Create audit trigger function
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
DECLARE
    user_email TEXT;
BEGIN
    -- Try to get the current user's email
    user_email := COALESCE(
        current_setting('request.jwt.claims', true)::json->>'email',
        'system'
    );

    IF (TG_OP = 'DELETE') THEN
        INSERT INTO audit_log (table_name, record_id, operation, old_data, new_data, changed_by)
        VALUES (TG_TABLE_NAME, OLD.id, 'DELETE', row_to_json(OLD), NULL, user_email);
        RETURN OLD;
    ELSIF (TG_OP = 'UPDATE') THEN
        INSERT INTO audit_log (table_name, record_id, operation, old_data, new_data, changed_by)
        VALUES (TG_TABLE_NAME, NEW.id, 'UPDATE', row_to_json(OLD), row_to_json(NEW), user_email);
        RETURN NEW;
    ELSIF (TG_OP = 'INSERT') THEN
        INSERT INTO audit_log (table_name, record_id, operation, old_data, new_data, changed_by)
        VALUES (TG_TABLE_NAME, NEW.id, 'INSERT', NULL, row_to_json(NEW), user_email);
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- 12. Attach audit triggers to tables

-- Audit site_content changes
CREATE TRIGGER audit_site_content
    AFTER INSERT OR UPDATE OR DELETE ON site_content
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Audit members changes
CREATE TRIGGER audit_members
    AFTER INSERT OR UPDATE OR DELETE ON members
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Audit projects changes
CREATE TRIGGER audit_projects
    AFTER INSERT OR UPDATE OR DELETE ON projects
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Audit featured_stories changes
CREATE TRIGGER audit_featured_stories
    AFTER INSERT OR UPDATE OR DELETE ON featured_stories
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Done! Your database is ready with audit tracking.
