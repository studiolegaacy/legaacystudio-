-- ========================================
-- LEEGACY STUDIO - COMPLETE SUPABASE SETUP
-- ========================================

-- 1. Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    full_name TEXT,
    role TEXT NOT NULL DEFAULT 'staff' CHECK (role IN ('admin', 'manager', 'staff')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create engineers table
CREATE TABLE IF NOT EXISTS public.engineers (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Create engineer_availabilities table (minimum 2h slots)
CREATE TABLE IF NOT EXISTS public.engineer_availabilities (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    engineer_id UUID REFERENCES public.engineers(id) ON DELETE CASCADE,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT check_minimum_2h CHECK (end_time - start_time >= INTERVAL '2 hours')
);

-- 5. Create availability_templates table
CREATE TABLE IF NOT EXISTS public.availability_templates (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    engineer_id UUID REFERENCES public.engineers(id) ON DELETE CASCADE,
    day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6), -- 0 = dimanche, 6 = samedi
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_recurring BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT check_time_order CHECK (end_time > start_time)
);

-- 6. Create bookings table
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    client_name TEXT NOT NULL,
    client_email TEXT,
    client_phone TEXT,
    engineer_id UUID REFERENCES public.engineers(id) ON DELETE SET NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Create payments table
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
    stripe_payment_intent_id TEXT UNIQUE,
    amount INTEGER NOT NULL, -- in cents
    currency TEXT DEFAULT 'eur',
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'succeeded', 'failed', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. Create announcements table
CREATE TABLE IF NOT EXISTS public.announcements (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. Create studio_settings table (singleton)
CREATE TABLE IF NOT EXISTS public.studio_settings (
    id INTEGER PRIMARY KEY DEFAULT 1,
    studio_name TEXT NOT NULL DEFAULT 'LEEGACY STUDIO',
    address TEXT,
    phone TEXT,
    email TEXT,
    website TEXT,
    opening_hours JSONB,
    timezone TEXT DEFAULT 'Europe/Paris',
    currency TEXT DEFAULT 'EUR',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT singleton_check CHECK (id = 1)
);

-- 10. Create app_users view
CREATE OR REPLACE VIEW public.app_users AS
SELECT 
    u.id,
    u.email,
    u.created_at,
    p.full_name,
    p.role,
    p.updated_at
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id;

-- 11. Create has_role function
CREATE OR REPLACE FUNCTION public.has_role(roles text[])
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 
        FROM public.profiles 
        WHERE id = auth.uid() 
        AND role = ANY(roles)
    );
END;
$$;

-- 12. Create booking overlap trigger function
CREATE OR REPLACE FUNCTION public.check_booking_overlap()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF EXISTS (
        SELECT 1 
        FROM public.bookings 
        WHERE engineer_id = NEW.engineer_id
        AND id != COALESCE(NEW.id, uuid_generate_v4())
        AND status IN ('pending', 'confirmed')
        AND (
            (start_time < NEW.end_time AND end_time > NEW.start_time)
        )
    ) THEN
        RAISE EXCEPTION 'Booking overlaps with existing booking for this engineer';
    END IF;
    RETURN NEW;
END;
$$;

-- 13. Create trigger for booking overlap
DROP TRIGGER IF EXISTS booking_overlap_trigger ON public.bookings;
CREATE TRIGGER booking_overlap_trigger
    BEFORE INSERT OR UPDATE ON public.bookings
    FOR EACH ROW
    EXECUTE FUNCTION public.check_booking_overlap();

-- 14. Create legacy_kpis function
CREATE OR REPLACE FUNCTION public.legacy_kpis(start_ts timestamp, end_ts timestamp)
RETURNS TABLE (
    total_bookings bigint,
    total_revenue numeric,
    completed_bookings bigint,
    cancelled_bookings bigint,
    avg_session_duration numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*) as total_bookings,
        COALESCE(SUM(p.amount), 0) / 100.0 as total_revenue,
        COUNT(*) FILTER (WHERE b.status = 'completed') as completed_bookings,
        COUNT(*) FILTER (WHERE b.status = 'cancelled') as cancelled_bookings,
        COALESCE(AVG(EXTRACT(EPOCH FROM (b.end_time - b.start_time)) / 3600), 0) as avg_session_duration
    FROM public.bookings b
    LEFT JOIN public.payments p ON b.id = p.booking_id
    WHERE b.created_at >= start_ts 
    AND b.created_at <= end_ts;
END;
$$;

-- 15. Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.engineers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.engineer_availabilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.availability_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.studio_settings ENABLE ROW LEVEL SECURITY;

-- 16. RLS Policies for profiles
CREATE POLICY "Users can read own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins and managers can list profiles" ON public.profiles
    FOR SELECT USING (public.has_role(ARRAY['admin', 'manager']));

-- 17. RLS Policies for engineers
CREATE POLICY "Authenticated users can read engineers" ON public.engineers
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Admins and managers can manage engineers" ON public.engineers
    FOR ALL USING (public.has_role(ARRAY['admin', 'manager']));

-- 18. RLS Policies for engineer_availabilities
CREATE POLICY "Authenticated users can read availabilities" ON public.engineer_availabilities
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Admins and managers can manage availabilities" ON public.engineer_availabilities
    FOR ALL USING (public.has_role(ARRAY['admin', 'manager']));

-- 19. RLS Policies for availability_templates
CREATE POLICY "Authenticated users can read templates" ON public.availability_templates
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Admins and managers can manage templates" ON public.availability_templates
    FOR ALL USING (public.has_role(ARRAY['admin', 'manager']));

-- 20. RLS Policies for bookings
CREATE POLICY "Authenticated users can read bookings" ON public.bookings
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Admins and managers can manage bookings" ON public.bookings
    FOR ALL USING (public.has_role(ARRAY['admin', 'manager']));

CREATE POLICY "Staff can update booking status" ON public.bookings
    FOR UPDATE USING (
        public.has_role(ARRAY['staff']) 
        AND status IN ('completed', 'cancelled')
    );

-- 21. RLS Policies for payments
CREATE POLICY "Authenticated users can read payments" ON public.payments
    FOR SELECT USING (auth.role() = 'authenticated');

-- 22. RLS Policies for announcements
CREATE POLICY "Authenticated users can read announcements" ON public.announcements
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Admins and managers can manage announcements" ON public.announcements
    FOR ALL USING (public.has_role(ARRAY['admin', 'manager']));

-- 23. RLS Policies for studio_settings
CREATE POLICY "Authenticated users can read settings" ON public.studio_settings
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Admins and managers can manage settings" ON public.studio_settings
    FOR ALL USING (public.has_role(ARRAY['admin', 'manager']));

-- 24. Insert default engineers
INSERT INTO public.engineers (name, email, phone, is_active) VALUES
    ('Ghost', 'ghost@leegacystudio.com', '+33 6 12 34 56 78', true),
    ('Bony', 'bony@leegacystudio.com', '+33 6 87 65 43 21', true),
    ('May', 'may@leegacystudio.com', '+33 6 98 76 54 32', true),
    ('Waza', 'waza@leegacystudio.com', '+33 6 11 22 33 44', true)
ON CONFLICT DO NOTHING;

-- 25. Insert default studio settings
INSERT INTO public.studio_settings (id, studio_name, address, phone, email, website, opening_hours) VALUES
(1, 'LEEGACY STUDIO', '123 Studio Street, Paris', '+33 1 23 45 67 89', 'contact@leegacystudio.com', 'https://leegacystudio.com', 
 '{"monday": "9:00-18:00", "tuesday": "9:00-18:00", "wednesday": "9:00-18:00", "thursday": "9:00-18:00", "friday": "9:00-18:00", "saturday": "10:00-16:00", "sunday": "closed"}')
ON CONFLICT (id) DO NOTHING;

-- 26. Insert availability templates
INSERT INTO public.availability_templates (engineer_id, day_of_week, start_time, end_time, is_recurring) VALUES
    ((SELECT id FROM public.engineers WHERE name = 'Ghost'), 1, '09:00', '17:00', true), -- Lundi
    ((SELECT id FROM public.engineers WHERE name = 'Ghost'), 2, '09:00', '17:00', true), -- Mardi
    ((SELECT id FROM public.engineers WHERE name = 'Ghost'), 3, '09:00', '17:00', true), -- Mercredi
    ((SELECT id FROM public.engineers WHERE name = 'Ghost'), 4, '09:00', '17:00', true), -- Jeudi
    ((SELECT id FROM public.engineers WHERE name = 'Ghost'), 5, '09:00', '17:00', true), -- Vendredi
    
    ((SELECT id FROM public.engineers WHERE name = 'Bony'), 1, '10:00', '18:00', true), -- Lundi
    ((SELECT id FROM public.engineers WHERE name = 'Bony'), 2, '10:00', '18:00', true), -- Mardi
    ((SELECT id FROM public.engineers WHERE name = 'Bony'), 3, '10:00', '18:00', true), -- Mercredi
    ((SELECT id FROM public.engineers WHERE name = 'Bony'), 4, '10:00', '18:00', true), -- Jeudi
    ((SELECT id FROM public.engineers WHERE name = 'Bony'), 5, '10:00', '18:00', true), -- Vendredi
    
    ((SELECT id FROM public.engineers WHERE name = 'May'), 1, '14:00', '22:00', true), -- Lundi
    ((SELECT id FROM public.engineers WHERE name = 'May'), 2, '14:00', '22:00', true), -- Mardi
    ((SELECT id FROM public.engineers WHERE name = 'May'), 3, '14:00', '22:00', true), -- Mercredi
    ((SELECT id FROM public.engineers WHERE name = 'May'), 4, '14:00', '22:00', true), -- Jeudi
    ((SELECT id FROM public.engineers WHERE name = 'May'), 5, '14:00', '22:00', true), -- Vendredi
    
    ((SELECT id FROM public.engineers WHERE name = 'Waza'), 1, '08:00', '16:00', true), -- Lundi
    ((SELECT id FROM public.engineers WHERE name = 'Waza'), 2, '08:00', '16:00', true), -- Mardi
    ((SELECT id FROM public.engineers WHERE name = 'Waza'), 3, '08:00', '16:00', true), -- Mercredi
    ((SELECT id FROM public.engineers WHERE name = 'Waza'), 4, '08:00', '16:00', true), -- Jeudi
    ((SELECT id FROM public.engineers WHERE name = 'Waza'), 5, '08:00', '16:00', true)  -- Vendredi
ON CONFLICT DO NOTHING;

-- ========================================
-- SETUP COMPLET ! 🎉
-- ========================================