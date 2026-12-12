import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { setAccessToken } from '@/lib/authToken';
import { setRefreshHandler } from '@/lib/api';
import type { AuthContextValue, AuthSession, AuthStatus, AuthUser } from '@/types/auth';
import { authApi } from './auth.api';

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthState {
  status: AuthStatus;
  session: AuthSession | null;
}

function dashboardPathFor(session: AuthSession | null): string {
  if (!session) {
    return '/masuk';
  }
  const keys = new Set(session.roles.map((role) => role.key));
  if (keys.has('super_admin')) {
    return '/dashboard/admin';
  }
  if (keys.has('organizer_owner') || keys.has('organizer_admin') || keys.has('organizer_staff')) {
    return '/dashboard/organizer';
  }
  if (keys.has('checkin_staff')) {
    return '/dashboard/checkin';
  }
  return '/dashboard/profil';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading', session: null });
  const refreshInFlight = useRef<Promise<boolean> | null>(null);

  const applySession = useCallback((session: AuthSession) => {
    setAccessToken(session.accessToken);
    setState({ status: 'authenticated', session });
  }, []);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setState({ status: 'guest', session: null });
  }, []);

  const refreshSession = useCallback(async (): Promise<boolean> => {
    if (refreshInFlight.current) {
      return refreshInFlight.current;
    }

    const task = (async () => {
      try {
        const session = await authApi.refresh();
        applySession(session);
        return true;
      } catch {
        clearSession();
        return false;
      } finally {
        refreshInFlight.current = null;
      }
    })();

    refreshInFlight.current = task;
    return task;
  }, [applySession, clearSession]);

  useEffect(() => {
    setRefreshHandler(refreshSession);
    void refreshSession();

    return () => {
      setRefreshHandler(null);
    };
  }, [refreshSession]);

  const login = useCallback(
    async (input: { email: string; password: string }) => {
      const session = await authApi.login(input);
      applySession(session);
      return session;
    },
    [applySession],
  );

  const register = useCallback(
    async (input: { name: string; email: string; password: string; phone?: string }) => {
      const session = await authApi.register(input);
      applySession(session);
      return session;
    },
    [applySession],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const updateProfile = useCallback(
    async (input: { name?: string; phone?: string | null }): Promise<AuthUser> => {
      const payload = await authApi.updateProfile(input);
      setState((previous) => {
        if (!previous.session) {
          return previous;
        }
        return {
          status: 'authenticated',
          session: {
            ...previous.session,
            user: payload.user,
            roles: payload.roles,
            permissions: payload.permissions,
            organizerIds: payload.organizerIds,
          },
        };
      });
      return payload.user;
    },
    [],
  );

  const value = useMemo<AuthContextValue>(() => {
    const session = state.session;
    return {
      status: state.status,
      user: session?.user ?? null,
      roles: session?.roles ?? [],
      permissions: session?.permissions ?? [],
      organizerIds: session?.organizerIds ?? [],
      login,
      register,
      logout,
      updateProfile,
      hasRole: (...keys: string[]) =>
        session ? session.roles.some((role) => keys.includes(role.key)) : false,
      hasPermission: (permission: string) =>
        session ? session.permissions.includes(permission) : false,
      dashboardPath: dashboardPathFor(session),
    };
  }, [state, login, register, logout, updateProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus dipakai di dalam AuthProvider');
  }
  return context;
}

export { dashboardPathFor };
