import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  realtime: {
    worker: true, 
  }
});

export interface Profile {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  profile_song_url: string | null;
  ghost_mode: boolean;
  privacy_messages: string;
  privacy_calls: string;
  created_at: string;
  is_verified?: boolean;
  banner_url?: string | null;
  profile_music?: any[] | null;
  leaf_balance?: number;
  has_studio_access?: boolean;
  studio_song?: any | null;
  flc_balance?: number;
  flc_custom_text?: string;
  is_flc_public?: boolean;
  notifications_enabled?: boolean;
}

export interface Call {
  id: string;
  chat_id: string;
  caller_id: string;
  receiver_id: string;
  status: 'pending' | 'accepted' | 'declined' | 'ended' | 'missed';
  call_type: 'audio' | 'video';
  created_at: string;
  ended_at: string | null;
}
