/**
 * Supabase Authentication Service
 * خدمة المصادقة باستخدام Supabase
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Get Supabase credentials from environment variables
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

let supabaseClient: SupabaseClient | null = null;

/**
 * Initialize Supabase client
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.warn('⚠️ Supabase credentials not configured. Using mock authentication.');
    return null;
  }

  if (!supabaseClient) {
    supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }

  return supabaseClient;
}

/**
 * Check if Supabase is configured
 */
export function isSupabaseConfigured(): boolean {
  return !!(SUPABASE_URL && SUPABASE_ANON_KEY);
}

/**
 * Sign up a new user
 */
export async function signUp(email: string, password: string, name?: string) {
  const supabase = getSupabaseClient();
  
  if (!supabase) {
    throw new Error('Supabase not configured');
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name: name || email.split('@')[0],
      },
    },
  });

  if (error) {
    throw error;
  }

  return data;
}

/**
 * Sign in a user
 */
export async function signIn(email: string, password: string) {
  const supabase = getSupabaseClient();
  
  if (!supabase) {
    throw new Error('Supabase not configured');
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw error;
  }

  return data;
}

/**
 * Sign out the current user
 */
export async function signOut() {
  const supabase = getSupabaseClient();
  
  if (!supabase) {
    return;
  }

  await supabase.auth.signOut();
}

/**
 * Get the current session
 */
export async function getSession() {
  const supabase = getSupabaseClient();
  
  if (!supabase) {
    return null;
  }

  const { data: { session }, error } = await supabase.auth.getSession();
  
  if (error) {
    console.error('Error getting session:', error);
    return null;
  }

  return session;
}

/**
 * Get the current user
 */
export async function getCurrentUser() {
  const supabase = getSupabaseClient();
  
  if (!supabase) {
    return null;
  }

  const { data: { user }, error } = await supabase.auth.getUser();
  
  if (error) {
    console.error('Error getting user:', error);
    return null;
  }

  return user;
}

/**
 * Listen to auth state changes
 */
export function onAuthStateChange(callback: (event: string, session: any) => void) {
  const supabase = getSupabaseClient();
  
  if (!supabase) {
    return () => {};
  }

  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });

  return () => {
    subscription.unsubscribe();
  };
}

/**
 * Check if user is admin (based on email or user metadata)
 */
export async function isAdminUser(email: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  
  if (!supabase) {
    // Fallback: check if email matches admin pattern
    return email === 'admin@maker-ai.com' || email.endsWith('@maker-ai.com');
  }

  try {
    // Check user metadata or a custom admin table
    const { data, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('email', email)
      .single();

    if (error || !data) {
      // Fallback: check user metadata
      const user = await getCurrentUser();
      return user?.user_metadata?.role === 'admin' || email.endsWith('@maker-ai.com');
    }

    return data.role === 'admin';
  } catch (error) {
    console.error('Error checking admin status:', error);
    return email.endsWith('@maker-ai.com');
  }
}



























