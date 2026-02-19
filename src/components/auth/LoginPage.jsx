import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage({ onSwitch }) {
  const { login } = useAuth();
  const [form,    setForm]    = useState({ username: "", password: "" });
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError("");
    setLoading(true);
    const r = await login(form.username, form.password);
    setLoading(false);
    if (!r.success) setError(r.message);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="icon">🏥</span>
          <div className="title">PawClinic</div>
          <div className="sub">ペットと飼い主さんのためのケア日誌</div>
        </div>

        <h2 className="auth-heading">ログイン</h2>
        <p className="auth-sub">アカウントにサインインしてください</p>

        {error && <div className="alert alert-error">⚠ {error}</div>}

        <div className="form-group">
          <label className="form-label">ユーザー名 / メールアドレス</label>
          <input
            className="form-input"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="username"
          />
        </div>
        <div className="form-group">
          <label className="form-label">パスワード</label>
          <input
            className="form-input"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="••••••••"
          />
        </div>

        <button
          className="btn btn-primary"
          style={{ width: "100%", justifyContent: "center", marginTop: 4 }}
          onClick={submit}
          disabled={loading}
        >
          {loading ? "ログイン中..." : "🐾 ログイン"}
        </button>

        <div className="auth-switch">
          アカウントをお持ちでない方は
          <button onClick={onSwitch}>新規登録</button>
        </div>

        <div className="alert alert-info" style={{ marginTop: 16, marginBottom: 0 }}>
          <span>💡</span>
          <div>テスト: <strong>yamada_taro</strong> / <strong>password123</strong></div>
        </div>
      </div>
    </div>
  );
}
