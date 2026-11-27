import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserAccount } from '../types/cad';
import { validateCredentials } from '../utils/cadEngine';

interface AuthContextType {
  currentUser: UserAccount | null;
  isLoading: boolean;
  register: (
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    confirmPassword?: string
  ) => { success: boolean; errors?: { [key: string]: string } };
  login: (
    email: string,
    password: string,
    rememberMe?: boolean
  ) => { success: boolean; errors?: { [key: string]: string } };
  loginWithGoogle: (customEmail?: string, customName?: string) => void;
  logout: () => void;
  markTutorialComplete: (variationId: string) => void;
  toggleBookmark: (variationId: string) => void;
  setLastVisited: (toolId: string, variationId: string) => void;
  resetProgress: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_STORAGE_KEY = 'autocad_users_db_v1';
const SESSION_STORAGE_KEY = 'autocad_current_session_v1';

const DEFAULT_USERS: UserAccount[] = [
  {
    id: 'admin-platform-1',
    firstName: 'Platform',
    lastName: 'Administrator',
    email: 'admin@autocadlearn.com',
    passwordHash: 'Admin123!',
    role: 'admin',
    avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=AutoCAD%20Admin',
    createdAt: new Date().toISOString(),
    completedTutorials: [],
    bookmarkedTutorials: [],
    lastVisitedToolId: 'circle',
    lastVisitedVariationId: 'circle-radius',
  },
  {
    id: 'user-demo-1',
    firstName: 'Alex',
    lastName: 'Mercer',
    email: 'alex.mercer@autocadlearn.com',
    passwordHash: 'Demo123!',
    role: 'student',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    createdAt: new Date().toISOString(),
    completedTutorials: ['circle-radius', 'line-standard', 'rect-standard', 'trim-quick'],
    bookmarkedTutorials: ['circle-ttr', 'arc-3point', 'fillet-zero'],
    lastVisitedToolId: 'circle',
    lastVisitedVariationId: 'circle-radius',
  },
  {
    id: 'user-google-rency',
    firstName: 'Rency',
    lastName: 'Gabiana',
    email: 'rencygabiana@gmail.com',
    passwordHash: 'GoogleOAuth2026',
    role: 'student',
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    createdAt: new Date().toISOString(),
    completedTutorials: ['circle-radius', 'circle-diameter', 'line-standard'],
    bookmarkedTutorials: ['rect-standard', 'trim-quick'],
    lastVisitedToolId: 'circle',
    lastVisitedVariationId: 'circle-radius',
  },
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize and load saved users and session
  useEffect(() => {
    try {
      const savedUsersJson = localStorage.getItem(USERS_STORAGE_KEY);
      const savedUsers: UserAccount[] = savedUsersJson ? JSON.parse(savedUsersJson) : [];
      // Merge seeded accounts on every launch so existing browsers receive the admin account.
      const users = DEFAULT_USERS.map((seededUser) => {
        const existing = savedUsers.find((user) => user.id === seededUser.id || user.email.toLowerCase() === seededUser.email.toLowerCase());
        return existing ? { ...seededUser, ...existing, role: seededUser.role } : seededUser;
      }).concat(savedUsers.filter((user) => !DEFAULT_USERS.some((seededUser) => seededUser.id === user.id || seededUser.email.toLowerCase() === user.email.toLowerCase())));
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

      const activeSession = localStorage.getItem(SESSION_STORAGE_KEY);
      if (activeSession) {
        const matched = users.find((u) => u.id === activeSession);
        if (matched) {
          setCurrentUser(matched);
        }
      }
    } catch (e) {
      console.error('Error loading auth session:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getUsers = (): UserAccount[] => {
    try {
      const data = localStorage.getItem(USERS_STORAGE_KEY);
      const storedUsers: UserAccount[] = data ? JSON.parse(data) : [];
      return DEFAULT_USERS.map((seededUser) => {
        const existing = storedUsers.find((user) => user.id === seededUser.id || user.email.toLowerCase() === seededUser.email.toLowerCase());
        return existing ? { ...seededUser, ...existing, role: seededUser.role } : seededUser;
      }).concat(storedUsers.filter((user) => !DEFAULT_USERS.some((seededUser) => seededUser.id === user.id || seededUser.email.toLowerCase() === user.email.toLowerCase())));
    } catch {
      return DEFAULT_USERS;
    }
  };

  const saveUsers = (users: UserAccount[]) => {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch (e) {
      console.error('Failed to save users database', e);
    }
  };

  const register = (
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    confirmPassword?: string
  ) => {
    const users = getUsers();
    const val = validateCredentials(email, password, true, confirmPassword, users);

    const extraErrors: { [key: string]: string } = {};
    if (!firstName.trim()) extraErrors.firstName = 'First name is required';
    if (!lastName.trim()) extraErrors.lastName = 'Last name is required';

    const mergedErrors = { ...val.errors, ...extraErrors };
    if (Object.keys(mergedErrors).length > 0) {
      return { success: false, errors: mergedErrors };
    }

    const newUser: UserAccount = {
      id: `user-${Date.now()}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: password,
      role: 'student',
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(firstName + ' ' + lastName)}`,
      createdAt: new Date().toISOString(),
      completedTutorials: [],
      bookmarkedTutorials: [],
      lastVisitedToolId: 'circle',
      lastVisitedVariationId: 'circle-radius',
    };

    const updated = [...users, newUser];
    saveUsers(updated);
    setCurrentUser(newUser);
    localStorage.setItem(SESSION_STORAGE_KEY, newUser.id);

    return { success: true };
  };

  const login = (email: string, password: string, rememberMe = true) => {
    const users = getUsers();
    const val = validateCredentials(email, password, false, undefined, users);

    if (!val.isValid) {
      return { success: false, errors: val.errors };
    }

    const trimmedEmail = email.trim().toLowerCase();
    const found = users.find((u) => u.email.toLowerCase() === trimmedEmail);

    if (!found || found.passwordHash !== password) {
      return {
        success: false,
        errors: { general: 'Invalid email address or password. Please try again.' },
      };
    }

    setCurrentUser(found);
    if (rememberMe) {
      localStorage.setItem(SESSION_STORAGE_KEY, found.id);
    } else {
      sessionStorage.setItem(SESSION_STORAGE_KEY, found.id);
    }

    return { success: true };
  };

  const loginWithGoogle = (
    customEmail = 'rencygabiana@gmail.com',
    customName = 'Rency Gabiana'
  ) => {
    const users = getUsers();
    const trimmed = customEmail.trim().toLowerCase();
    let user = users.find((u) => u.email.toLowerCase() === trimmed);

    if (!user) {
      const parts = customName.split(' ');
      const fName = parts[0] || 'AutoCAD';
      const lName = parts.slice(1).join(' ') || 'Student';

      user = {
        id: `google-${Date.now()}`,
        firstName: fName,
        lastName: lName,
        email: trimmed,
        role: 'student',
        avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(customName)}`,
        createdAt: new Date().toISOString(),
        completedTutorials: ['circle-radius', 'line-standard'],
        bookmarkedTutorials: ['rect-standard'],
        lastVisitedToolId: 'circle',
        lastVisitedVariationId: 'circle-radius',
      };
      saveUsers([...users, user]);
    }

    setCurrentUser(user);
    localStorage.setItem(SESSION_STORAGE_KEY, user.id);
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(SESSION_STORAGE_KEY);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  };

  const markTutorialComplete = (variationId: string) => {
    if (!currentUser) return;
    const isCompleted = currentUser.completedTutorials.includes(variationId);
    const updatedCompleted = isCompleted
      ? currentUser.completedTutorials.filter((id) => id !== variationId)
      : [...currentUser.completedTutorials, variationId];

    const updatedUser: UserAccount = {
      ...currentUser,
      completedTutorials: updatedCompleted,
    };

    setCurrentUser(updatedUser);
    const users = getUsers().map((u) => (u.id === currentUser.id ? updatedUser : u));
    saveUsers(users);
  };

  const toggleBookmark = (variationId: string) => {
    if (!currentUser) return;
    const isBookmarked = currentUser.bookmarkedTutorials.includes(variationId);
    const updated = isBookmarked
      ? currentUser.bookmarkedTutorials.filter((id) => id !== variationId)
      : [...currentUser.bookmarkedTutorials, variationId];

    const updatedUser: UserAccount = {
      ...currentUser,
      bookmarkedTutorials: updated,
    };

    setCurrentUser(updatedUser);
    const users = getUsers().map((u) => (u.id === currentUser.id ? updatedUser : u));
    saveUsers(users);
  };

  const setLastVisited = (toolId: string, variationId: string) => {
    if (!currentUser) return;
    const updatedUser: UserAccount = {
      ...currentUser,
      lastVisitedToolId: toolId,
      lastVisitedVariationId: variationId,
    };
    setCurrentUser(updatedUser);
    const users = getUsers().map((u) => (u.id === currentUser.id ? updatedUser : u));
    saveUsers(users);
  };

  const resetProgress = () => {
    if (!currentUser) return;
    const updatedUser: UserAccount = {
      ...currentUser,
      completedTutorials: [],
    };
    setCurrentUser(updatedUser);
    const users = getUsers().map((u) => (u.id === currentUser.id ? updatedUser : u));
    saveUsers(users);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isLoading,
        register,
        login,
        loginWithGoogle,
        logout,
        markTutorialComplete,
        toggleBookmark,
        setLastVisited,
        resetProgress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
