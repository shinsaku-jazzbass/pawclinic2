import { useState } from "react";
import { apiFetch } from "../../lib/api";
import { SPECIES_EMOJI, APPT_TYPES } from "../../lib/constants";

export default function AppointmentFormModal({ appt, pets, onClose, onSaved }) {
  const init = appt
    ? {
        pet_id:           appt.pet_id,
        appointment_date: appt.appointment_date,
        appointment_time: appt.appointment_time?.slice(0, 5),
        appointment_type: appt.appointment_type,
        title:            appt.title,
        notes:            appt.notes || "",
        status:           appt.status,
      }
    : {
        pet_id: "", appointment_date: "", appointment_time: "",
        appointment_type: "checkup", title: "", notes: "", status: "scheduled",
      };

  const [form,    setForm]    = useState(init);
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const f = (k) => ({
    value: form[k] || "",
    onChange: (e) => setForm({ ...form, [k]: e.target.value }),
  });

  const submit = async () => {
    if (!form.pet_id || !form.appointment_date || !form.appointment_time || !form.title.trim()) {
      setError("必須項目をすべて入力してください");
      return;
    }
    setLoading(true);
    const url = appt ? `/appointments.php?id=${appt.id}` : "/appointments.php";
    const r = await apiFetch(url, { method: appt ? "PUT" : "POST", body: JSON.stringify(form) });
    const d = await r.json();
    setLoading(false);
    if (d.success) { onSaved(d.appointment); onClose(); }
    else setError(d.message);
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3 className="modal-title">{appt ? "予約を編集" : "来院予約を追加"}</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert alert-error">⚠ {error}</div>}

          <div className="form-group">
            <label className="form-label">ペット *</label>
            <select className="form-input form-select" {...f("pet_id")}>
              <option value="">選択してください</option>
              {pets.map((p) => (
                <option key={p.id} value={p.id}>{SPECIES_EMOJI[p.species]} {p.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">来院タイトル *</label>
            <input className="form-input" {...f("title")} placeholder="混合ワクチン接種" />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">予約日 *</label>
              <input className="form-input" type="date" {...f("appointment_date")} />
            </div>
            <div className="form-group">
              <label className="form-label">時間 *</label>
              <input className="form-input" type="time" {...f("appointment_time")} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">来院種別</label>
              <select className="form-input form-select" {...f("appointment_type")}>
                {Object.entries(APPT_TYPES).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">ステータス</label>
              <select className="form-input form-select" {...f("status")}>
                <option value="scheduled">予約済み</option>
                <option value="completed">完了</option>
                <option value="cancelled">キャンセル</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">メモ</label>
            <textarea
              className="form-input" {...f("notes")}
              rows={3} style={{ resize: "vertical" }}
              placeholder="持参物、注意事項など..."
            />
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button className="btn btn-secondary" onClick={onClose}>キャンセル</button>
            <button className="btn btn-primary" onClick={submit} disabled={loading}>
              {loading ? "保存中..." : "📅 保存"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
