'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  fullName: string | null;
  role: 'user' | 'admin' | null;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState<string | null>(null);
  const [role, setRole] = useState<'user' | 'admin' | null>(null);

  // Função auxiliar para buscar dados do usuário
  const fetchUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('full_name, role')
        .eq('id', userId)
        .single();

      if (!error && data) {
        if (data.full_name) setFullName(data.full_name);
        if (data.role) setRole(data.role as 'user' | 'admin');
      }
      // Se houver erro (tabela não existe, etc), apenas continuamos sem o perfil
    } catch (err) {
      console.warn('Aviso ao buscar perfil do usuário:', err);
    }
  };

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);

      // Get user's full name and role from user_profiles table
      if (session?.user?.id) {
        fetchUserProfile(session.user.id);
      }
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      console.log('Auth state changed:', _event, session?.user?.email);
      setSession(session);
      setUser(session?.user ?? null);

      // Get user's full name and role from user_profiles table
      if (session?.user?.id) {
        fetchUserProfile(session.user.id);
      } else {
        setFullName(null);
        setRole(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    if (!email || !password) {
      throw new Error('Email e senha são obrigatórios');
    }
    console.log('Iniciando signIn com:', email);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      const msg = error.message ?? 'Erro ao autenticar';
      console.error('Erro no signIn:', msg);

      if (msg.includes('Invalid login credentials')) {
        throw new Error(
          'Credenciais inválidas. Verifique email e senha. Se você acabou de cadastrar, confirme seu email antes de tentar novamente.'
        );
      }

      if (msg.includes('Email not confirmed') || msg.includes('email_not_confirmed')) {
        throw new Error(
          'Email não confirmado. Verifique sua caixa de entrada e confirme o email antes de fazer login.'
        );
      }

      throw new Error(msg);
    }

    console.log('SignIn bem-sucedido');
    // Atualizar estado local imediatamente caso já esteja logado
    if (data?.session?.user) {
      setUser(data.session.user);
      setSession(data.session);
      fetchUserProfile(data.session.user.id);
    }
  };

  const signUp = async (email: string, password: string, fullName?: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName || '',
        },
      },
    });
    if (error) throw error;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const value = {
    role,
    isAdmin: role === 'admin',
    user,
    session,
    loading,
    fullName,
    signIn,
    signUp,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
