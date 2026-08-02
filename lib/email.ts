import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

async function send(subject: string, html: string) {
  if (!resend) {
    console.warn("RESEND_API_KEY not set — skipping email:", subject);
    return;
  }
  try {
    await resend.emails.send({
      from: process.env.FROM_EMAIL || "onboarding@resend.dev",
      to: process.env.NOTIFY_EMAIL || "",
      subject,
      html,
    });
  } catch (err) {
    console.error("Failed to send email:", err);
  }
}

export async function notifyNewBooking(appt: {
  client_name: string;
  client_phone: string;
  address: string;
  city_area: string;
  notes: string | null;
  date: string;
  start_time: string;
  end_time: string;
  manage_token: string;
}) {
  const wazeLink = `https://waze.com/ul?q=${encodeURIComponent(appt.address + " " + appt.city_area)}`;
  const mapsLink = `https://maps.google.com/?q=${encodeURIComponent(appt.address + " " + appt.city_area)}`;
  const manageLink = `${process.env.NEXT_PUBLIC_APP_URL}/manage/${appt.manage_token}`;

  await send(
    `📅 תור חדש: ${appt.client_name} — ${appt.date} ${appt.start_time}`,
    `
    <div style="font-family:sans-serif;direction:rtl;text-align:right;">
      <h2>תור חדש נקבע</h2>
      <p><b>שם:</b> ${appt.client_name}</p>
      <p><b>טלפון:</b> <a href="tel:${appt.client_phone}">${appt.client_phone}</a></p>
      <p><b>תאריך:</b> ${appt.date}</p>
      <p><b>שעה:</b> ${appt.start_time} - ${appt.end_time}</p>
      <p><b>כתובת:</b> ${appt.address}, ${appt.city_area}</p>
      ${appt.notes ? `<p><b>הערות הגעה:</b> ${appt.notes}</p>` : ""}
      <p>
        <a href="${wazeLink}">🚗 פתח ב-Waze</a> &nbsp;|&nbsp;
        <a href="${mapsLink}">📍 Google Maps</a>
      </p>
      <p style="color:#888;font-size:13px;">ניהול/ביטול על ידי הלקוח: <a href="${manageLink}">${manageLink}</a></p>
    </div>
    `
  );
}

export async function notifyBookingChange(kind: "reschedule" | "cancel", appt: {
  client_name: string;
  client_phone: string;
  date: string;
  start_time: string;
}) {
  const title = kind === "cancel" ? "❌ ביטול תור" : "🔄 שינוי מועד תור";
  await send(
    `${title}: ${appt.client_name}`,
    `
    <div style="font-family:sans-serif;direction:rtl;text-align:right;">
      <h2>${title}</h2>
      <p><b>שם:</b> ${appt.client_name}</p>
      <p><b>טלפון:</b> ${appt.client_phone}</p>
      <p><b>תאריך/שעה:</b> ${appt.date} ${appt.start_time}</p>
    </div>
    `
  );
}

export async function notifyContactMessage(msg: { name: string; phone: string; message: string }) {
  await send(
    `✉️ הודעה חדשה מהאתר: ${msg.name}`,
    `
    <div style="font-family:sans-serif;direction:rtl;text-align:right;">
      <h2>הודעה חדשה מטופס יצירת הקשר</h2>
      <p><b>שם:</b> ${msg.name}</p>
      <p><b>טלפון:</b> ${msg.phone}</p>
      <p><b>הודעה:</b> ${msg.message}</p>
    </div>
    `
  );
}
