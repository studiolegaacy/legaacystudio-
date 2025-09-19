-- ========================================
-- AJOUT DE LA TABLE availability_templates SEULEMENT
-- ========================================

-- Créer la table availability_templates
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

-- Activer RLS
ALTER TABLE public.availability_templates ENABLE ROW LEVEL SECURITY;

-- Politique RLS simple
CREATE POLICY "Allow all for authenticated users" ON public.availability_templates 
    FOR ALL USING (auth.role() = 'authenticated');

-- Insérer des modèles d'exemple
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
-- TERMINÉ ! 🎉
-- ========================================
