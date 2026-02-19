import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

export default function RegisterPage({ onSwitch }) {
  const { register } = useAuth();
  const [form, setForm] = useState({
    username: "", email: "", password: "", confirm_password: "", display_name: "",
  });
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError("");
    setLoading(true);
    const r = await register(form);
    setLoading(false);
    if (r.success) onSwitch();
    else setError(r.message);
  };

  const f = (k) => ({
    value: form[k],
    onChange: (e) => setForm({ ...form, [k]: e.target.value }),
  });

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="icon">🏥</span>
          <div className="title">PawClinic</div>
          <div className="sub">ペットと飼い主さんのためのケア日誌</div>
        </div>

        <h2 className="auth-heading">新規登録</h2>
        <p className="auth-sub">アカウントを作成しましょう</p>

        {error && <div className="alert alert-error">⚠ {error}</div>}

        <div className="form-group">
          <label className="form-label">表示名</label>
          <input className="form-input" {...f("display_name")} placeholder="山田 太郎" />
        </div>
        <div className="form-group">
          <label className="form-label">ユーザー名（英数字）</label>
          <input className="form-input" {...f("username")} placeholder="yamada_taro" />
        </div>
        <div className="form-group">
          <label className="form-label">メールアドレス</label>
          <input className="form-input" type="email" {...f("email")} placeholder="you@example.com" />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">パスワード</label>
            <input className="form-input" type="password" {...f("password")} placeholder="8文字以上" />
          </div>
          <div className="form-group">
            <label className="form-label">確認</label>
            <input className="form-input" type="password" {...f("confirm_password")} placeholder="再入力" />
          </div>
        </div>

        <button
          className="btn btn-primary"
          style={{ width: "100%", justifyContent: "center" }}
          onClick={submit}
          disabled={loading}
        >
          {loading ? "作成中..." : "🌱 アカウント作成"}
        </button>

        <div className="auth-switch">
          既にアカウントをお持ちの方は
          <button onClick={onSwitch}>ログイン</button>
        </div>
      </div>
    </div>
  );
}
