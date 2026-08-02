export const SLOT_MINUTES = 75; // מרווח בין תור לתור (כולל זמן הגעה מבית לבית)
export const PRICE = 70;
export const TIMEZONE = "Asia/Jerusalem";

export type Appointment = {
  id: string;
  manage_token: string;
  client_name: string;
  client_phone: string;
  address: string;
  city_area: string;
  notes: string | null;
  date: string; // YYYY-MM-DD
  start_time: string; // HH:MM:SS
  end_time: string;
  price: number;
  status: "confirmed" | "changed" | "completed" | "cancelled_client" | "cancelled_barber";
  created_at: string;
};

export type Availability = {
  id: string;
  date: string;
  is_open: boolean;
  start_time: string;
  end_time: string;
};

export type BlockedSlot = {
  id: string;
  date: string;
  start_time: string;
  reason: string | null;
};

/** בונה רשימת שעות אפשריות ליום נתון, במרווחים של SLOT_MINUTES, בין start ל-end */
export function generateSlotsForDay(startTime: string, endTime: string): string[] {
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  const startMin = sh * 60 + sm;
  const endMin = eh * 60 + em;

  const slots: string[] = [];
  for (let t = startMin; t + SLOT_MINUTES <= endMin; t += SLOT_MINUTES) {
    const h = Math.floor(t / 60);
    const m = t % 60;
    slots.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
  }
  return slots;
}

export function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = h * 60 + m + minutes;
  const nh = Math.floor(total / 60) % 24;
  const nm = total % 60;
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`;
}

/** ממיר 05X-XXXXXXX / 05XXXXXXXX לפורמט בינלאומי +972 */
export function formatIsraeliPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("972")) return `+${digits}`;
  if (digits.startsWith("0")) return `+972${digits.slice(1)}`;
  return `+972${digits}`;
}

export function isValidIsraeliMobile(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return /^05\d{8}$/.test(digits) || /^9725\d{8}$/.test(digits);
}

/** בודק אם מועד נמצא בתוך חלון הנעילה של 3 שעות לפני התור */
export function isWithinLockWindow(date: string, time: string): boolean {
  const apptDate = new Date(`${date}T${time}`);
  const now = new Date();
  const diffHours = (apptDate.getTime() - now.getTime()) / (1000 * 60 * 60);
  return diffHours < 3;
}
