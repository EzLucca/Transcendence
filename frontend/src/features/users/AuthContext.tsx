import { createContext, useContext } from "react";
import type { User } from "./userTypes";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  error: string;
  login: (email: string, password: string) => Promise<void>;
};

// Share the current user and login function across the app.
export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// Let components access the shared authentication state.
export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
