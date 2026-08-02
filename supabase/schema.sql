-- ============================================================
-- KOS — New Barber Experience — Database Schema
-- הרץ את כל הקובץ הזה פעם אחת ב-Supabase Dashboard > SQL Editor > New query
-- ============================================================

create extension if not exists "uuid-ossp";

-- 1. ימים פנויים שהספר פותח לעבודה
create table if not exists availability (
    id uuid primary key default uuid_generate_v4(),
    date date unique not null,
    is_open boolean default true,
    start_time time default '09:00:00',
    end_time time default '20:00:00',
    created_at timestamptz default now()
);

-- 2. שעות חסומות בתוך יום פתוח (למשל הפסקה)
create table if not exists blocked_slots (
    id uuid primary key default uuid_generate_v4(),
    date date not null,
    start_time time not null,
    reason text,
    created_at timestamptz default now()
);

-- 3. תורים
do $$ begin
    create type appointment_status as enum ('confirmed', 'changed', 'completed', 'cancelled_client', 'cancelled_barber');
exception
    when duplicate_object then null;
end $$;

create table if not exists appointments (
    id uuid primary key default uuid_generate_v4(),
    manage_token text unique not null default replace(uuid_generate_v4()::text, '-', ''),
    client_name text not null,
    client_phone text not null,
    address text not null,
    city_area text not null default 'לוד',
    notes text,
    date date not null,
    start_time time not null,
    end_time time not null,
    price numeric not null default 70,
    status appointment_status default 'confirmed',
    created_at timestamptz default now()
);

create index if not exists idx_appointments_date on appointments(date, start_time)
    where status in ('confirmed', 'changed');

-- 4. פניות מטופס יצירת קשר
create table if not exists contact_messages (
    id uuid primary key default uuid_generate_v4(),
    name text not null,
    phone text not null,
    message text not null,
    is_handled boolean default false,
    created_at timestamptz default now()
);

-- ============================================================
-- פונקציית הזמנה אטומית — מונעת דאבל בוקינג גם בלחיצות בו-זמניות
-- ============================================================
create or replace function book_appointment(
    p_client_name text,
    p_client_phone text,
    p_address text,
    p_city_area text,
    p_notes text,
    p_date date,
    p_start_time time,
    p_end_time time
) returns appointments as $$
declare
    v_existing_count int;
    v_new_appointment appointments;
begin
    perform 1 from appointments where date = p_date for update;

    select count(*) into v_existing_count
    from appointments
    where date = p_date
      and start_time = p_start_time
      and status in ('confirmed', 'changed');

    if v_existing_count > 0 then
        raise exception 'SLOT_ALREADY_BOOKED';
    end if;

    insert into appointments (
        client_name, client_phone, address, city_area, notes, date, start_time, end_time
    ) values (
        p_client_name, p_client_phone, p_address, p_city_area, p_notes, p_date, p_start_time, p_end_time
    ) returning * into v_new_appointment;

    return v_new_appointment;
end;
$$ language plpgsql security definer;

-- ============================================================
-- Row Level Security
-- ============================================================
alter table availability enable row level security;
alter table blocked_slots enable row level security;
alter table appointments enable row level security;
alter table contact_messages enable row level security;

-- כולם יכולים לקרוא זמינות (כדי להציג לוח שנה בפרונט)
create policy "public can read availability" on availability for select using (true);
create policy "public can read blocked_slots" on blocked_slots for select using (true);

-- משתמשים מחוברים (מנהל) בלבד יכולים לערוך זמינות
create policy "admin can write availability" on availability for all using (auth.role() = 'authenticated');
create policy "admin can write blocked_slots" on blocked_slots for all using (auth.role() = 'authenticated');

-- אף אחד לא קורא/כותב ישירות בטבלת appointments דרך ה-anon key —
-- הכתיבה קורית רק דרך פונקציית book_appointment (security definer),
-- והקריאה קורית רק דרך ה-API route השרתי (עם ה-service role key) או המנהל המחובר.
create policy "admin can read appointments" on appointments for select using (auth.role() = 'authenticated');
create policy "admin can update appointments" on appointments for update using (auth.role() = 'authenticated');

-- הודעות יצירת קשר: כתיבה פתוחה (טופס ציבורי), קריאה למנהל בלבד
create policy "public can insert contact_messages" on contact_messages for insert with check (true);
create policy "admin can read contact_messages" on contact_messages for select using (auth.role() = 'authenticated');
create policy "admin can update contact_messages" on contact_messages for update using (auth.role() = 'authenticated');

-- ============================================================
-- לאחר הרצת הקובץ: היכנס ל-Authentication > Users ב-Supabase
-- ולחץ "Add user" כדי ליצור את המשתמש שלך (מייל+סיסמה) לכניסה לדשבורד הניהול.
-- ============================================================
