# KOS Barber — Appointment Booking System

A full-stack appointment booking and management system built with Next.js and Supabase, designed for a small service business (barber shop) to manage availability, bookings, and client communication without manual back-and-forth.

## Features

- **Public booking flow** — clients view live availability and book a slot directly, with automatic 75-minute slot calculation based on the owner's open hours.
- **Atomic booking function** — bookings are created through a dedicated Postgres function (`book_appointment`, `security definer`) that locks the relevant date row before checking for conflicts, preventing double-booking even under concurrent requests.
- **Self-service client management** — each client gets a private link (`/manage/[token]`) to view, reschedule, or cancel their own appointment, with a 3-hour cutoff before the appointment time enforced automatically.
- **Admin dashboard** — a protected area for the owner to manage:
  - Upcoming appointments (with one-tap navigation/call links)
  - Availability (open/close days, custom hours, blocked time slots)
  - Contact form submissions
  - Appointment history and search
- **Email notifications** — automatic emails (via Resend) to the owner on every new booking, change, cancellation, or contact form submission.
- **Row Level Security** — all database access is governed by Postgres RLS policies: public read-only access to availability, write access restricted to authenticated admin sessions, and appointment data accessible only through the server-side service role or an authenticated session — never directly via the public client key.

## Tech stack

- **Frontend/Backend:** Next.js (App Router), TypeScript
- **Database/Auth:** Supabase (Postgres, Row Level Security, Auth)
- **Email:** Resend
- **Hosting:** Vercel

## Architecture notes

- Supabase client/server separation: a browser-safe client using the public anon key, and a server-only admin client using the service role key (never exposed to the client) for operations that must bypass RLS.
- All secrets (Supabase keys, Resend API key, notification email) are managed via environment variables — none are committed to the repository.
- Database schema, enums, indexes, and RLS policies are defined in a single versioned SQL file (`supabase/schema.sql`) for repeatable setup.

## Status

Built as a personal project to learn full-stack development with Next.js and Supabase. Not currently running in production.

## Setup

A full non-technical deployment walkthrough (Supabase → GitHub → Vercel) is included in [`DEPLOYMENT.md`](./DEPLOYMENT.md).
