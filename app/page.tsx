"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const GALLERY_FILES = [
  "IMG_7988", "IMG_7956", "IMG_4610", "IMG_4738", "IMG_4741",
  "IMG_2517", "IMG_3442", "IMG_4490", "IMG_6509", "IMG_8505", "IMG_1727",
];
const LABELS = [
  "פייד + קליעות", "דרופ פייד טקסטורי", "באז פייד קלאסי", "קרופ טקסטורי", "קרופ + פייד",
  "פייד עם שיק צד", "פרינג' פייד", "פרינג' + שיק צד", "פייד מסוגנן", "שיק צד קלאסי", "באז פייד + קו חד",
];
const img = (f: string) => `/images/${f}.jpg`;

type DaySlots = { date: string; slots: { time: string; available: boolean }[] };

export default function HomePage() {
  return (
    <>
      <Header />
      <Hero />
      <Filmstrip />
      <About />
      <Services />
      <ValueProps />
      <Gallery />
      <Promo />
      <Process />
      <Booking />
      <Contact />
      <Footer />
      <MobileCta />
    </>
  );
}

/* ---------------- Header ---------------- */
function Header() {
  return (
    <header>
      <div className="headerbar">
        <div className="logo">
          <div className="logo-mark"><div className="pole" /></div>
          <div className="logo-text"><b>KOS</b><span>NEW&nbsp;BARBER&nbsp;EXPERIENCE</span></div>
        </div>
        <nav>
          <a href="#about">אודות</a>
          <a href="#services">שירותים</a>
          <a href="#gallery">גלריה</a>
          <a href="#process">איך זה עובד</a>
          <a href="#contact">צור קשר</a>
        </nav>
        <a href="#booking" className="navcta">קבע תור עכשיו</a>
      </div>
    </header>
  );
}

