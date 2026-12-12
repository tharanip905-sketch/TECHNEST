import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const syncUserSessionData = useCallback(async (activeSession) => {
    if (!activeSession?.user || !supabase) {
      setIsAdmin(false);
      setUserProfile(null);
      return { admin: false, profile: null };
    }

    const userId = activeSession.user.id;
    const [{ data: adminRow, error: adminErr }, { data: profileRow }] = await Promise.all([
      supabase.from('admin_users').select('role').eq('user_id', userId).maybeSingle(),
      supabase.from('user_profiles').select('*').eq('user_id', userId).maybeSingle(),
    ]);

    const hasAdmin = !adminErr && adminRow?.role === 'admin';
    setIsAdmin(hasAdmin);

    let resolvedProfile = profileRow || null;
    if (!resolvedProfile) {
      const { data: inserted } = await supabase
        .from('user_profiles')
        .upsert(
          {
            user_id: userId,
            full_name: activeSession.user.user_metadata?.full_name || '',
            email: activeSession.user.email || '',
          },
          { onConflict: 'user_id' }
        )
        .select()
        .maybeSingle();
      resolvedProfile = inserted || null;
    }

    setUserProfile(resolvedProfile);
    return { admin: hasAdmin, profile: resolvedProfile };
  }, []);

  useEffect(() => {
    let mounted = true;

    async function init() {
      if (!isSupabaseConfigured || !supabase) {
        if (mounted) {
          setSession(null);
          setIsAdmin(false);
          setUserProfile(null);
          setLoading(false);
        }
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (!mounted) return;

      const currentSession = data?.session || null;
      setSession(currentSession);
      if (currentSession) {
        await syncUserSessionData(currentSession);
      } else {
        setIsAdmin(false);
        setUserProfile(null);
      }
      if (mounted) setLoading(false);
    }

    init();

    if (!isSupabaseConfigured || !supabase) {
      return () => {
        mounted = false;
      };
    }

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (!mounted) return;
      setSession(newSession);
      if (newSession) {
        await syncUserSessionData(newSession);
      } else {
        setIsAdmin(false);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, [syncUserSessionData]);

  const signUpUser = async ({ fullName, email, password, phone = '', academicLevel = 'Undergraduate' }) => {
    setAuthError('');
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        'Backend authentication is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env first.'
      );
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
        },
      },
    });

    if (error) {
      setAuthError(error.message);
      throw error;
    }

    if (data?.user && data?.session) {
      await supabase.from('user_profiles').upsert(
        {
          user_id: data.user.id,
          full_name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          academic_level: academicLevel,
        },
        { onConflict: 'user_id' }
      );
      await syncUserSessionData(data.session);
    }

    return data;
  };

  const signInUser = async (email, password) => {
    setAuthError('');
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        'Backend authentication is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env first.'
      );
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setAuthError(error.message);
      throw error;
    }

    const { profile } = await syncUserSessionData(data.session);
    if (profile && profile.is_active === false) {
      await supabase.auth.signOut();
      throw new Error('This account has been deactivated by an administrator.');
    }

    return data.session;
  };

  const signInAdmin = async (email, password) => {
    setAuthError('');
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        'Backend authentication is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env first.'
      );
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setAuthError(error.message);
      throw error;
    }

    const { admin } = await syncUserSessionData(data.session);
    if (!admin) {
      await supabase.auth.signOut();
      const roleErr = new Error(
        'Access denied: This account does not have an admin role in public.admin_users.'
      );
      setAuthError(roleErr.message);
      throw roleErr;
    }

    return data.session;
  };

  const updateUserProfile = async (updates) => {
    if (!session?.user || !supabase) {
      throw new Error('You must be signed in to update your profile.');
    }

    const { data, error } = await supabase
      .from('user_profiles')
      .upsert(
        {
          user_id: session.user.id,
          email: session.user.email || '',
          full_name: (updates.full_name || '').trim(),
          phone: (updates.phone || '').trim(),
          academic_level: updates.academic_level || 'Undergraduate',
          theme_preference: updates.theme_preference || 'dark',
        },
        { onConflict: 'user_id' }
      )
      .select()
      .single();

    if (error) throw new Error(error.message);
    setUserProfile(data);
    return data;
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setIsAdmin(false);
    setUserProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user || null,
        userProfile,
        isAdmin,
        loading,
        authError,
        isBackendConfigured: isSupabaseConfigured,
        signUpUser,
        signInUser,
        signInAdmin,
        updateUserProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
