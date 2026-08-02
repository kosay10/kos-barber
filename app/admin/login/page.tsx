"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError("אימייל או סיסמה שגויים");
      return;
    }
    router.push("/admin/dashboard");
    router.refresh();
  }

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "var(--bg-main)", padding: 24,
    }}>
      <form onSubmit={handleLogin} className="booking-box" style={{ maxWidth: 380, width: "100%", padding: 36 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div className="logo" style={{ justifyContent: "center", marginBottom: 10 }}>
            <div className="logo-mark"><div className="pole" /></div>
            <div className="logo-text"><b>KOS</b><span>ADMIN</span></div>
          </div>
          <p style={{ color: "var(--muted)", fontSize: 14 }}>כניסה לדשבורד הניהול</p>
        </div>
        <div className="form-grid full">
          <input className="finput" type="email" placeholder="אימייל" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="form-grid full" style={{ marginTop: 0 }}>
          <input className="finput" type="password" placeholder="סיסמה" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        {error && <p style={{ color: "#e07a5f", fontSize: 14, marginBottom: 14 }}>{error}</p>}
        <button type="submit" className="btn-primary btn-block" disabled={loading}>
          {loading ? "מתחבר…" : "כניסה"}
        </button>
      </form>
    </div>
  );
}