/* ---------------- Hero ---------------- */
function Hero() {
  return (
    <section className="hero">
      <div className="hero-bg-layer l1" style={{ backgroundImage: `url('${img("IMG_7956")}')` }} />
      <div className="hero-bg-layer l2" style={{ backgroundImage: `url('${img("IMG_6509")}')` }} />
      <div className="hero-bg-layer l3" style={{ backgroundImage: `url('${img("IMG_3442")}')` }} />
      <div className="hero-bg-shade" />
      <div className="wrap">
        <div className="hero-grid">
          <div>
            <span className="eyebrow">מסורת קלאסית · דיוק מודרני</span>
            <h1>כש<em>דיוק</em><br />הופך לאומנות</h1>
            <p className="lead">מגיעים אליך עם ציוד מקצועי וסטרילי, ונותנים לך תספורת מדויקת ברוגע של הבית — בלי פקקים, בלי לחפש חניה, בלי לחכות בתור.</p>
            <div className="badges">
              <div className="trust-badge">ספר משנה 2020</div>
              <div className="badge"><b>לוד</b><span>והסביבה הקרובה</span></div>
            </div>
            <div className="cta-row">
              <a href="#booking" className="btn-primary pill-btn">קבעו תור עכשיו</a>
              <a href="#gallery" className="btn-outline pill-btn">צפו בעבודות</a>
            </div>
          </div>
          <div className="hero-card">
            <div className="duo">
              <img src={img("KOS_1")} alt="הספר בעבודה" />
              <div className="duo-tint" />
              <div className="duo-vignette" />
            </div>
            <div className="hero-card-tag">
              <div><div className="t1">KOS</div><div className="t2">New Barber Experience</div></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Filmstrip ---------------- */
function Filmstrip() {
  const all = [...GALLERY_FILES, "KOS_1", "KOS_2", "KOS_3"];
  const seq = [...all, ...all, ...all];
  return (
    <div className="filmstrip">
      <div className="filmtrack">
        {seq.map((f, i) => (
          <div className="filmitem" key={i}>
            <img
              src={img(f)}
              style={{ filter: "grayscale(75%) sepia(20%) saturate(1.3) contrast(1.05) brightness(0.85)" }}
              alt=""
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- About ---------------- */
function About() {
  return (
    <section className="about" id="about">
      <div className="wrap">
        <div className="about-grid">
          <div className="about-photo-wrap">
            <div className="ghost">K</div>
            <div className="about-photo duo">
              <img src={img("KOS_2")} alt="הספר בעבודה" />
              <div className="duo-tint" />
              <div className="duo-vignette" />
              <div className="frame" />
              <div className="name-plate">
                <div><b>אודות</b></div>
              </div>
            </div>
          </div>
          <div className="about-text">
            <h2 style={{ fontSize: "clamp(26px,3vw,40px)", fontWeight: 700, marginBottom: 22 }}>
              דיוק, ניקיון ואווירה אישית — בבית שלך
            </h2>
            <p>
              ספר גברים עם דגש על <b>פייד נקי, קווי עבודה חדים ועיצוב זקן</b> — מספר משנת 2020,
              ומגיע אליכם הביתה עם תיק ציוד מקצועי, מכונות מחודדות וסטנדרט היגיינה מלא לכל לקוח.
            </p>
            <p>
              בלי פקקים, בלי לחפש חניה, בלי לחכות בתור. יושבים בנוח בבית, והתספורת מגיעה אליכם.
              כל תור מתוכנן בקפידה כדי שתקבלו תשומת לב מלאה, בלי לחץ ובלי למהר.
            </p>
            <div className="stat-row">
              <div className="stat"><b>2020</b><span>ספר משנה</span></div>
              <div className="stat"><b>100%</b><span>ציוד סטרילי</span></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Gallery + Lightbox ---------------- */
function Gallery() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [tilt, setTilt] = useState<Record<number, string>>({});

  const onMove = (i: number, e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    setTilt((t) => ({ ...t, [i]: `perspective(600px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) scale(1.02)` }));
  };
  const onLeave = (i: number) => setTilt((t) => ({ ...t, [i]: "perspective(600px) rotateY(0) rotateX(0) scale(1)" }));

  return (
    <section id="gallery">
      <div className="wrap">
        <div className="section-head center">
          <span className="kicker">גלריית עבודות</span>
          <div className="ornament center"><span /></div>
          <h2>כל תספורת מספרת סיפור</h2>
          <p>מבחר מהעבודות האחרונות — פייד, קרופ, וקווים חדים. לחצו על תמונה להגדלה.</p>
        </div>
        <div className="gallery-grid">
          {GALLERY_FILES.map((f, i) => (
            <div
              key={f}
              className="gitem"
              style={{ transform: tilt[i] }}
              onMouseMove={(e) => onMove(i, e)}
              onMouseLeave={() => onLeave(i)}
              onClick={() => setOpenIdx(i)}
            >
              <img src={img(f)} alt={LABELS[i]} />
              <div className="corner c1" /><div className="corner c2" />
              <div className="overlay"><span>{LABELS[i]}</span></div>
            </div>
          ))}
        </div>
      </div>

      {openIdx !== null && (
        <Lightbox
          idx={openIdx}
          onClose={() => setOpenIdx(null)}
          onPrev={() => setOpenIdx((i) => (i! + 1) % GALLERY_FILES.length)}
          onNext={() => setOpenIdx((i) => (i! - 1 + GALLERY_FILES.length) % GALLERY_FILES.length)}
        />
      )}
    </section>
  );
}

function Lightbox({ idx, onClose, onPrev, onNext }: { idx: number; onClose: () => void; onPrev: () => void; onNext: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, onPrev, onNext]);

  return (
    <div className="lightbox active" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="close" onClick={onClose}>✕</div>
      <div className="nav-btn prev" onClick={onPrev}>›</div>
      <img src={img(GALLERY_FILES[idx])} alt="" />
      <div className="nav-btn next" onClick={onNext}>‹</div>
    </div>
  );
}

/* ---------------- Benefits ---------------- */
function Services() {
  const [filter, setFilter] = useState("הכל");
  const filters = ["הכל", "תספורת גברים", "עיצוב זקן", "פייד וקרופ", "חבילת פרימיום"];
  const items = [
    { icon: <IconRazor />, title: "תספורת גברים מעוצבת", text: "התאמה מלאה לתווי הפנים ולסגנון האישי שלך.", cat: "תספורת גברים" },
    { icon: <IconShears />, title: "עיצוב ופיסול זקן", text: "דיוק מקסימלי עם סכין גילוח קלאסית וקווי עבודה חדים.", cat: "עיצוב זקן" },
    { icon: <IconDoor />, title: "פייד ודירוגים", text: "טכניקת דירוג נקייה ומדויקת ללא פשרות.", cat: "פייד וקרופ" },
    { icon: <IconWatch />, title: "שירות עד הבית", text: "נוחות מקסימלית באזור לוד והסביבה — מגיעים אליכם.", cat: "חבילת פרימיום" },
  ];
  const shown = filter === "הכל" ? items : items.filter((i) => i.cat === filter);

  return (
    <section id="services" style={{ background: "rgba(255,255,255,0.012)" }}>
      <div className="wrap">
        <div className="section-head center">
          <span className="kicker">השירותים שלנו</span>
          <div className="ornament center"><span /></div>
          <h2>כל מה שהשיער והזקן שלך צריכים</h2>
        </div>
        <div className="filter-row">
          {filters.map((f) => (
            <div key={f} className={`filter-pill ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>{f}</div>
          ))}
        </div>
        <div className="benefits-grid">
          {shown.map((it, i) => (
            <div className="bcard" key={i}>
              <div className="bicon">{it.icon}</div>
              <h3>{it.title}</h3>
              <p>{it.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ValueProps() {
  return (
    <section>
      <div className="wrap">
        <div className="value-grid">
          <div className="value-card">
            <h3>אפס זמן המתנה</h3>
            <p>התור שלכם מוקדש 100% רק לכם. בלי פקקים ובלי לחפש חניה — כבר בדרך אליכם.</p>
          </div>
          <div className="value-card">
            <h3>ציוד מקצועי וסטרילי</h3>
            <p>היגיינה ללא פשרות. מגיעים אליכם עם כל הציוד הדרוש, מחוטא ומוכן.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function IconDoor() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 22.5V4.5c0-.6.4-1 1-1h9.5c.6 0 1 .4 1 1v18" />
      <path d="M4.5 22.5h17" />
      <circle cx="14.2" cy="13" r="1.1" fill="currentColor" stroke="none" />
      <path d="M8.5 6v3.5M17.5 6v3.5" strokeWidth=".8" opacity=".6" />
    </svg>
  );
}
function IconWatch() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="13" cy="14" r="8.2" />
      <path d="M13 9.3V14l3.4 2" />
      <path d="M11 2.6h4M13 2.6v2.4" />
      <path d="M5.3 6.3l1.6 1.6M20.7 6.3l-1.6 1.6" strokeWidth=".9" opacity=".7" />
    </svg>
  );
}
function IconRazor() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 13.2 15 4.4c1-.75 2.4-.7 3.3.15.9.85.95 2.25.1 3.15L8 18.5" />
      <path d="M8 18.5 4.3 21c-.5.35-1.15.15-1.35-.4L2 17.6c-.2-.5.05-1.05.55-1.25L5.6 15" />
      <path d="M15 4.4l3.4 3.3" strokeWidth=".8" opacity=".65" />
    </svg>
  );
}
function IconShears() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="5.2" cy="6" r="2.1" />
      <circle cx="5.2" cy="20" r="2.1" />
      <path d="M6.8 7.3 21 19M6.8 18.7 21 6.6" />
      <path d="M13.5 13h1.2" strokeWidth=".8" opacity=".55" />
    </svg>
  );
}
function IconPin() {
  return (
    <svg width="18" height="18" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 23s7.5-7.9 7.5-13.6a7.5 7.5 0 1 0-15 0C5.5 15.1 13 23 13 23z" />
      <circle cx="13" cy="9.4" r="2.6" />
    </svg>
  );
}
function IconCalendar() {
  return (
    <svg width="18" height="18" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="5.5" width="19" height="17" rx="1.5" />
      <path d="M3.5 10.5h19" />
      <path d="M8 3v4.5M18 3v4.5" />
      <path d="M8 15h2.2M13 15h2.2M17.8 15h.2M8 18.6h2.2M13 18.6h2.2" strokeWidth=".9" opacity=".7" />
    </svg>
  );
}
function IconEnvelope() {
  return (
    <svg width="18" height="18" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="6" width="20" height="14" rx="1.5" />
      <path d="M3.6 7 13 14.2 22.4 7" />
    </svg>
  );
}

/* ---------------- Process ---------------- */
/* ---------------- Promo (light contrast section) ---------------- */
function Promo() {
  return (
    <section className="promo">
      <div className="wrap">
        <div className="promo-grid">
          <div>
            <span className="kicker">חוסכים זמן, שומרים על הסטייל</span>
            <h2 style={{ fontSize: "clamp(26px,3vw,38px)", fontWeight: 700, marginBottom: 18 }}>
              קובעים תור בקליק, נהנים מהתספורת אצלכם בבית
            </h2>
            <p style={{ fontSize: 16, lineHeight: 1.7 }}>
              בלי לצאת מהבית, בלי לתאם חופש מהעבודה סביב שעות פתיחה — מגיעים אליכם בזמן שנוח לכם,
              עם אותה רמת דיוק שהייתם מצפים לה בכל מספרה מובילה.
            </p>
            <div className="promo-badge-row">
              <div className="avatar-stack">
                <img src={img("IMG_7988")} alt="" />
                <img src={img("IMG_4610")} alt="" />
                <img src={img("IMG_3442")} alt="" />
              </div>
              <span>לקוחות קבועים בלוד והסביבה</span>
            </div>
          </div>
          <div className="promo-visual">
            <img src={img("KOS_3")} alt="בעבודה" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Process() {
  return (
    <section id="process">
      <div className="wrap">
        <div className="section-head center">
          <span className="kicker">התהליך</span>
          <div className="ornament center"><span /></div>
          <h2>איך זה עובד?</h2>
        </div>
        <div className="process-wrap">
          <div className="pstep">
            <div className="pnum">01</div>
            <h3>בוחרים תאריך ושעה</h3>
            <p>נכנסים למערכת ההזמנות ובוחרים מתוך התאריכים והשעות הפנויות.</p>
          </div>
          <div className="pstep">
            <div className="pnum">02</div>
            <h3>מזינים פרטים</h3>
            <p>כתובת מדויקת, מספר טלפון והערות הגעה (חניה, קומה, קוד לבניין).</p>
          </div>
          <div className="pstep">
            <div className="pnum">03</div>
            <h3>מגיעים אליכם</h3>
            <p>מקבלים אישור מיידי ולינק אישי לניהול התור. מגיעים בדיוק בזמן.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Booking (real, wired to API) ---------------- */
function Booking() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState<DaySlots[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", address: "", city: "לוד", notes: "" });
  const [terms, setTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<{ date: string; time: string; token: string } | null>(null);

  useEffect(() => {
    fetch("/api/availability")
      .then((r) => r.json())
      .then((data) => {
        setDays(data.days || []);
        if (data.days?.length) setSelectedDate(data.days[0].date);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const currentDay = days.find((d) => d.date === selectedDate);

  useEffect(() => {
    if (currentDay) {
      const firstAvail = currentDay.slots.find((s) => s.available);
      setSelectedTime(firstAvail ? firstAvail.time : null);
    }
  }, [selectedDate]); // eslint-disable-line react-hooks/exhaustive-deps

  const formatDateLabel = (dateStr: string) => {
    const d = new Date(dateStr + "T00:00:00");
    const dayNames = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"];
    const monthNames = ["ינו׳", "פבר׳", "מרץ", "אפר׳", "מאי", "יונ׳", "יול׳", "אוג׳", "ספט׳", "אוק׳", "נוב׳", "דצמ׳"];
    return { day: dayNames[d.getDay()], num: d.getDate(), month: monthNames[d.getMonth()] };
  };

  async function submitBooking() {
    setError(null);
    if (!terms) { setError("יש לאשר את תנאי השירות והביטול לפני שליחת ההזמנה."); return; }
    if (!selectedDate || !selectedTime) { setError("יש לבחור תאריך ושעה."); return; }
    if (!form.name || !form.phone || !form.address) { setError("יש למלא את כל השדות החיוניים."); return; }

    setSubmitting(true);
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name, phone: form.phone, address: form.address, city: form.city,
          notes: form.notes, date: selectedDate, time: selectedTime, termsAccepted: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "שגיאה בשמירת התור");
        if (data.error?.includes("נתפס")) {
          const r2 = await fetch("/api/availability");
          const d2 = await r2.json();
          setDays(d2.days || []);
        }
        setSubmitting(false);
        return;
      }
      setConfirmed({ date: selectedDate, time: selectedTime, token: data.manage_token });
      setStep(3);
    } catch {
      setError("שגיאת רשת, נסה שוב");
    }
    setSubmitting(false);
  }

  return (
    <section className="booking" id="booking">
      <div className="wrap">
        <div className="section-head center">
          <span className="kicker">הזמנת תור</span>
          <div className="ornament center"><span /></div>
          <h2>קבעו את התור שלכם</h2>
          <p>בחרו תאריך ושעה פנויים, מלאו פרטים וקבלו אישור מיידי.</p>
        </div>

        <div className="booking-box">
          <div className="booking-steps">
            <div className={`bstep ${step === 1 ? "active" : ""}`}><span className="n">1</span>תאריך ושעה</div>
            <div className={`bstep ${step === 2 ? "active" : ""}`}><span className="n">2</span>פרטים אישיים</div>
            <div className={`bstep ${step === 3 ? "active" : ""}`}><span className="n">3</span>אישור</div>
          </div>
          <div className="booking-body">

            {loading && <p style={{ color: "var(--muted)", textAlign: "center" }}>טוען זמינות…</p>}

            {!loading && step === 1 && (
              <>
                {days.length === 0 ? (
                  <p style={{ color: "var(--muted)", textAlign: "center" }}>
                    אין כרגע תאריכים פתוחים להזמנה. נסו שוב מאוחר יותר, או השאירו הודעה בטופס יצירת הקשר.
                  </p>
                ) : (
                  <>
                    <span className="field-label">בחרו תאריך פנוי</span>
                    <div className="date-row">
                      {days.map((d) => {
                        const lbl = formatDateLabel(d.date);
                        return (
                          <div
                            key={d.date}
                            className={`date-pill ${selectedDate === d.date ? "sel" : ""}`}
                            onClick={() => setSelectedDate(d.date)}
                          >
                            <div className="d">{lbl.day}</div>
                            <div className="num">{lbl.num}</div>
                            <div className="d">{lbl.month}</div>
                          </div>
                        );
                      })}
                    </div>

                    <span className="field-label">בחרו שעה פנויה</span>
                    <div className="time-row">
                      {currentDay?.slots.map((s) => (
                        <div
                          key={s.time}
                          className={`time-pill ${!s.available ? "taken" : selectedTime === s.time ? "sel" : ""}`}
                          onClick={() => s.available && setSelectedTime(s.time)}
                        >
                          {s.time}
                        </div>
                      ))}
                      {currentDay && currentDay.slots.length === 0 && (
                        <p style={{ color: "var(--muted)", fontSize: 14 }}>אין שעות פנויות ביום זה.</p>
                      )}
                    </div>

                    <button
                      className="btn-primary btn-block"
                      disabled={!selectedTime}
                      style={{ marginTop: 10, opacity: selectedTime ? 1 : 0.5, cursor: selectedTime ? "pointer" : "not-allowed" }}
                      onClick={() => setStep(2)}
                    >
                      המשך לפרטים אישיים
                    </button>
                  </>
                )}
              </>
            )}

            {step === 2 && (
              <>
                <div className="form-grid">
                  <input className="finput" placeholder="שם מלא" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  <input className="finput" placeholder="טלפון נייד (05X-XXXXXXX)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="form-grid">
                  <input className="finput" placeholder="כתובת מלאה ומספר בית" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                  <input className="finput" placeholder="עיר / שכונה" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                </div>
                <div className="form-grid full">
                  <textarea className="finput" placeholder="הערות הגעה — קומה, קוד לבניין, חניה" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                </div>
                <label className="check-row">
                  <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
                  <span>אני מאשר/ת שהכתובת נמצאת באזור לוד והסביבה, ומאשר/ת את תנאי הביטול (ביטול/שינוי אינו אפשרי פחות מ-3 שעות לפני המועד).</span>
                </label>
                {error && <p style={{ color: "#e07a5f", fontSize: 14, marginBottom: 16 }}>{error}</p>}
                <button className="btn-primary btn-block pill-btn" disabled={submitting} onClick={submitBooking}>
                  {submitting ? "שולח…" : "אשר/י הזמנה"}
                </button>
              </>
            )}

            {step === 3 && confirmed && (
              <div className="confirm-box active">
                <div className="confirm-icon">✓</div>
                <h3>התור נקבע בהצלחה!</h3>
                <p>נגיע אליכם במועד שנבחר. שלחנו את כל הפרטים.</p>
                <div className="confirm-details">
                  <div><span>שם</span><span>{form.name}</span></div>
                  <div><span>תאריך</span><span>{confirmed.date}</span></div>
                  <div><span>שעה</span><span>{confirmed.time}</span></div>
                  <div><span>כתובת</span><span>{form.address}, {form.city}</span></div>
                </div>
                <a href={`/manage/${confirmed.token}`} className="manage-link">
                  לינק אישי לניהול/ביטול התור
                </a>
              </div>
            )}

          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Contact ---------------- */
function Contact() {
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit() {
    if (!form.name || !form.phone || !form.message) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
      setForm({ name: "", phone: "", message: "" });
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact">
      <div className="wrap">
        <div className="contact-grid">
          <div className="contact-info">
            <span className="kicker">צור קשר</span>
            <h2>יש שאלה? כתבו לנו</h2>
            <p>למידע נוסף, בקשות מיוחדות או תיאום מחוץ לימי הפעילות הרגילים — השאירו הודעה ונחזור אליכם בהקדם.</p>
            <div className="info-line"><div className="info-icon"><IconPin /></div> אזור שירות: לוד והסביבה הקרובה</div>
            <div className="info-line"><div className="info-icon"><IconCalendar /></div> זמינות: בעיקר בסופי שבוע (ו׳-ש׳)</div>
            <div className="info-line"><div className="info-icon"><IconEnvelope /></div> פנייה ישירה דרך הטופס</div>
          </div>
          <div className="contact-form">
            <div className="form-grid full">
              <input className="finput" placeholder="שם מלא" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-grid full" style={{ marginTop: 0 }}>
              <input className="finput" placeholder="טלפון נייד" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-grid full" style={{ marginTop: 0 }}>
              <textarea className="finput" placeholder="הודעה" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </div>
            {status === "sent" && <p style={{ color: "var(--gold)", fontSize: 14, marginBottom: 14 }}>ההודעה נשלחה! נחזור אליך בהקדם.</p>}
            {status === "error" && <p style={{ color: "#e07a5f", fontSize: 14, marginBottom: 14 }}>שגיאה בשליחה, נסה שוב.</p>}
            <button className="btn-primary btn-block" type="button" onClick={submit} disabled={status === "sending"}>
              {status === "sending" ? "שולח…" : "שליחת הודעה"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Footer ---------------- */
function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="logo">
              <div className="logo-mark" style={{ width: 34, height: 34 }}><div className="pole" style={{ width: 12, height: 28 }} /></div>
              <div className="logo-text"><b style={{ fontSize: 17 }}>KOS</b><span>NEW BARBER EXPERIENCE</span></div>
            </div>
            <p>חווית תספורת פרימיום עד הבית שלך. לוד והסביבה הקרובה בלבד.</p>
          </div>
          <div className="footer-links">
            <div className="footer-col">
              <b>ניווט</b>
              <a href="#about">אודות</a>
              <a href="#gallery">גלריה</a>
              <a href="#booking">הזמנת תור</a>
              <a href="#contact">צור קשר</a>
            </div>
            <div className="footer-col">
              <b>מידע</b>
              <a href="#">מדיניות פרטיות</a>
              <a href="#">תנאי ביטול</a>
              <a href="/admin/login" style={{ opacity: 0.5 }}>כניסת מנהל</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 KOS — New Barber Experience. כל הזכויות שמורות.</span>
          <span>עבור לקוחות לוד והסביבה</span>
        </div>
      </div>
    </footer>
  );
}

function MobileCta() {
  return (
    <div className="mobile-cta">
      <a href="#booking">קבעו תור עכשיו</a>
    </div>
  );
}
