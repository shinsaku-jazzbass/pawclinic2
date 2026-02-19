import { SPECIES_EMOJI, SPECIES_LABELS, APPT_TYPE_ICONS } from "../../lib/constants";

export default function RightPanel({ appointments, pets }) {
  const upcoming = appointments
    .filter((a) => a.status === "scheduled" && new Date(a.appointment_date) >= new Date())
    .slice(0, 5);

  return (
    <>
      {/* うちの子ウィジェット */}
      <div className="widget">
        <div className="widget-title">🐾 うちの子</div>
        {pets.length === 0 ? (
          <div style={{ fontSize: 13, color: "var(--text3)" }}>ペットを登録してください</div>
        ) : (
          pets.map((p) => (
            <div
              key={p.id}
              style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid var(--border)" }}
            >
              <div style={{ fontSize: 28 }}>{p.avatar_emoji || SPECIES_EMOJI[p.species]}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: "var(--text)" }}>{p.name}</div>
                <div style={{ fontSize: 12, color: "var(--text3)" }}>
                  {SPECIES_LABELS[p.species]}{p.breed ? ` (${p.breed})` : ""}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 次の来院ウィジェット */}
      <div className="widget">
        <div className="widget-title">📅 次の来院</div>
        {upcoming.length === 0 ? (
          <div style={{ fontSize: 13, color: "var(--text3)" }}>予定された来院はありません</div>
        ) : (
          upcoming.map((a) => {
            const d          = new Date(a.appointment_date);
            const isToday    = d.toDateString() === new Date().toDateString();
            const isTomorrow = d.toDateString() === new Date(Date.now() + 86400000).toDateString();
            const label      = isToday ? "今日" : isTomorrow ? "明日" : `${d.getMonth() + 1}/${d.getDate()}`;
            return (
              <div key={a.id} className="upcoming-item">
                <div className="upcoming-dot" style={{ background: isToday ? "var(--rose)" : "var(--mint)" }} />
                <div className="upcoming-info">
                  <div className="day">{APPT_TYPE_ICONS[a.appointment_type]} {a.title}</div>
                  <div className="detail">
                    {a.pet_emoji || SPECIES_EMOJI[a.pet_species]} {a.pet_name}
                    &nbsp;·&nbsp;{label} {a.appointment_time?.slice(0, 5)}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}
