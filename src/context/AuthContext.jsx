import { createContext, useContext, useState, useEffect } from "react";
import { API } from "../lib/api";

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  // 初回マウント時にセッション確認
  useEffect(() => {
    fetch(`${API}/check-session.php`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => { if (d.authenticated) setUser(d.user); })
      .finally(() => setLoading(false));
  }, []);

  const login = async (username, password) => {
    const r = await fetch(`${API}/login.php`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const d = await r.json();
    if (d.success) setUser(d.user);
    return d;
  };

  const logout = async () => {
    await fetch(`${API}/logout.php`, { method: "POST", credentials: "include" });
    setUser(null);
  };

  const register = async (data) => {
    const r = await fetch(`${API}/register.php`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return await r.json();
  };

  const updateUser = (u) => setUser(u);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}
