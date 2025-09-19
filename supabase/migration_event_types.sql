-- Migration: Add event_types table for Calendly-like scheduling
-- Date: 2025-01-20
-- Description: Create event types table for managing different session types with durations, buffers, and engineer assignments

-- Create event_types table
CREATE TABLE IF NOT EXISTS public.event_types (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    duration_minutes INTEGER NOT NULL CHECK (duration_minutes >= 30), -- minimum 30 minutes
    buffer_before_minutes INTEGER DEFAULT 0,
    buffer_after_minutes INTEGER DEFAULT 15,
    price_cents INTEGER DEFAULT 0, -- 0 = free, otherwise in cents
    color_hex TEXT DEFAULT '#E22121',
    is_active BOOLEAN DEFAULT true,
    engineers_allowed UUID[] DEFAULT '{}', -- array of engineer IDs
    min_notice_hours INTEGER DEFAULT 12, -- minimum notice required (hours)
    max_booking_days INTEGER DEFAULT 30, -- maximum days in advance
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_event_types_active ON public.event_types(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_event_types_engineers ON public.event_types USING GIN(engineers_allowed);

-- Enable RLS
ALTER TABLE public.event_types ENABLE ROW LEVEL SECURITY;

-- RLS Policies for event_types
CREATE POLICY "Authenticated users can read event types" ON public.event_types
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Admins and managers can manage event types" ON public.event_types
    FOR ALL USING (public.has_role(ARRAY['admin', 'manager']));

-- Insert default event types
INSERT INTO public.event_types (name, description, duration_minutes, buffer_before_minutes, buffer_after_minutes, price_cents, color_hex, min_notice_hours, max_booking_days) VALUES
    ('Session 2h', 'Session d''enregistrement standard', 120, 0, 15, 7000, '#E22121', 12, 30),
    ('Mix 3h', 'Session de mixage', 180, 0, 15, 10500, '#10B981', 24, 30),
    ('Mastering 2h', 'Session de mastering', 120, 0, 15, 8000, '#3B82F6', 24, 30),
    ('Session 1h', 'Session courte', 60, 0, 15, 3500, '#F59E0B', 6, 14),
    ('Consultation 30min', 'Consultation rapide', 30, 0, 15, 0, '#8B5CF6', 2, 7)
ON CONFLICT DO NOTHING;

-- Add comments for documentation
COMMENT ON TABLE public.event_types IS 'Event types for Calendly-like scheduling system';
COMMENT ON COLUMN public.event_types.duration_minutes IS 'Duration in minutes (minimum 30)';
COMMENT ON COLUMN public.event_types.buffer_before_minutes IS 'Buffer time before event starts';
COMMENT ON COLUMN public.event_types.buffer_after_minutes IS 'Buffer time after event ends';
COMMENT ON COLUMN public.event_types.price_cents IS 'Price in cents (0 = free)';
COMMENT ON COLUMN public.event_types.engineers_allowed IS 'Array of engineer IDs who can handle this event type';
COMMENT ON COLUMN public.event_types.min_notice_hours IS 'Minimum notice required in hours';
COMMENT ON COLUMN public.event_types.max_booking_days IS 'Maximum days in advance for booking';
