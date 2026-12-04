import type { User } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

interface AuthContextValue {
  user: User | null;
  isLoggedIn: boolean;
  principalText: string | null;
  isLoading: boolean;
  login: () => void;
  signup: () => void;
  logout: () => Promise<void>;
  authModalOpen: boolean;
  authModalInitialTab: "signin" | "signup";
  openAuthModal: () => void;
  closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoggedIn: false,
  principalText: null,
  isLoading: false,
  login: () => {},
  signup: () => {},
  logout: async () => {},
  authModalOpen: false,
  authModalInitialTab: "signin",
  openAuthModal: () => {},
  closeAuthModal: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalInitialTab, setAuthModalInitialTab] = useState<"signin" | "signup">("signin");

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setIsLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const logout = async () => {
    await supabase?.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        principalText: user?.id ?? null,
        isLoading,
        login: () => { setAuthModalInitialTab("signin"); setAuthModalOpen(true); },
        signup: () => { setAuthModalInitialTab("signup"); setAuthModalOpen(true); },
        logout,
        authModalOpen,
        authModalInitialTab,
        openAuthModal: () => { setAuthModalInitialTab("signin"); setAuthModalOpen(true); },
        closeAuthModal: () => setAuthModalOpen(false),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
