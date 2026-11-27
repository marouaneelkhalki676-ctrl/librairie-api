// Contexte d'authentification (JWT + rôle utilisateur)
import { createContext, useContext, useMemo, useState } from "react";
import api from "../api/axios";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Charger l'utilisateur depuis le localStorage au démarrage
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem("user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem("token"));

  // Connexion : stocke le token JWT et le profil
  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    const payload = data.data;
    localStorage.setItem("token", payload.token);
    localStorage.setItem("user", JSON.stringify(payload.user));
    setToken(payload.token);
    setUser(payload.user);
    return payload.user;
  };

  // Inscription puis connexion automatique
  const register = async (nom, email, password) => {
    await api.post("/auth/register", { nom, email, password });
    return login(email, password);
  };

  // Déconnexion : nettoie le stockage local
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  const isAuthenticated = !!token && !!user;
  const isStaff = !!user && ["administrateur", "gestionnaire", "editeur"].includes(user.role);
  const isAdmin = !!user && ["administrateur", "gestionnaire"].includes(user.role);

  const value = useMemo(
    () => ({ user, token, login, register, logout, isAuthenticated, isStaff, isAdmin }),
    [user, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

export default AuthContext;
