import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

async function fetchUserProfile(userId) {
  const { data: profileData, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, phone, role, account_type')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('Failed to fetch user profile:', error.message);
    return null;
  }

  if (!profileData) {
    return null;
  }

  let srn = null;
  let publicLibraryId = null;

  if (profileData.account_type === 'student') {
    const { data: studentData, error: studentError } = await supabase
      .from('student_details')
      .select('srn, department, semester')
      .eq('user_id', userId)
      .maybeSingle();

    if (studentError) {
      console.error('Failed to fetch student details:', studentError.message);
    }
    srn = studentData?.srn || null;
  } else if (profileData.account_type === 'visitor') {
    const { data: visitorData, error: visitorError } = await supabase
      .from('visitor_details')
      .select('public_library_id')
      .eq('user_id', userId)
      .maybeSingle();

    if (visitorError) {
      console.error('Failed to fetch visitor details:', visitorError.message);
    }
    publicLibraryId = visitorData?.public_library_id || null;
  }

  return {
    ...profileData,
    srn,
    public_library_id: publicLibraryId,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSessionAndProfile = useCallback(async (session) => {
    const authUser = session?.user ?? null;
    setUser(authUser);

    if (authUser) {
      const userProfile = await fetchUserProfile(authUser.id);
      setProfile(userProfile);
    } else {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      await loadSessionAndProfile(data.session);
      if (mounted) setLoading(false);
    }

    initAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      loadSessionAndProfile(session).finally(() => {
        if (mounted) setLoading(false);
      });
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [loadSessionAndProfile]);

  const refreshProfile = useCallback(async (userIdOverride) => {
    const targetId = userIdOverride || user?.id;
    if (!targetId) return null;
    const userProfile = await fetchUserProfile(targetId);
    setProfile(userProfile);
    return userProfile;
  }, [user]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }, []);

  const value = {
    user,
    profile,
    role: profile?.role || null,
    accountType: profile?.account_type || null,
    loading,
    refreshProfile,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
