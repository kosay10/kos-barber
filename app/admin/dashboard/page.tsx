"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Appointment, Availability, BlockedSlot } from "@/lib/booking";

const supabase = createClient();

export default function DashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"schedule" | "availability" | "messages" | "history">("schedule");

  async function logout() {
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-main)", paddingBottom: 60 }}>
      <div style={{
        borderBottom: "1px solid var(--border)", position: "sticky", top: 0, zIndex: 10,
        background: "rgba(18,18,18,0.9)", backdropFilter: "blur(10px)",
      }}>
        <div className="wrap" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 24px" }}>
          <div className="logo">
            <div className="logo-mark"><div className="pole" /></div>
            <div className="logo-text"><b>KOS</b><span>ADMIN DASHBOARD</span></div>
          </div>
          <button onClick={logout} className="btn-outline" style={{ padding: "8px 18px", fontSize: 13 }}>יציאה</button>
        </div>
        <div className="wrap" style={{ display: "flex", gap: 6, paddingBottom: 4, overflowX: "auto" }}>
          {[
            { id: "schedule", label: "לוח זמנים" },
            { id: "availability", label: "ניהול זמינות" },
            { id: "messages", label: "הודעות" },
            { id: "history", label: "היסטוריה" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as any)}
              style={{
                padding: "10px 18px", background: "none", border: "none", cursor: "pointer",
                color: tab === t.id ? "var(--gold)" : "var(--muted)",
                borderBottom: tab === t.id ? "2px solid var(--gold)" : "2px solid transparent",
                fontFamily: "Heebo, sans-serif", fontWeight: 600, fontSize: 14, whiteSpace: "nowrap",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="wrap" style={{ paddingTop: 32 }}>
        {tab === "schedule" && <ScheduleTab />}
        {tab === "availability" && <AvailabilityTab />}
        {tab === "messages" && <MessagesTab />}
        {tab === "history" && <HistoryTab />}
      </div>
    </div>
  );
}

/* ---------------- Schedule ---------------- */
function ScheduleTab() {
  const [appts, setAppts] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const today = new Date().toISOString().slice(0, 10);
    const { data } = await supabase
      .from("appointments")
      .select("*")
      .in("status", ["confirmed", "changed"])
      .gte("date", today)
      .order("date", { ascending: true })
      .order("start_time", { ascending: true });
    setAppts(data || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function cancelAppt(id: string) {
    if (!confirm("לבטל את התור הזה?")) return;
    await supabase.from("appointments").update({ status: "cancelled_barber" }).eq("id", id);
    load();
  }

  if (loading) return <p style={{ color: "var(--muted)" }}>טוען…</p>;
  if (appts.length === 0) return <p style={{ color: "var(--muted)" }}>אין תורים קרובים.</p>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {appts.map((a) => {
        const fullAddr = `${a.address}, ${a.city_area}`;
        const wazeLink = `https://waze.com/ul?q=${encodeURIComponent(fullAddr)}`;
        const mapsLink = `https://maps.google.com/?q=${encodeURIComponent(fullAddr)}`;
        return (
          <div key={a.id} className="bcard" style={{ padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ fontFamily: "'Frank Ruhl Libre',serif", fontSize: 19, fontWeight: 700 }}>
                  {a.client_name} {a.status === "changed" && <span style={{ color: "var(--gold)", fontSize: 12 }}>(שונה)</span>}
                </div>
                <div style={{ color: "var(--muted)", fontSize: 14, marginTop: 4 }}>
                  {a.date} · {a.start_time.slice(0, 5)}–{a.end_time.slice(0, 5)}
                </div>
                <div style={{ color: "var(--muted)", fontSize: 14, marginTop: 2 }}>{fullAddr}</div>
                {a.notes && <div style={{ color: "var(--muted)", fontSize: 13, marginTop: 2 }}>הערות: {a.notes}</div>}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignContent: "flex-start" }}>
                <a href={wazeLink} target="_blank" className="btn-outline" style={{ padding: "8px 14px", fontSize: 13 }}>🚗 Waze</a>
                <a href={mapsLink} target="_blank" className="btn-outline" style={{ padding: "8px 14px", fontSize: 13 }}>📍 Maps</a>
                <a href={`tel:${a.client_phone}`} className="btn-outline" style={{ padding: "8px 14px", fontSize: 13 }}>📞 חיוג</a>
                <button onClick={() => cancelAppt(a.id)} className="btn-outline" style={{ padding: "8px 14px", fontSize: 13, borderColor: "#e07a5f", color: "#e07a5f" }}>❌ בטל</button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Availability manager ---------------- */
function AvailabilityTab() {
  const [days, setDays] = useState<Availability[]>([]);
  const [blocked, setBlocked] = useState<BlockedSlot[]>([]);
  const [newDate, setNewDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("20:00");
  const [blockDate, setBlockDate] = useState("");
  const [blockTime, setBlockTime] = useState("");
  const [blockReason, setBlockReason] = useState("");

  async function load() {
    const today = new Date().toISOString().slice(0, 10);
    const { data: a } = await supabase.from("availability").select("*").gte("date", today).order("date");
    const { data: b } = await supabase.from("blocked_slots").select("*").gte("date", today).order("date");
    setDays(a || []);
    setBlocked(b || []);
  }
  useEffect(() => { load(); }, []);

  async function addDay() {
    if (!newDate) return;
    await supabase.from("availability").upsert(
      { date: newDate, is_open: true, start_time: startTime, end_time: endTime },
      { onConflict: "date" }
    );
    setNewDate("");
    load();
  }

  async function toggleDay(id: string, isOpen: boolean) {
    await supabase.from("availability").update({ is_open: !isOpen }).eq("id", id);
    load();
  }

  async function deleteDay(id: string) {
    await supabase.from("availability").delete().eq("id", id);
    load();
  }

  async function addBlock() {
    if (!blockDate || !blockTime) return;
    await supabase.from("blocked_slots").insert({ date: blockDate, start_time: blockTime, reason: blockReason || null });
    setBlockDate(""); setBlockTime(""); setBlockReason("");
    load();
  }

  async function deleteBlock(id: string) {
    await supabase.from("blocked_slots").delete().eq("id", id);
    load();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 40, paddingBottom: 40 }}>
      <div>
        <h3 style={{ fontFamily: "'Frank Ruhl Libre',serif", fontSize: 20, marginBottom: 16 }}>הוספת יום פתוח</h3>
        <div className="contact-form" style={{ maxWidth: 520 }}>
          <div className="form-grid">
            <input type="date" className="finput" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
            <div style={{ display: "flex", gap: 8 }}>
              <input type="time" className="finput" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
              <input type="time" className="finput" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </div>
          </div>
          <button className="btn-primary btn-block" onClick={addDay}>הוסף / עדכן יום</button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 20 }}>
          {days.map((d) => (
            <div key={d.id} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              border: "1px solid var(--border)", borderRadius: 8, padding: "12px 16px",
            }}>
              <span>{d.date} · {d.start_time.slice(0, 5)}–{d.end_time.slice(0, 5)} {!d.is_open && <span style={{ color: "#e07a5f" }}>(סגור)</span>}</span>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => toggleDay(d.id, d.is_open)} className="btn-outline" style={{ padding: "6px 12px", fontSize: 12 }}>
                  {d.is_open ? "סגור יום" : "פתח יום"}
                </button>
                <button onClick={() => deleteDay(d.id)} className="btn-outline" style={{ padding: "6px 12px", fontSize: 12, borderColor: "#e07a5f", color: "#e07a5f" }}>מחק</button>
              </div>
            </div>
          ))}
          {days.length === 0 && <p style={{ color: "var(--muted)" }}>אין ימים פתוחים כרגע.</p>}
        </div>
      </div>

      <div>
        <h3 style={{ fontFamily: "'Frank Ruhl Libre',serif", fontSize: 20, marginBottom: 16 }}>חסימת שעה בתוך יום פתוח</h3>
        <div className="contact-form" style={{ maxWidth: 520 }}>
          <div className="form-grid">
            <input type="date" className="finput" value={blockDate} onChange={(e) => setBlockDate(e.target.value)} />
            <input type="time" className="finput" value={blockTime} onChange={(e) => setBlockTime(e.target.value)} />
          </div>
          <div className="form-grid full">
            <input className="finput" placeholder="סיבה (לא חובה) — למשל הפסקה" value={blockReason} onChange={(e) => setBlockReason(e.target.value)} />
          </div>
          <button className="btn-primary btn-block" onClick={addBlock}>חסום שעה</button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 20 }}>
          {blocked.map((b) => (
            <div key={b.id} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              border: "1px solid var(--border)", borderRadius: 8, padding: "12px 16px",
            }}>
              <span>{b.date} · {b.start_time.slice(0, 5)} {b.reason && `— ${b.reason}`}</span>
              <button onClick={() => deleteBlock(b.id)} className="btn-outline" style={{ padding: "6px 12px", fontSize: 12, borderColor: "#e07a5f", color: "#e07a5f" }}>מחק</button>
            </div>
          ))}
          {blocked.length === 0 && <p style={{ color: "var(--muted)" }}>אין שעות חסומות.</p>}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Messages ---------------- */
