import { useState, useEffect, useCallback } from "react";
import { apiFetch } from "../../lib/api";
import { SPECIES_EMOJI, APPT_TYPES, APPT_TYPE_ICONS } from "../../lib/constants";
import AppointmentFormModal from "./AppointmentFormModal";
import LoadingDots          from "../ui/LoadingDots";

export default function SchedulePage({ pets }) {
  const today = new Date();
  const [year,         setYear]         = useState(today.getFullYear());
  const [month,        setMonth]        = useState(today.getMonth() + 1);
  const [appointments, setAppointments] = useState([]);
  const [modal,        setModal]        = useState(null);
  const [loading,      setLoading]      = useState(true);

  const loadAppts = useCallback(() => {
    const m = `${year}-${String(month).padStart(2, "0")}`;
    setLoading(true);
    apiFetch(`/appointments.php?month=${m}`)
      .then((r) => r.json())
      .then((d) => { if (d.success) setAppointments(d.appointments); })
      .finally(() => setLoading(false));
  }, [year, month]);

  useEffect(() => { loadAppts(); }, [loadAppts]);

  const prevMonth = () => {
    if (month === 1) { setYear((y) => y - 1); setMonth(12); }
    else setMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (month === 12) { setYear((y) => y + 1); setMonth(1); }
    else setMonth((m) => m + 1);
  };

  const handleSaved = (a) => {
    setAppointments((prev) =>
      prev.find((x) => x.id === a.id)
        ? prev.map((x) => (x.id === a.id ? a : x))
        : [...prev, a].sort((x, y) => (x.appointment_date > y.appointment_date ? 1 : -1))
    );
  };

  const handleDelete = async (id) => {
    if (!confirm("この予約を削除しますか？")) return;
    await apiFetch(`/appointments.php?id=${id}`, { method: "DELETE" });
    setAppointments((prev) => prev.filter((a) => a.id !== id));
  };

  // カレンダー計算
  const firstDay    = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const apptByDay   = {};
  appointments.forEach((a) => {
    const d = parseInt(a.appointment_date.split("-")[2]);
    if (!apptByDay[d]) apptByDay[d] = [];
    apptByDay[d].push(a);
  });

  return (
    <div>
      {/* ページヘッダー */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div style={{ fontFamily: "var(--font-head)", fontSize: 16, fontWeight: 800, color: "var(--text2)" }}>
          来院スケジュール
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setModal("add")}>+ 予約を追加</button>
      </div>

      {/* カレンダー */}
      <div className="card card-pad" style={{ marginBottom: 20 }}>
        <div className="cal-header">
          <button className="btn-icon" onClick={prevMonth}>◀</button>
          <div className="cal-month">{year}年{month}月</div>
          <button className="btn-icon" onClick={nextMonth}>▶</button>
        </div>
        <div className="cal-grid">
          {["日","月","火","水","木","金","土"].map((d) => (
            <div key={d} className="cal-dow">{d}</div>
          ))}
          {Array(firstDay).fill(null).map((_, i) => (
            <div key={`empty-${i}`} className="cal-day empty" />
          ))}
          {Array(daysInMonth).fill(null).map((_, i) => {
            const d       = i + 1;
            const isToday = year === today.getFullYear() && month === today.getMonth() + 1 && d === today.getDate();
            return (
              <div key={d} className={`cal-day ${isToday ? "today" : ""} ${apptByDay[d] ? "has-appt" : ""}`}>
                {d}
              </div>
            );
          })}
        </div>
      </div>

      {/* 予約リスト */}
      <div className="appt-list">
        <div style={{ fontFamily: "var(--font-head)", fontSize: 14, fontWeight: 800, color: "var(--text2)", marginBottom: 12 }}>
          {month}月の予約一覧 ({appointments.length}件)
        </div>

        {loading ? (
          <LoadingDots />
        ) : appointments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📅</div>
            <div className="empty-title">この月の予約はありません</div>
            <div className="empty-sub">来院予約を追加してみましょう</div>
          </div>
        ) : (
          appointments.map((a) => {
            const d = new Date(a.appointment_date);
            return (
              <div key={a.id} className={`appt-item ${a.status === "cancelled" ? "status-cancelled" : ""}`}>
                <div className="appt-time-col">
                  <div className="appt-time">{a.appointment_time?.slice(0, 5)}</div>
                  <div className="appt-date-s">{d.getMonth() + 1}/{d.getDate()}</div>
                </div>
                <div className="appt-body">
                  <div className="appt-title">
                    {APPT_TYPE_ICONS[a.appointment_type]} {a.title}
                    <span className={`appt-type-badge status-${a.status}`}>
                      {a.status === "scheduled" ? "予約済み" : a.status === "completed" ? "完了" : "キャンセル"}
                    </span>
                  </div>
                  <div className="appt-pet">
                    {a.pet_emoji || SPECIES_EMOJI[a.pet_species]} {a.pet_name}
                    <span style={{ marginLeft: 4, background: "var(--cream2)", padding: "2px 8px", borderRadius: 20 }}>
                      {APPT_TYPES[a.appointment_type]}
                    </span>
                  </div>
                  {a.notes && (
                    <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 4 }}>{a.notes}</div>
                  )}
                </div>
                <div className="appt-actions">
                  <button className="btn-icon" style={{ fontSize: 14 }} onClick={() => setModal(a)}>✏️</button>
                  <button className="btn-icon" style={{ fontSize: 14 }} onClick={() => handleDelete(a.id)}>🗑️</button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {modal && (
        <AppointmentFormModal
          appt={modal === "add" ? null : modal}
          pets={pets}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
