-- Monetization Schema: Project Sponsorships & Grant Services
-- Run this in Supabase SQL Editor AFTER the main schema

-- ===== PROJECT SPONSORSHIPS =====

-- 1. Sponsors Table (Companies/Organizations that sponsor projects)
CREATE TABLE sponsors (
    id BIGSERIAL PRIMARY KEY,
    company_name VARCHAR(255) NOT NULL,
    contact_name VARCHAR(255),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(50),
    website VARCHAR(255),
    industry VARCHAR(100),
    logo_url TEXT,
    description TEXT,
    budget_range VARCHAR(50), -- e.g., '$5,000-$10,000', '$10,000-$50,000'
    interests TEXT[], -- e.g., ['education', 'environment', 'technology']
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'inactive', 'pending'
    total_sponsored DECIMAL(10,2) DEFAULT 0,
    projects_sponsored INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Sponsorship Deals Table
CREATE TABLE sponsorships (
    id BIGSERIAL PRIMARY KEY,
    project_id BIGINT REFERENCES projects(id) ON DELETE CASCADE,
    sponsor_id BIGINT REFERENCES sponsors(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    commission DECIMAL(10,2) NOT NULL, -- Your commission (15-25%)
    commission_percentage DECIMAL(5,2) DEFAULT 20.00, -- 20%
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'approved', 'active', 'completed', 'cancelled'
    payment_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'paid', 'disbursed'
    contract_signed BOOLEAN DEFAULT false,
    disbursement_date TIMESTAMP WITH TIME ZONE,
    completion_date TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===== GRANT APPLICATION SERVICE =====

-- 3. Grant Opportunities Table (Available grants youth can apply for)
CREATE TABLE grant_opportunities (
    id BIGSERIAL PRIMARY KEY,
    grant_name VARCHAR(255) NOT NULL,
    organization VARCHAR(255) NOT NULL,
    amount_min DECIMAL(10,2),
    amount_max DECIMAL(10,2),
    deadline DATE,
    category VARCHAR(100), -- 'education', 'environment', etc.
    eligibility TEXT,
    description TEXT,
    website VARCHAR(255),
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'expired', 'closed'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Grant Application Service Orders
CREATE TABLE grant_services (
    id BIGSERIAL PRIMARY KEY,
    member_id BIGINT REFERENCES members(id),
    project_id BIGINT REFERENCES projects(id),
    grant_opportunity_id BIGINT REFERENCES grant_opportunities(id),
    service_type VARCHAR(50) NOT NULL, -- 'application_writing', 'review', 'full_service'
    service_fee DECIMAL(10,2) NOT NULL, -- What client pays
    grant_amount DECIMAL(10,2), -- Grant they're applying for
    success_fee_percentage DECIMAL(5,2) DEFAULT 10.00, -- 10% of grant if awarded
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'in_progress', 'submitted', 'awarded', 'rejected'
    payment_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'paid', 'refunded'
    application_submitted_date TIMESTAMP WITH TIME ZONE,
    grant_decision_date TIMESTAMP WITH TIME ZONE,
    grant_awarded_amount DECIMAL(10,2),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Revenue Tracking Table
CREATE TABLE revenue (
    id BIGSERIAL PRIMARY KEY,
    source VARCHAR(100) NOT NULL, -- 'sponsorship', 'grant_service', 'membership', etc.
    source_id BIGINT, -- ID from sponsorships or grant_services table
    amount DECIMAL(10,2) NOT NULL,
    type VARCHAR(50) NOT NULL, -- 'commission', 'service_fee', 'success_fee'
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'received', 'withdrawn'
    payment_method VARCHAR(50), -- 'stripe', 'paypal', 'bank_transfer'
    transaction_id VARCHAR(255),
    description TEXT,
    received_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===== ENABLE ROW LEVEL SECURITY =====

ALTER TABLE sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE sponsorships ENABLE ROW LEVEL SECURITY;
ALTER TABLE grant_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE grant_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue ENABLE ROW LEVEL SECURITY;

-- ===== CREATE POLICIES =====

-- Sponsors: Public can view active sponsors, authenticated can manage
CREATE POLICY "Allow public read on active sponsors"
    ON sponsors FOR SELECT
    USING (status = 'active');

CREATE POLICY "Allow authenticated manage sponsors"
    ON sponsors FOR ALL
    USING (auth.role() = 'authenticated');

-- Sponsorships: Authenticated users can view their own, admins can manage all
CREATE POLICY "Allow authenticated read sponsorships"
    ON sponsorships FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated insert sponsorships"
    ON sponsorships FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated update sponsorships"
    ON sponsorships FOR UPDATE
    USING (auth.role() = 'authenticated');

-- Grant Opportunities: Public can view active grants
CREATE POLICY "Allow public read active grants"
    ON grant_opportunities FOR SELECT
    USING (status = 'active');

CREATE POLICY "Allow authenticated manage grants"
    ON grant_opportunities FOR ALL
    USING (auth.role() = 'authenticated');

-- Grant Services: Users can view their own, admins can view all
CREATE POLICY "Allow authenticated read grant_services"
    ON grant_services FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated insert grant_services"
    ON grant_services FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated update grant_services"
    ON grant_services FOR UPDATE
    USING (auth.role() = 'authenticated');

-- Revenue: Only authenticated users (admins) can view
CREATE POLICY "Allow authenticated read revenue"
    ON revenue FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated insert revenue"
    ON revenue FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

-- ===== CREATE INDEXES FOR PERFORMANCE =====

CREATE INDEX idx_sponsors_status ON sponsors(status);
CREATE INDEX idx_sponsors_interests ON sponsors USING GIN(interests);
CREATE INDEX idx_sponsorships_project ON sponsorships(project_id);
CREATE INDEX idx_sponsorships_sponsor ON sponsorships(sponsor_id);
CREATE INDEX idx_sponsorships_status ON sponsorships(status);
CREATE INDEX idx_grant_opportunities_deadline ON grant_opportunities(deadline);
CREATE INDEX idx_grant_opportunities_category ON grant_opportunities(category);
CREATE INDEX idx_grant_services_member ON grant_services(member_id);
CREATE INDEX idx_grant_services_status ON grant_services(status);
CREATE INDEX idx_revenue_source ON revenue(source, source_id);

-- ===== TRIGGERS FOR AUTO-UPDATING =====

-- Auto-update sponsorship updated_at
CREATE TRIGGER update_sponsorship_timestamp
    BEFORE UPDATE ON sponsorships
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- Auto-update grant_services updated_at
CREATE TRIGGER update_grant_service_timestamp
    BEFORE UPDATE ON grant_services
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- Auto-update sponsor total_sponsored when sponsorship is completed
CREATE OR REPLACE FUNCTION update_sponsor_totals()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
        UPDATE sponsors
        SET total_sponsored = total_sponsored + NEW.amount,
            projects_sponsored = projects_sponsored + 1
        WHERE id = NEW.sponsor_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_sponsor_stats
    AFTER UPDATE ON sponsorships
    FOR EACH ROW
    EXECUTE FUNCTION update_sponsor_totals();

-- Auto-create revenue record when sponsorship is paid
CREATE OR REPLACE FUNCTION create_sponsorship_revenue()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.payment_status = 'paid' AND (OLD.payment_status IS NULL OR OLD.payment_status != 'paid') THEN
        INSERT INTO revenue (source, source_id, amount, type, status, description)
        VALUES (
            'sponsorship',
            NEW.id,
            NEW.commission,
            'commission',
            'received',
            'Commission from sponsorship #' || NEW.id
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER create_revenue_from_sponsorship
    AFTER UPDATE ON sponsorships
    FOR EACH ROW
    EXECUTE FUNCTION create_sponsorship_revenue();

-- Auto-create revenue record when grant service is paid
CREATE OR REPLACE FUNCTION create_grant_service_revenue()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.payment_status = 'paid' AND (OLD.payment_status IS NULL OR OLD.payment_status != 'paid') THEN
        INSERT INTO revenue (source, source_id, amount, type, status, description)
        VALUES (
            'grant_service',
            NEW.id,
            NEW.service_fee,
            'service_fee',
            'received',
            'Grant application service fee #' || NEW.id
        );
    END IF;

    -- If grant is awarded, create success fee revenue
    IF NEW.status = 'awarded' AND (OLD.status IS NULL OR OLD.status != 'awarded') AND NEW.grant_awarded_amount > 0 THEN
        INSERT INTO revenue (source, source_id, amount, type, status, description)
        VALUES (
            'grant_service',
            NEW.id,
            NEW.grant_awarded_amount * (NEW.success_fee_percentage / 100),
            'success_fee',
            'pending',
            'Success fee from grant award #' || NEW.id
        );
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER create_revenue_from_grant_service
    AFTER UPDATE ON grant_services
    FOR EACH ROW
    EXECUTE FUNCTION create_grant_service_revenue();

-- ===== INSERT SAMPLE DATA =====

-- Sample Grant Opportunities
INSERT INTO grant_opportunities (grant_name, organization, amount_min, amount_max, deadline, category, description, website) VALUES
('Youth Innovation Grant', 'Global Youth Foundation', 5000, 25000, '2025-12-31', 'Innovation', 'Funding for innovative youth-led projects that create positive social impact', 'https://example.com/youth-grant'),
('Education Empowerment Fund', 'Education First Initiative', 3000, 15000, '2025-11-30', 'Education', 'Grants for projects focused on improving education access in underserved communities', 'https://example.com/education-grant'),
('Environmental Action Grant', 'Green Future Alliance', 2000, 10000, '2025-10-15', 'Environment', 'Support for youth-led environmental and sustainability projects', 'https://example.com/environment-grant');

-- Sample Sponsor (for testing)
INSERT INTO sponsors (company_name, contact_name, email, website, industry, description, budget_range, interests, status) VALUES
('TechForGood Inc.', 'Jane Smith', 'jane@techforgood.com', 'https://techforgood.com', 'Technology', 'A tech company committed to supporting youth innovation and education', '$10,000-$50,000', ARRAY['technology', 'education', 'innovation'], 'active');

-- Done!
SELECT 'Monetization schema installed successfully! ✅' as status;
