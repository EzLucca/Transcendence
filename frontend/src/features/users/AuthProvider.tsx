import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { AuthContext } from "./AuthContext";
import { getCurrentUser, loginUser } from "./usersApi";
import type { User } from "./userTypes";

type AuthProviderProps = {
  // Components placed inside AuthProvider, such as <App />.
  // ReactNode accepts anything React can render.
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Check the existing login cookie when the app opens or refreshes.
  useEffect(() => {
    // Tracks whether this effect is still active,
    // so late responses are ignored after cleanup.
    let active = true;

    getCurrentUser()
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

  return (
    <AuthContext.Provider value={{ user, loading, error, login }}>{children}</AuthContext.Provider>
  );
}
