-- ========================================
-- LEEGACY STUDIO - SETUP MINIMAL SUPABASE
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

-- 4. Create engineer_availabilities table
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
    day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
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
    amount INTEGER NOT NULL,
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

-- 9. Create studio_settings table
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

-- 12. Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.engineers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.engineer_availabilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.availability_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.studio_settings ENABLE ROW LEVEL SECURITY;

-- 13. RLS Policies (simplified for now)
CREATE POLICY "Allow all for authenticated users" ON public.engineers FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all for authenticated users" ON public.engineer_availabilities FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all for authenticated users" ON public.availability_templates FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all for authenticated users" ON public.bookings FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all for authenticated users" ON public.payments FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all for authenticated users" ON public.announcements FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all for authenticated users" ON public.studio_settings FOR ALL USING (auth.role() = 'authenticated');

-- 14. Insert default engineers
INSERT INTO public.engineers (name, email, phone, is_active) VALUES
    ('Ghost', 'ghost@leegacystudio.com', '+33 6 12 34 56 78', true),
    ('Bony', 'bony@leegacystudio.com', '+33 6 87 65 43 21', true),
    ('May', 'may@leegacystudio.com', '+33 6 98 76 54 32', true),
    ('Waza', 'waza@leegacystudio.com', '+33 6 11 22 33 44', true);

-- 15. Insert default studio settings
INSERT INTO public.studio_settings (id, studio_name, address, phone, email, website, opening_hours) VALUES
(1, 'LEEGACY STUDIO', '123 Studio Street, Paris', '+33 1 23 45 67 89', 'contact@leegacystudio.com', 'https://leegacystudio.com', 
 '{"monday": "9:00-18:00", "tuesday": "9:00-18:00", "wednesday": "9:00-18:00", "thursday": "9:00-18:00", "friday": "9:00-18:00", "saturday": "10:00-16:00", "sunday": "closed"}');

-- 16. Insert availability templates
INSERT INTO public.availability_templates (engineer_id, day_of_week, start_time, end_time, is_recurring) VALUES
    ((SELECT id FROM public.engineers WHERE name = 'Ghost'), 1, '09:00', '17:00', true),
    ((SELECT id FROM public.engineers WHERE name = 'Ghost'), 2, '09:00', '17:00', true),
    ((SELECT id FROM public.engineers WHERE name = 'Ghost'), 3, '09:00', '17:00', true),
    ((SELECT id FROM public.engineers WHERE name = 'Ghost'), 4, '09:00', '17:00', true),
    ((SELECT id FROM public.engineers WHERE name = 'Ghost'), 5, '09:00', '17:00', true),
    
    ((SELECT id FROM public.engineers WHERE name = 'Bony'), 1, '10:00', '18:00', true),
    ((SELECT id FROM public.engineers WHERE name = 'Bony'), 2, '10:00', '18:00', true),
    ((SELECT id FROM public.engineers WHERE name = 'Bony'), 3, '10:00', '18:00', true),
    ((SELECT id FROM public.engineers WHERE name = 'Bony'), 4, '10:00', '18:00', true),
    ((SELECT id FROM public.engineers WHERE name = 'Bony'), 5, '10:00', '18:00', true),
    
    ((SELECT id FROM public.engineers WHERE name = 'May'), 1, '14:00', '22:00', true),
    ((SELECT id FROM public.engineers WHERE name = 'May'), 2, '14:00', '22:00', true),
    ((SELECT id FROM public.engineers WHERE name = 'May'), 3, '14:00', '22:00', true),
    ((SELECT id FROM public.engineers WHERE name = 'May'), 4, '14:00', '22:00', true),
    ((SELECT id FROM public.engineers WHERE name = 'May'), 5, '14:00', '22:00', true),
    
    ((SELECT id FROM public.engineers WHERE name = 'Waza'), 1, '08:00', '16:00', true),
    ((SELECT id FROM public.engineers WHERE name = 'Waza'), 2, '08:00', '16:00', true),
    ((SELECT id FROM public.engineers WHERE name = 'Waza'), 3, '08:00', '16:00', true),
    ((SELECT id FROM public.engineers WHERE name = 'Waza'), 4, '08:00', '16:00', true),
    ((SELECT id FROM public.engineers WHERE name = 'Waza'), 5, '08:00', '16:00', true);

-- ========================================
-- SETUP TERMINÉ ! 🎉
-- ========================================
