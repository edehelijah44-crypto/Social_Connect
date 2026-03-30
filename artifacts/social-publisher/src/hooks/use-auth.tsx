import React, { createContext, useContext, useState, useEffect } from "react";
import { useGetMe } from "@workspace/api-client-react";
import { MOCK_USER } from "@/lib/mock-data";

interface AuthContextType {
  user: any | null;
  isLoading: boolean;
  demoMode: boolean;
  enableDemoMode: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [demoMode, setDemoMode] = useState(() => {
    return localStorage.getItem("demoMode") === "true";
  });

  const { data: realUser, isLoading: isRealUserLoading, error } = useGetMe({
    query: {
      enabled: !demoMode,
      retry: false
    }
  });

  const enableDemoMode = () => {
    localStorage.setItem("demoMode", "true");
    setDemoMode(true);
    window.location.href = "/";
  };

  const logout = () => {
    localStorage.removeItem("demoMode");
    setDemoMode(false);
    // In a real app, also call an API logout endpoint
    window.location.href = "/login";
  };

  const user = demoMode ? MOCK_USER : realUser || null;
  const isLoading = demoMode ? false : isRealUserLoading;

  // Auto-enable demo mode if real auth fails (for demonstration purposes)
  useEffect(() => {
    if (error && !demoMode) {
      console.log("Real auth failed, but waiting for user choice.");
    }
  }, [error, demoMode]);

  return (
    <AuthContext.Provider value={{ user, isLoading, demoMode, enableDemoMode, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
