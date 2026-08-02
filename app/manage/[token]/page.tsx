"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function ManagePage() {
  const params = useParams();
  const token = params.token as string;

  const [appt, setAppt] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"view" | "reschedule">("view");
  const [days, setDays] = useState<any[]>([]);
  const [newDate, setNewDate] = useState<string | null>(null);
  const [newTime, setNewTime] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/manage?token=${token}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setAppt(d.appointment);
        setLoading(false);
      });
  }, [token]);

  function isLocked() {
    if (!appt) return true;
    const apptDate = new Date(`${appt.date}T${appt.start_time}`);
    const diffH = (apptDate.getTime() - Date.now()) / 3600000;
    return diffH < 3;
  }

  async function loadDays() {
    const r = await fetch("/api/availability");
    const d = await r.json();
    setDays(d.days || []);
    setMode("reschedule");
  }

  async function cancelAppt() {
    if (!confirm("לבטל את התור?")) return;
    setBusy(true);
    const res = await fetch("/api/manage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, action: "cancel" }),
    });
    const d = await res.json();
    setBusy(false);
    if (!res.ok) { setError(d.error); return; }
    setDone("התור בוטל בהצלחה.");
  }

  async function confirmReschedule() {
    if (!newDate || !newTime) return;
    setBusy(true);
    const res = await fetch("/api/manage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, action: "reschedule", newDate, newTime }),
    });
    const d = await res.json();
    setBusy(false);
    if (!res.ok) { setError(d.error); return; }
    setDone(`התור עודכן ל-${newDate} בשעה ${newTime}.`);
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-main)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div className="booking-box" style={{ maxWidth: 460, width: "100%", padding: 34 }}>
        <div className="logo" style={{ justifyContent: "center", marginBottom: 24 }}>
          <div className="logo-mark"><div className="pole" /></div>
          <div className="logo-text"><b>KOS</b><span>ניהול התור שלך</span></div>
        </div>

        {loading && <p style={{ color: "var(--muted)", textAlign: "center" }}>טוען…</p>}
        {error && !loading && <p style={{ color: "#e07a5f", textAlign: "center" }}>{error}</p>}

        {done && (
          <div className="confirm-box active">
            <div className="confirm-icon">✓</div>
            <p>{done}</p>
          </div>
        )}

        {appt && !done && (
          <>
            <div className="confirm-details" style={{ margin: "0 0 24px" }}>
              <div><span>שם</span><span>{appt.client_name}</span></div>
              <div><span>תאריך</span><span>{appt.date}</span></div>
              <div><span>שעה</span><span>{appt.start_time.slice(0, 5)}</span></div>
              <div><span>כתובת</span><span>{appt.address}, {appt.city_area}</span></div>
              <div><span>סטטוס</span><span>{appt.status}</span></div>
            </div>

            {isLocked() ? (
              <p style={{ color: "var(--muted)", fontSize: 14, textAlign: "center" }}>
                שינוי או ביטול תור אינו מתאפשר פחות מ-3 שעות לפני המועד. ליצירת קשר דחוף יש לשלוח הודעה בטופס יצירת הקשר באתר.
              </p>
            ) : mode === "view" ? (
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn-outline" style={{ flex: 1 }} onClick={loadDays}>שינוי מועד</button>
                <button className="btn-primary" style={{ flex: 1, borderColor: "#e07a5f" }} onClick={cancelAppt} disabled={busy}>
                  {busy ? "מבטל…" : "ביטול תור"}
                </button>
              </div>
            ) : (
              <>
                <span className="field-label">בחרו תאריך חדש</span>
                <div className="date-row">
                  {days.map((d) => (
                    <div key={d.date} className={`date-pill ${newDate === d.date ? "sel" : ""}`} onClick={() => { setNewDate(d.date); setNewTime(null); }}>
                      <div className="num">{d.date.slice(8, 10)}/{d.date.slice(5, 7)}</div>
                    </div>
                  ))}
                </div>
                {newDate && (
                  <>
                    <span className="field-label">בחרו שעה חדשה</span>
                    <div className="time-row">
                      {days.find((d) => d.date === newDate)?.slots.map((s: any) => (
                        <div key={s.time} className={`time-pill ${!s.available ? "taken" : newTime === s.time ? "sel" : ""}`} onClick={() => s.available && setNewTime(s.time)}>
                          {s.time}
                        </div>
                      ))}
                    </div>
                  </>
                )}
                <button className="btn-primary btn-block" disabled={!newTime || busy} onClick={confirmReschedule} style={{ marginTop: 10 }}>
                  {busy ? "מעדכן…" : "אשר שינוי מועד"}
                </button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
