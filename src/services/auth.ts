import type { Profile } from '../types';
import { errorMessage, requireSupabase } from './supabase';

export function friendlyAuthError(error: unknown, fallback: string): string {
  const message = errorMessage(error);
  const lower = message.toLowerCase();

  if (lower.includes('email rate limit exceeded') || lower.includes('over_email_send_rate_limit')) {
    return 'Too many email requests were sent. Please wait a few minutes and try again.';
  }
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Your email is not confirmed yet. Please use the confirmation link sent to your inbox, then sign in.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'An account with this email already exists. Please sign in instead.';
  }
  if (lower.includes('password should be at least')) {
    return 'Password must be at least 6 characters.';
  }
  if (lower.includes('signup is disabled')) {
    return 'New registrations are currently unavailable.';
  }
  return message || fallback;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const client = requireSupabase();
  const { data, error } = await client.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw new Error(errorMessage(error));
  return (data as Profile | null) ?? null;
}

export async function updateProfile(
  userId: string,
  updates: { full_name?: string; phone?: string | null }
): Promise<Profile> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select('*')
    .single();
  if (error) throw new Error(errorMessage(error));
  return data as Profile;
}

export async function setProfileRole(userId: string, role: 'customer' | 'owner'): Promise<Profile> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('profiles')
    .update({ role })
    .eq('id', userId)
    .select('*')
    .single();
  if (error) throw new Error(friendlyAuthError(error, 'Could not update the account role.'));
  return data as Profile;
}

export async function signIn(email: string, password: string): Promise<Profile> {
  const client = requireSupabase();
  const { data, error } = await client.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw new Error(friendlyAuthError(error, 'Login failed. Please try again.'));
  if (!data.user) throw new Error('Login failed. Please try again.');
  const profile = await getProfile(data.user.id);
  if (!profile) throw new Error('Account profile could not be loaded. Please contact the owner.');
  return profile;
}

export async function signUp(input: {
  email: string;
  password: string;
  full_name: string;
  phone: string;
}): Promise<{ profile: Profile; needsEmailConfirmation: boolean }> {
  const client = requireSupabase();
  const { data, error } = await client.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      data: { full_name: input.full_name.trim(), phone: input.phone.replace(/[^\d]/g, '').slice(-10) },
    },
  });
  if (error) throw new Error(friendlyAuthError(error, 'Could not create your account. Please try again.'));
  if (!data.user) throw new Error('Registration could not be completed. Please try again.');

  const needsEmailConfirmation = !data.session;
  // When email confirmation is enabled, there is no authenticated session yet,
  // so the profile row may not be readable by the anon client. Return a fallback.
  let profile: Profile | null = null;
  if (!needsEmailConfirmation) {
    profile = await getProfile(data.user.id);
  }
  return {
    profile: profile ?? {
      id: data.user.id,
      full_name: input.full_name.trim(),
      email: data.user.email ?? input.email,
      phone: input.phone,
      role: 'customer',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    needsEmailConfirmation,
  };
}

export async function signOut(): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.auth.signOut();
  if (error) throw new Error(errorMessage(error));
}

export async function requestPasswordReset(email: string, redirectTo: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.auth.resetPasswordForEmail(email.trim(), { redirectTo });
  if (error) throw new Error(friendlyAuthError(error, 'Could not send the password reset email. Please try again.'));
}

export async function updatePassword(password: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.auth.updateUser({ password });
  if (error) throw new Error(friendlyAuthError(error, 'Could not update your password. Please try again.'));
}
