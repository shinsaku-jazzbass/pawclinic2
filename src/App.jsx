import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import AppLayout     from "./components/layout/AppLayout";
import LoginPage     from "./components/auth/LoginPage";
import RegisterPage  from "./components/auth/RegisterPage";
import LoadingDots   from "./components/ui/LoadingDots";
import "./styles/global.css";

/** ログイン状態に応じてページを振り分ける */
function AppContent() {
  const { user, loading } = useAuth();
  const [authMode, setAuthMode] = useState("login");

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--cream)" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>🏥</div>
          <LoadingDots />
        </div>
      </div>
    );
  }

  if (!user) {
    return authMode === "login"
      ? <LoginPage    onSwitch={() => setAuthMode("register")} />
      : <RegisterPage onSwitch={() => setAuthMode("login")} />;
  }

  return <AppLayout />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
