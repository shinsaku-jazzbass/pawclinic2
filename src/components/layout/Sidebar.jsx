import { useAuth } from "../../context/AuthContext";
import { NAV_ITEMS } from "../../lib/constants";

export default function Sidebar({ page, onNavigate }) {
  const { user } = useAuth();

  return (
    <div className="sidebar">
      {/* ロゴ */}
      <div className="logo">
        <span className="logo-icon">🏥</span>
        <div>
          <div className="logo-text">PawClinic</div>
          <div className="logo-sub">ペットケア日誌</div>
        </div>
      </div>

      {/* ナビゲーション */}
      <div className="nav-section">メニュー</div>
      {NAV_ITEMS.map((n) => (
        <button
          key={n.key}
          className={`nav-item ${page === n.key ? "active" : ""}`}
          onClick={() => onNavigate(n.key)}
        >
          <span className="nav-icon">{n.icon}</span>
          <span>{n.label}</span>
        </button>
      ))}

      {/* ユーザーカード */}
      <div className="sidebar-footer">
        <div className="user-card-mini" onClick={() => onNavigate("profile")}>
          <div className="avatar-sm" style={{ fontSize: 18 }}>
            {user?.avatar_emoji || "👤"}
          </div>
          <div className="user-info-mini">
            <div className="name">{user?.display_name || user?.username}</div>
            <div className="sub">@{user?.username}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
