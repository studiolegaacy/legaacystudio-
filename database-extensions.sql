-- Additional tables for LEEGACY Studio Admin
-- Run this SQL in your Supabase SQL Editor

-- Create announcements table
CREATE TABLE IF NOT EXISTS announcements (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    pinned BOOLEAN DEFAULT FALSE,
    publish_to_mobile BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create studio_settings table (single row configuration)
CREATE TABLE IF NOT EXISTS studio_settings (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    name TEXT NOT NULL DEFAULT 'LEEGACY Studio',
    email TEXT,
    phone TEXT,
    address TEXT,
    opening_hours TEXT,
    cancellation_policy TEXT,
    accent_color TEXT DEFAULT '#e10a1a',
    logo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default studio settings if not exists
INSERT INTO studio_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- Create app_users view (combines auth.users with profiles)
CREATE OR REPLACE VIEW app_users AS
SELECT 
    u.id,
    u.email,
    p.full_name,
    p.role,
    u.created_at,
    u.last_sign_in_at
FROM auth.users u
LEFT JOIN profiles p ON u.id = p.id
ORDER BY u.created_at DESC;

-- Enable RLS on new tables
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE studio_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for announcements
CREATE POLICY "Admins can manage announcements" ON announcements
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.role IN ('admin', 'manager')
        )
    );

-- RLS Policies for studio_settings
CREATE POLICY "Admins can manage studio settings" ON studio_settings
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.role IN ('admin', 'manager')
        )
    );

-- RLS Policies for app_users view
CREATE POLICY "Admins can view app users" ON profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p 
            WHERE p.id = auth.uid() 
            AND p.role IN ('admin', 'manager')
        )
    );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_announcements_pinned ON announcements(pinned);
CREATE INDEX IF NOT EXISTS idx_announcements_created_at ON announcements(created_at);

-- Grant permissions
GRANT ALL ON announcements TO anon, authenticated;
GRANT ALL ON studio_settings TO anon, authenticated;
GRANT SELECT ON app_users TO anon, authenticated;






