import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { generateSlotsForDay } from "@/lib/booking";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = createAdminClient();
    const today = new Date().toISOString().slice(0, 10);

    const { data: availDays, error: availErr } = await supabase
      .from("availability")
      .select("*")
      .eq("is_open", true)
      .gte("date", today)
      .order("date", { ascending: true })
      .limit(30);

    if (availErr) {
      return NextResponse.json({ error: availErr.message, stage: "availability" }, { status: 500 });
    }

    const dates = (availDays || []).map((d: any) => d.date);

    const { data: appts, error: apptsErr } = await supabase
      .from("appointments")
      .select("date, start_time")
      .in("status", ["confirmed", "changed"])
      .in("date", dates.length ? dates : ["1900-01-01"]);

    if (apptsErr) {
      return NextResponse.json({ error: apptsErr.message, stage: "appointments" }, { status: 500 });
    }

    const { data: blocked, error: blockedErr } = await supabase
      .from("blocked_slots")
      .select("date, start_time")
      .in("date", dates.length ? dates : ["1900-01-01"]);

    if (blockedErr) {
      return NextResponse.json({ error: blockedErr.message, stage: "blocked_slots" }, { status: 500 });
    }

    const bookedByDate: Record<string, Set<string>> = {};
    (appts || []).forEach((a: any) => {
      const t = a.start_time.slice(0, 5);
      bookedByDate[a.date] = bookedByDate[a.date] || new Set();
      bookedByDate[a.date].add(t);
    });
    (blocked || []).forEach((b: any) => {
      const t = b.start_time.slice(0, 5);
      bookedByDate[b.date] = bookedByDate[b.date] || new Set();
      bookedByDate[b.date].add(t);
    });

    const now = new Date();

    const result = (availDays || []).map((d: any) => {
      const allSlots = generateSlotsForDay(d.start_time.slice(0, 5), d.end_time.slice(0, 5));
      const taken = bookedByDate[d.date] || new Set();
      const slots = allSlots.map((s) => {
        const slotDateTime = new Date(`${d.date}T${s}`);
        const isPast = slotDateTime.getTime() < now.getTime();
        return { time: s, available: !taken.has(s) && !isPast };
      });
      return { date: d.date, slots };
    });

    return NextResponse.json({ days: result });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "unknown error", stack: e?.stack }, { status: 500 });
  }
}
