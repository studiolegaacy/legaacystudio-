import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env.local file.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Server-side client with service role key for admin operations
export const supabaseAdmin = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)

// Types pour la base de données
export interface Profile {
  id: string
  full_name: string | null
  phone: string | null
  role: 'user' | 'admin'
  created_at: string
}

export interface Booking {
  id: string
  user_id: string
  start_time: string
  end_time: string
  hours: number
  amount_eur: number
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  customer_name: string | null
  customer_phone: string | null
  engineer_id?: string
  created_at: string
}

export interface Payment {
  id: string
  booking_id: string
  user_id: string
  stripe_payment_intent: string | null
  amount_eur: number
  status: 'pending' | 'succeeded' | 'failed' | 'cancelled' | 'requires_action'
  created_at: string
}

export interface Engineer {
  id: string
  name: string
  hourly_rate: number
  color: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Availability {
  id: string
  engineer_id: string
  start_time: string
  end_time: string
  day_of_week: number
  is_available: boolean
  created_at: string
  updated_at: string
}

export interface Announcement {
  id: string
  title: string
  body: string
  pinned: boolean
  publish_to_mobile: boolean
  created_at: string
  updated_at: string
}

export interface StudioSettings {
  id: number
  name: string
  email: string | null
  phone: string | null
  address: string | null
  opening_hours: string | null
  cancellation_policy: string | null
  accent_color: string
  logo_url: string | null
  created_at: string
  updated_at: string
}

export interface AppUser {
  id: string
  email: string
  full_name: string | null
  role: string | null
  created_at: string
  last_sign_in_at: string | null
}

