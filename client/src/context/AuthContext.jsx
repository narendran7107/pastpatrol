import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseClientConfigured } from '../services/supabase';
import { checkServerHealth } from '../services/api';
import { demoStore, seedDemoStoreIfEmpty } from '../services/demoStore';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [systemStatus, setSystemStatus] = useState({
    serverReachable: false,
    geminiConfigured: false,
    supabaseConfigured: isSupabaseClientConfigured,
    demoMode: !isSupabaseClientConfigured,
  });

  const refreshSystemStatus = useCallback(async () => {
    const health = await checkServerHealth();
    if (health?.config) {
      setSystemStatus({
        serverReachable: true,
        geminiConfigured: health.config.geminiConfigured,
        geminiModel: health.config.geminiModel,
        supabaseConfigured: isSupabaseClientConfigured && health.config.supabaseConfigured,
        demoMode: !isSupabaseClientConfigured || health.config.demoMode,
      });
    } else {
      setSystemStatus((prev) => ({
        ...prev,
        serverReachable: false,
        demoMode: true,
      }));
    }
  }, []);

  const loadSupabaseProfile = useCallback(async (authUser) => {
    if (!supabase || !authUser) return;
    const { data } = await supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle();
    if (data) {
      setProfile(data);
    } else {
      setProfile({
        id: authUser.id,
        full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'Homeowner',
        email: authUser.email,
        household_name: authUser.user_metadata?.household_name || '',
        property_type: 'Apartment',
        household_size: 2,
        has_children: false,
        has_pets: false,
        email_reminders: true,
      });
    }
  }, []);

  useEffect(() => {
    let subscription;
    async function init() {
      await refreshSystemStatus();

      if (isSupabaseClientConfigured && supabase) {
        const { data } = await supabase.auth.getSession();
        if (data?.session?.user) {
          setUser(data.session.user);
          setToken(data.session.access_token);
          await loadSupabaseProfile(data.session.user);
        }
        const listener = supabase.auth.onAuthStateChange(async (_event, session) => {
          setUser(session?.user || null);
          setToken(session?.access_token || null);
          if (session?.user) {
            await loadSupabaseProfile(session.user);
          } else {
            setProfile(null);
          }
        });
        subscription = listener.data?.subscription;
      } else {
        seedDemoStoreIfEmpty();
        const savedSession = demoStore.getSession();
        if (savedSession?.user) {
          setUser(savedSession.user);
          setToken('demo-session');
          setProfile(demoStore.getProfile());
        }
      }
      setLoading(false);
    }
    init();
    return () => {
      subscription?.unsubscribe?.();
    };
  }, [loadSupabaseProfile, refreshSystemStatus]);

  const register = async ({ fullName, email, password, householdName }) => {
    if (isSupabaseClientConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            household_name: householdName || '',
          },
        },
      });
      if (error) throw error;
      if (data?.user && data?.session) {
        await supabase.from('profiles').upsert({
          id: data.user.id,
          full_name: fullName,
          email,
          household_name: householdName || '',
        });
        setUser(data.user);
        setToken(data.session.access_token);
        await loadSupabaseProfile(data.user);
      }
      return { needsEmailConfirmation: Boolean(data?.user && !data?.session) };
    }

    // Demo Mode registration
    const users = demoStore.getUsers();
    const exists = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      throw new Error('An account with this email already exists in Demo Mode.');
    }
    const newUser = {
      id: `demo-user-${Date.now()}`,
      email,
      password, // local demo only — never used when Supabase is active
      full_name: fullName,
      isDemo: true,
    };
    demoStore.saveUsers([...users, newUser]);

    const newProfile = {
      id: newUser.id,
      full_name: fullName,
      email,
      phone: '',
      household_name: householdName || 'My Home',
      property_type: 'Apartment',
      household_size: 2,
      address: '',
      has_children: false,
      has_pets: false,
      email_reminders: true,
    };
    demoStore.saveProfile(newProfile);
    demoStore.saveSession({ user: { id: newUser.id, email, isDemo: true } });
    seedDemoStoreIfEmpty();
    setUser({ id: newUser.id, email, isDemo: true });
    setToken('demo-session');
    setProfile(newProfile);
    return { needsEmailConfirmation: false };
  };

  const login = async ({ email, password }) => {
    if (isSupabaseClientConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      setUser(data.user);
      setToken(data.session.access_token);
      await loadSupabaseProfile(data.user);
      return data.user;
    }

    const users = demoStore.getUsers();
    const matched = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!matched && !(email.toLowerCase() === 'demo@pestpatrol.local' && password === 'Demo@1234')) {
      throw new Error(
        'Invalid demo credentials. Use demo@pestpatrol.local / Demo@1234 or create a new account.'
      );
    }

    const activeUser = matched
      ? { id: matched.id, email: matched.email, isDemo: true }
      : { id: '00000000-0000-0000-0000-000000000001', email: 'demo@pestpatrol.local', isDemo: true };

    demoStore.saveSession({ user: activeUser });
    const prof = demoStore.getProfile();
    if (matched) {
      prof.full_name = matched.full_name;
      prof.email = matched.email;
      demoStore.saveProfile(prof);
    }
    seedDemoStoreIfEmpty();
    setUser(activeUser);
    setToken('demo-session');
    setProfile(prof);
    return activeUser;
  };

  const loginAsDemo = async () => {
    if (isSupabaseClientConfigured) {
      throw new Error('Demo quick login is disabled when live Supabase Auth is connected.');
    }
    const activeUser = {
      id: '00000000-0000-0000-0000-000000000001',
      email: 'demo@pestpatrol.local',
      isDemo: true,
    };
    seedDemoStoreIfEmpty();
    demoStore.saveSession({ user: activeUser });
    setUser(activeUser);
    setToken('demo-session');
    setProfile(demoStore.getProfile());
  };

  const logout = async () => {
    if (isSupabaseClientConfigured && supabase) {
      await supabase.auth.signOut();
    } else {
      demoStore.saveSession(null);
    }
    setUser(null);
    setToken(null);
    setProfile(null);
  };

  const updateProfile = async (updates) => {
    const merged = { ...(profile || {}), ...updates };
    if (isSupabaseClientConfigured && supabase && user) {
      const { data, error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          email: user.email,
          full_name: merged.full_name || '',
          phone: merged.phone || '',
          household_name: merged.household_name || '',
          property_type: merged.property_type || 'Apartment',
          household_size: Number(merged.household_size) || 2,
          address: merged.address || '',
          has_children: Boolean(merged.has_children),
          has_pets: Boolean(merged.has_pets),
          email_reminders: Boolean(merged.email_reminders),
        })
        .select()
        .single();
      if (error) throw error;
      setProfile(data);
      return data;
    }
    demoStore.saveProfile(merged);
    setProfile(merged);
    return merged;
  };

  const isDemoAuth = !isSupabaseClientConfigured || Boolean(user?.isDemo);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        token,
        loading,
        systemStatus,
        isDemoAuth,
        isSupabaseClientConfigured,
        register,
        login,
        loginAsDemo,
        logout,
        updateProfile,
        refreshSystemStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
