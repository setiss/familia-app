import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { signInWithEmailAndPassword, onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from '../services/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  userDisplayName: string;
}

const FAMILY_MEMBERS: Record<string, string> = {
  'alioviera@gmail.com': 'Alio',
  'lea.kaspersen@gmail.com': 'Lea',
  'liva.kaspersen@gmail.com': 'Liva',
  'axel.kaspersen@gmail.com': 'Axel',
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => {},
  logout: async () => {},
  userDisplayName: '',
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const userDisplayName = user?.email ? (FAMILY_MEMBERS[user.email] || user.email.split('@')[0]) : '';

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, userDisplayName }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
export { FAMILY_MEMBERS };
