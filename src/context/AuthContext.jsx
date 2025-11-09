import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_ROLE_SETS, PAGES } from '@/lib/permissions';

const DEMO_MODE = String(import.meta.env?.VITE_DEMO_MODE ?? 'true').toLowerCase() === 'true';

const AuthContext = createContext(null);

const CURRENT_USER_KEY = 'countHr_user';
const USERS_KEY = 'countHr_users';

const baseUsers = [
  {
    name: 'Administrador',
    email: 'admin@counthr.com',
    password: 'admin123',
    role: 'admin',
    permissions: DEFAULT_ROLE_SETS.admin
  },
  {
    name: 'Gestor RH',
    email: 'rh@counthr.com',
    password: 'rh123',
    role: 'hr',
    permissions: DEFAULT_ROLE_SETS.hr
  }
];

const loadUsers = () => {
  try {
    const stored = localStorage.getItem(USERS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length) {
        return parsed;
      }
    }
  } catch (error) {
    console.error('Erro ao carregar usuários', error);
  }
  localStorage.setItem(USERS_KEY, JSON.stringify(baseUsers));
  return baseUsers;
};

const loadCurrentUser = () => {
  try {
    const stored = localStorage.getItem(CURRENT_USER_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Erro ao carregar sessão', error);
  }
  return null;
};

export const AuthProvider = ({ children }) => {
  const [users, setUsers] = useState(() => (typeof window !== 'undefined' ? loadUsers() : baseUsers));
  const [user, setUser] = useState(() => (typeof window !== 'undefined' ? loadCurrentUser() : null));

  useEffect(() => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  }, [user]);

  const login = ({ email, password }) => {
    const trimmedEmail = email.trim().toLowerCase();
    if (DEMO_MODE) {
      const demoEmail = trimmedEmail || 'demo@count.hr';
      const demoUser = {
        id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
        name: (demoEmail.split('@')[0] || 'demo').replace(/[\W_]/g, ' ') || 'Demo User',
        email: demoEmail,
        role: 'admin',
        permissions: Object.keys(PAGES)
      };
      setUser(demoUser);
      return demoUser;
    }

    const match = users.find(
      (stored) => stored.email.toLowerCase() === trimmedEmail && stored.password === password
    );

    if (!match) {
      throw new Error('Credenciais inválidas');
    }

    setUser(match);
    return match;
  };

  const logout = () => {
    setUser(null);
  };

  const createUser = ({ name, email, password, role, permissions }) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!name || !normalizedEmail || !password) {
      throw new Error('Preencha todos os campos obrigatórios.');
    }
    if (users.some((existing) => existing.email.toLowerCase() === normalizedEmail)) {
      throw new Error('Já existe um usuário com este e-mail.');
    }

    const basePermissions = DEFAULT_ROLE_SETS[role] || [];
    const mergedPermissions = permissions?.length ? Array.from(new Set(permissions)) : basePermissions;

    const newUser = {
      name,
      email: normalizedEmail,
      password,
      role,
      permissions: mergedPermissions
    };

    setUsers((prev) => [...prev, newUser]);
    return newUser;
  };

  const updateUserPermissions = (email, permissions) => {
    const normalizedEmail = email.toLowerCase();
    setUsers((prev) =>
      prev.map((stored) =>
        stored.email.toLowerCase() === normalizedEmail
          ? { ...stored, permissions: Array.from(new Set(permissions)) }
          : stored
      )
    );

    setUser((current) => {
      if (current?.email.toLowerCase() === normalizedEmail) {
        return { ...current, permissions: Array.from(new Set(permissions)) };
      }
      return current;
    });
  };

  const value = useMemo(
    () => ({
      user,
      users,
      permissions: user?.permissions ?? [],
      isAuthenticated: Boolean(user),
      login,
      logout,
      createUser,
      updateUserPermissions,
      listUsers: () => users,
      isDemoMode: DEMO_MODE
    }),
    [user, users]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
};
