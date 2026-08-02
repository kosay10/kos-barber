import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/server";
import { addMinutes, formatIsraeliPhone, isValidIsraeliMobile, SLOT_MINUTES, PRICE } from "@/lib/booking";
import { notifyNewBooking } from "@/lib/email";

const BookingSchema = z.object({
  name: z.string().min(2, "יש להזין שם מלא"),
  phone: z.string().refine(isValidIsraeliMobile, "מספר טלפון לא תקין"),
  address: z.string().min(3, "יש להזין כתובת מלאה"),
  city: z.string().min(2).default("לוד"),
  notes: z.string().optional().default(""),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "תאריך לא תקין"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "שעה לא תקינה"),
  termsAccepted: z.literal(true, { errorMap: () => ({ message: "יש לאשר את תנאי השירות" }) }),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "בקשה לא תקינה" }, { status: 400 });
  }

  const parsed = BookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message || "נתונים לא תקינים" },
      { status: 400 }
    );
  }

  const { name, phone, address, city, notes, date, time } = parsed.data;
  const endTime = addMinutes(time, SLOT_MINUTES);
  const supabase = createAdminClient();

  const { data, error } = await supabase.rpc("book_appointment", {
    p_client_name: name,
    p_client_phone: formatIsraeliPhone(phone),
    p_address: address,
    p_city_area: city,
    p_notes: notes || null,
    p_date: date,
    p_start_time: `${time}:00`,
    p_end_time: `${endTime}:00`,
  });

  if (error) {
    if (error.message?.includes("SLOT_ALREADY_BOOKED")) {
      return NextResponse.json(
        { error: "מצטערים, התור הזה נתפס ברגע זה. אנא בחר זמן אחר." },
        { status: 409 }
      );
    }
    console.error(error);
    return NextResponse.json({ error: "שגיאה בשמירת התור, נסה שוב" }, { status: 500 });
  }

  const appt = Array.isArray(data) ? data[0] : data;

  notifyNewBooking({
    client_name: name,
    client_phone: formatIsraeliPhone(phone),
    address,
    city_area: city,
    notes: notes || null,
    date,
    start_time: time,
    end_time: endTime,
    manage_token: appt.manage_token,
  }).catch((e) => console.error("email error", e));

  return NextResponse.json({
    success: true,
    manage_token: appt.manage_token,
    date,
    time,
    endTime,
    price: PRICE,
  });
}
