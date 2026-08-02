import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/server";
import { notifyContactMessage } from "@/lib/email";

const ContactSchema = z.object({
  name: z.string().min(2, "יש להזין שם"),
  phone: z.string().min(9, "יש להזין טלפון תקין"),
  message: z.string().min(2, "יש להזין הודעה"),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "בקשה לא תקינה" }, { status: 400 });
  }

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message || "נתונים לא תקינים" },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();
  const { error } = await supabase.from("contact_messages").insert({
    name: parsed.data.name,
    phone: parsed.data.phone,
    message: parsed.data.message,
  });

  if (error) {
    console.error(error);
    return NextResponse.json({ error: "שגיאה בשליחת ההודעה" }, { status: 500 });
  }

  notifyContactMessage(parsed.data).catch((e) => console.error("email error", e));

  return NextResponse.json({ success: true });
}
