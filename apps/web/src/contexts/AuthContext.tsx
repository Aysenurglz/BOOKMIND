
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { User } from "../types/user";

const AUTH_STORAGE_KEY = "bookmind-auth-user";

type UserProfileUpdates = Partial<
  Pick<User, "name" | "profileImage">
>;

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  completeLogin: (user: User) => void;
  updateUser: (updates: UserProfileUpdates) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

function getStoredUser(): User | null {
  try {
    const storedUser = localStorage.getItem(AUTH_STORAGE_KEY);

    if (!storedUser) return null;

    const parsedUser: unknown = JSON.parse(storedUser);

    if (
      typeof parsedUser !== "object" ||
      parsedUser === null
    ) {
      return null;
    }

    const candidate = parsedUser as Record<string, unknown>;

    if (
      typeof candidate.id !== "string" ||
      typeof candidate.name !== "string" ||
      typeof candidate.email !== "string" ||
      (candidate.role !== "user" && candidate.role !== "admin")
    ) {
      return null;
    }

    return candidate as unknown as User;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(getStoredUser);

  useEffect(() => {
    if (user) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [user]);

  const completeLogin = (authenticatedUser: User) => {
    setUser(authenticatedUser);
  };

  const updateUser = (updates: UserProfileUpdates) => {
    setUser((currentUser) => {
      if (!currentUser) return null;

      return {
        ...currentUser,
        ...updates,
      };
    });
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isLoading: false,
        completeLogin,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth, AuthProvider içerisinde kullanılmalıdır.");
  }

  return context;
}
