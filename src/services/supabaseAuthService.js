import API_URL from '../config';
import { supabase } from '../supabaseClient';

const USE_SUPABASE_AUTH_ONLY = process.env.REACT_APP_SUPABASE_AUTH_ONLY === 'true';

const mapSupabaseUser = (user) => {
  if (!user) {
    return {
      name: 'Usuário',
      role: 'Membro'
    };
  }

  const fallbackName = user.email ? user.email.split('@')[0] : 'Usuário';

  return {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.name || user.user_metadata?.full_name || fallbackName,
    role: user.user_metadata?.role || 'Membro'
  };
};

const buildSupabaseAuthPayload = (session) => ({
  token: session.access_token,
  user: mapSupabaseUser(session.user)
});

const exchangeSupabaseToken = async (accessToken) => {
  const response = await fetch(`${API_URL}/auth/supabase`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ accessToken })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Falha ao validar sessão Supabase');
  }

  return data;
};

export const signInWithSupabase = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    throw new Error(error.message);
  }

  if (!data.session?.access_token) {
    throw new Error('Sessão não retornada pelo Supabase');
  }

  if (USE_SUPABASE_AUTH_ONLY) {
    return buildSupabaseAuthPayload(data.session);
  }

  return exchangeSupabaseToken(data.session.access_token);
};

export const signUpWithSupabase = async ({ name, email, password, role }) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
        role
      }
    }
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const syncSupabaseSession = async () => {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw new Error(error.message);
  }

  if (!data.session?.access_token) {
    return null;
  }

  if (USE_SUPABASE_AUTH_ONLY) {
    return buildSupabaseAuthPayload(data.session);
  }

  return exchangeSupabaseToken(data.session.access_token);
};

export const signOutSupabase = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(error.message);
  }
};
