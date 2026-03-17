'use client';

import GlobalLoading from '@/app/loading';
import { AuthService } from '@/services/auth.service';
import { AdminAuthContextType } from '@repo/shared-types/types';
import { signOut, useSession } from 'next-auth/react';
import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext<AdminAuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AdminAuthContextType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { status } = useSession();

  const logOut = () => {
    signOut({
      callbackUrl: '/login',
    });
  };

  const fetchUser = async () => {
    try {
      const resp = await AuthService.me();

      if (!resp) {
        console.error('Failed to fetch user');
        logOut();
      }
      const currentUser = resp ?? null;
      if (!currentUser) {
        console.error('Failed to fetch user');
        logOut();
      }
      setUser(currentUser);
    } catch (error) {
      console.error('Failed to fetch user');
      signOut({
        callbackUrl: '/login',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated') {
      fetchUser();
    }
  }, [status]);

  if (isLoading || status === 'loading' || !user) {
    return <GlobalLoading />;
  }

  return <AuthContext.Provider value={user}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