function MessagesTab() {
  const [messages, setMessages] = useState<any[]>([]);

  async function load() {
    const { data } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
    setMessages(data || []);
  }
  useEffect(() => { load(); }, []);

  async function markHandled(id: string, handled: boolean) {
    await supabase.from("contact_messages").update({ is_handled: !handled }).eq("id", id);
    load();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingBottom: 40 }}>
      {messages.map((m) => (
        <div key={m.id} className="bcard" style={{ padding: 20, opacity: m.is_handled ? 0.55 : 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <div>
              <div style={{ fontWeight: 700 }}>{m.name} · <a href={`tel:${m.phone}`} style={{ color: "var(--gold)" }}>{m.phone}</a></div>
              <div style={{ color: "var(--muted)", fontSize: 14, marginTop: 6 }}>{m.message}</div>
              <div style={{ color: "#6b6b70", fontSize: 12, marginTop: 6 }}>{new Date(m.created_at).toLocaleString("he-IL")}</div>
            </div>
            <button onClick={() => markHandled(m.id, m.is_handled)} className="btn-outline" style={{ padding: "8px 14px", fontSize: 13, height: "fit-content" }}>
              {m.is_handled ? "סמן כלא טופל" : "סמן כטופל"}
            </button>
          </div>
        </div>
      ))}
      {messages.length === 0 && <p style={{ color: "var(--muted)" }}>אין הודעות.</p>}
    </div>
  );
}

