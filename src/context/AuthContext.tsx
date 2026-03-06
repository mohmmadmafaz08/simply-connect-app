import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useUser, useAuth as useClerkAuth } from '@clerk/clerk-react';
import { User, MOCK_USERS } from '../data/mockData';

interface AuthContextType {
  user: User | null;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  onboard: (data: Partial<User>) => void;
  updateUser: (data: Partial<User>) => Promise<void>;
  isLoaded: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLoaded, isSignedIn, user: clerkUser } = useUser();
  const { signOut } = useClerkAuth();
  const [localUser, setLocalUser] = useState<User | null>(null);

  // Sync Clerk User with local state
  useEffect(() => {
    if (isLoaded && isSignedIn && clerkUser) {
      // Create a user object that matches our User interface
      const userObj: User = {
        id: clerkUser.id,
        name: clerkUser.fullName || clerkUser.username || 'User',
        email: clerkUser.primaryEmailAddress?.emailAddress || '',
        role: 'student',
        avatar: clerkUser.imageUrl,
        bio: '',
        skills: [],
        interests: [],
        branch: '',
        year: 1,
        badges: []
      };
      setLocalUser(userObj);
    } else if (isLoaded && !isSignedIn) {
      setLocalUser(null);
    }
  }, [isLoaded, isSignedIn, clerkUser]);

  const logout = async () => {
    await signOut();
    setLocalUser(null);
  };

  const onboard = (data: Partial<User>) => {
    if (localUser) {
      setLocalUser({ ...localUser, ...data });
    }
  };

  const updateUser = async (data: Partial<User>) => {
    if (!localUser) return;
    setLocalUser({ ...localUser, ...data });
  };

  return (
    <AuthContext.Provider value={{
      user: localUser,
      logout,
      isAuthenticated: !!localUser,
      onboard,
      updateUser,
      isLoaded
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
