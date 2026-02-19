import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

export default function RegisterPage({ onSwitch }) {
  const { register } = useAuth();
  const [role, setRole] = useState("owner");
  const [form, setForm] = useState({
    username: "", email: "", password: "", confirm_password: "",
    display_name: "", invite_code: "", specialty: "", clinic_name: "",
  });
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError(""); setLoading(true);
    const r = await register({ ...form, role });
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

        {/* ロール選択 */}
        <div style={{ display:"flex", gap:8, marginBottom:20 }}>
          {[["owner","🐾 飼い主"],["doctor","🩺 獣医師"]].map(([k, l]) => (
            <button
              key={k}
              onClick={() => setRole(k)}
              style={{
                flex:1, padding:"10px", borderRadius:12, border:"2px solid",
                borderColor: role===k ? "var(--mint)" : "var(--border)",
                background:  role===k ? "var(--mint-light)" : "white",
                color:       role===k ? "var(--mint2)" : "var(--text3)",
                fontWeight:700, fontSize:14, cursor:"pointer",
              }}
            >
              {l}
            </button>
          ))}
        </div>

        {error && <div className="alert alert-error">⚠ {error}</div>}

        <div className="form-group">
          <label className="form-label">表示名</label>
          <input className="form-input" {...f("display_name")}
            placeholder={role === "doctor" ? "山田 花子 先生" : "山田 太郎"} />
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

        {/* 獣医師専用フィールド */}
        {role === "doctor" && (
          <>
            <div className="form-group">
              <label className="form-label">専門科</label>
              <input className="form-input" {...f("specialty")} placeholder="内科・外科・皮膚科 など" />
            </div>
            <div className="form-group">
              <label className="form-label">病院名</label>
              <input className="form-input" {...f("clinic_name")} placeholder="〇〇動物病院" />
            </div>
            <div className="form-group">
              <label className="form-label">獣医師招待コード *</label>
              <input className="form-input" {...f("invite_code")} placeholder="招待コードを入力" />
            </div>
            <div className="alert alert-info" style={{ marginBottom:16 }}>
              <span>💡</span>
              <div>招待コードは病院管理者にお問い合わせください</div>
            </div>
          </>
        )}

        <button
          className="btn btn-primary"
          style={{ width:"100%", justifyContent:"center" }}
          onClick={submit} disabled={loading}
        >
          {loading ? "作成中..." : role === "doctor" ? "🩺 獣医師として登録" : "🌱 アカウント作成"}
        </button>

        <div className="auth-switch">
          既にアカウントをお持ちの方は<button onClick={onSwitch}>ログイン</button>
        </div>
      </div>
    </div>
  );
}
