import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/server";
import { addMinutes, isWithinLockWindow, SLOT_MINUTES } from "@/lib/booking";
import { notifyBookingChange } from "@/lib/email";

const ManageSchema = z.object({
  token: z.string().min(10),
  action: z.enum(["cancel", "reschedule"]),
  newDate: z.string().optional(),
  newTime: z.string().optional(),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "בקשה לא תקינה" }, { status: 400 });
  }

  const parsed = ManageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "נתונים לא תקינים" }, { status: 400 });
  }

  const { token, action, newDate, newTime } = parsed.data;
  const supabase = createAdminClient();

  const { data: appt, error: findErr } = await supabase
    .from("appointments")
    .select("*")
    .eq("manage_token", token)
    .single();

  if (findErr || !appt) {
    return NextResponse.json({ error: "תור לא נמצא" }, { status: 404 });
  }

  if (["cancelled_client", "cancelled_barber", "completed"].includes(appt.status)) {
    return NextResponse.json({ error: "התור הזה כבר לא פעיל" }, { status: 400 });
  }

  if (isWithinLockWindow(appt.date, appt.start_time.slice(0, 5))) {
    return NextResponse.json(
      { error: "שינוי או ביטול תור אינו מתאפשר פחות מ-3 שעות לפני המועד. ליצירת קשר דחוף יש לשלוח הודעה בטופס יצירת הקשר." },
      { status: 403 }
    );
  }

  if (action === "cancel") {
    const { error } = await supabase
      .from("appointments")
      .update({ status: "cancelled_client" })
      .eq("id", appt.id);

    if (error) return NextResponse.json({ error: "שגיאה בביטול התור" }, { status: 500 });

    notifyBookingChange("cancel", {
      client_name: appt.client_name,
      client_phone: appt.client_phone,
      date: appt.date,
      start_time: appt.start_time.slice(0, 5),
    }).catch(() => {});

    return NextResponse.json({ success: true });
  }

  // reschedule
  if (!newDate || !newTime) {
    return NextResponse.json({ error: "יש לבחור תאריך ושעה חדשים" }, { status: 400 });
  }

  const endTime = addMinutes(newTime, SLOT_MINUTES);

  const { data: existing } = await supabase
    .from("appointments")
    .select("id")
    .eq("date", newDate)
    .eq("start_time", `${newTime}:00`)
    .in("status", ["confirmed", "changed"]);

  if (existing && existing.length > 0) {
    return NextResponse.json(
      { error: "מצטערים, התור הזה נתפס ברגע זה. אנא בחר זמן אחר." },
      { status: 409 }
    );
  }

  const { error } = await supabase
    .from("appointments")
    .update({ date: newDate, start_time: `${newTime}:00`, end_time: `${endTime}:00`, status: "changed" })
    .eq("id", appt.id);

  if (error) return NextResponse.json({ error: "שגיאה בעדכון התור" }, { status: 500 });

  notifyBookingChange("reschedule", {
    client_name: appt.client_name,
    client_phone: appt.client_phone,
    date: newDate,
    start_time: newTime,
  }).catch(() => {});

  return NextResponse.json({ success: true });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");
  if (!token) return NextResponse.json({ error: "חסר טוקן" }, { status: 400 });

  const supabase = createAdminClient();
  const { data: appt, error } = await supabase
    .from("appointments")
    .select("*")
    .eq("manage_token", token)
    .single();

  if (error || !appt) return NextResponse.json({ error: "תור לא נמצא" }, { status: 404 });

  return NextResponse.json({ appointment: appt });
}
