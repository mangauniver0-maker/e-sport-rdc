import { createContext, useContext, ReactNode, useEffect, useState } from "react";
import { useGetAdminMe, useAdminLogout } from "@workspace/api-client-react";

type AuthContextType = {
  user: any | null;
  isLoading: boolean;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: user, isLoading, refetch } = useGetAdminMe({
    query: {
      retry: false,
    }
  });

  const logoutMutation = useAdminLogout();

  const logout = async () => {
    try {
      await logoutMutation.mutateAsync();
      window.location.href = "/admin/login";
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AuthContext.Provider value={{ user: user || null, isLoading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