/* ---------------- History ---------------- */
function HistoryTab() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Appointment[]>([]);

  async function search() {
    let q = supabase.from("appointments").select("*").order("date", { ascending: false }).limit(50);
    if (query.trim()) {
      q = q.or(`client_name.ilike.%${query}%,client_phone.ilike.%${query}%`);
    }
    const { data } = await q;
    setResults(data || []);
  }
  useEffect(() => { search(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const statusLabel: Record<string, string> = {
    confirmed: "מאושר", changed: "שונה", completed: "הושלם",
    cancelled_client: "בוטל ע\"י לקוח", cancelled_barber: "בוטל ע\"י הספר",
  };

  return (
    <div style={{ paddingBottom: 40 }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 24, maxWidth: 460 }}>
        <input className="finput" placeholder="חיפוש לפי שם או טלפון" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && search()} />
        <button className="btn-outline" onClick={search} style={{ padding: "0 20px", whiteSpace: "nowrap" }}>חפש</button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {results.map((a) => (
          <div key={a.id} style={{ border: "1px solid var(--border)", borderRadius: 8, padding: "12px 16px", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
            <span>{a.client_name} · {a.client_phone}</span>
            <span style={{ color: "var(--muted)" }}>{a.date} {a.start_time.slice(0, 5)}</span>
            <span style={{ color: "var(--gold)" }}>{statusLabel[a.status] || a.status}</span>
          </div>
        ))}
        {results.length === 0 && <p style={{ color: "var(--muted)" }}>אין תוצאות.</p>}
      </div>
    </div>
  );
}
