import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { apiFetch } from "../../lib/api";
import { PAGE_TITLES } from "../../lib/constants";
import { useToast } from "../../hooks/useToast";

import Sidebar      from "./Sidebar";
import RightPanel   from "./RightPanel";
import FeedPage     from "../posts/FeedPage";
import PetsPage     from "../pets/PetsPage";
import SchedulePage from "../schedule/SchedulePage";
import ProfilePage  from "../profile/ProfilePage";

export default function AppLayout() {
  const { user } = useAuth();
  const [page,         setPage]         = useState("feed");
  const [pets,         setPets]         = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [toast]                         = useToast();

  // ログイン後にペット＆直近予約を取得
  useEffect(() => {
    if (!user) return;
    apiFetch("/pets.php")
      .then((r) => r.json())
      .then((d) => { if (d.success) setPets(d.pets); });
    apiFetch("/appointments.php")
      .then((r) => r.json())
      .then((d) => { if (d.success) setAppointments(d.appointments); });
  }, [user]);

  return (
    <div className="app-layout has-right-panel">
      {/* ── サイドバー ── */}
      <Sidebar page={page} onNavigate={setPage} />

      {/* ── メインエリア ── */}
      <div className="main-area">
        <div className="top-bar">
          <div className="page-title">{PAGE_TITLES[page]}</div>
          <div className="top-actions">
            {page === "feed" && pets.length > 0 && (
              <span style={{ fontSize: 13, color: "var(--text3)" }}>🐾 {pets.length}匹と一緒</span>
            )}
          </div>
        </div>

        <div className="content">
          {page === "feed"     && <FeedPage     pets={pets} />}
          {page === "pets"     && <PetsPage     pets={pets} setPets={setPets} />}
          {page === "schedule" && <SchedulePage pets={pets} />}
          {page === "profile"  && <ProfilePage  pets={pets} />}
        </div>
      </div>

      {/* ── 右パネル ── */}
      <div className="right-panel">
        <RightPanel appointments={appointments} pets={pets} />
      </div>

      {/* ── トースト通知 ── */}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
