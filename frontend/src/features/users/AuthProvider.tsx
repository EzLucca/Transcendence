import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { fetchCurrentUser, loginUser, logoutUser } from "./usersApi";
import type { User } from "../../types";

// 1. Describe the values shared with the app and create their context.
type AuthContextValue = {
  user: User | null;
  loading: boolean;
  error: string;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  markOnboardingComplete: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type AuthProviderProps = {
  // Components placed inside AuthProvider, such as <App />.
  // ReactNode accepts anything React can render.
  children: ReactNode;
};

// 2. Own the state, check the existing session, and share values with children.
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Check the existing login cookie when the app opens or refreshes.
  useEffect(() => {
    // Tracks whether this effect is still active,
    // so late responses are ignored after cleanup.
    let active = true;

    fetchCurrentUser()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser);
        }
      })
      .catch(() => {
        if (active) {
          setError("Could not check your login. Please refresh to try again.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    // Ignore the response if this provider has been removed.
    return () => {
      active = false;
    };
  }, []);

  // Update the shared user after a successful login.
  const login = async (email: string, password: string) => {
    const currentUser = await loginUser(email, password);
    setUser(currentUser);
    setError("");
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
    setError("");
  };

  // Update the shared user only after the backend confirms the save succeeded.
  const markOnboardingComplete = () => {
    setUser((currentUser) => {
      if (!currentUser) return null;
      return { ...currentUser, onboarding_completed: true };
    });
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout, markOnboardingComplete }}>
      {children}
    </AuthContext.Provider>
  );
}

// 3. Components call this hook to read the values supplied above.
// Keep the hook beside its provider so the authentication flow is in one file.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
