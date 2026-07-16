# Daily Email Reminders

Push notifications on the web require a service worker + VAPID + a always-on push service and don't work reliably on iOS Safari without install. Email is the pragmatic cross-device path and fits Lovable's built-in email system, so this plan uses **daily emails**. (If you also want in-browser push later, we can layer it on.)

## What users see
- A new **"Reminders"** card on the Dashboard (and a section on the Daily Plan page) with:
  - Email input + "Subscribe to daily reminders" button
  - Preferred send time (e.g. 07:00) + timezone (auto-detected)
  - Unsubscribe link (also included in every email footer automatically)
- Confirmation toast after subscribing.

## What gets sent
Once per day per subscriber, at their chosen local hour:
- Subject: "Your CMO Ascent daily check-in"
- Body: today's default tasks grouped by Morning / Work / Midday / Evening, current streak (if we can compute it — see note), and a link back to the app.

Note: streak is stored in each user's browser localStorage, so the email can't show a personal streak. The email will show the daily plan template + a motivational nudge. Personal progress stays in the app.

## Setup steps
1. Enable **Lovable Cloud** (needed for database + edge functions + email).
2. Set up an **email sender domain** (you'll be prompted to pick one — required to send from your own address; otherwise we can't send).
3. Provision email infrastructure + scaffold a transactional email template `daily-reminder`.
4. Create table `reminder_subscribers` (email, send_hour 0–23, timezone, active, created_at, unsubscribe_token) with RLS.
5. Edge function `subscribe-reminder` — validates email, upserts subscriber.
6. Edge function `send-daily-reminders` — runs every hour via pg_cron; finds subscribers whose local hour matches now and enqueues the `daily-reminder` email for each.
7. Unsubscribe handled by the built-in email unsubscribe flow.
8. Frontend: subscription form component wired to `subscribe-reminder`.

## Files
- New: `supabase/functions/subscribe-reminder/index.ts`
- New: `supabase/functions/send-daily-reminders/index.ts`
- New: `supabase/functions/_shared/transactional-email-templates/daily-reminder.tsx` (+ registry update)
- New: `src/components/ReminderSubscribe.tsx`
- Edit: `src/components/DashboardView.tsx` and/or `src/components/DailyPlanView.tsx` to render the form
- Migration: `reminder_subscribers` table + grants + RLS + hourly cron job

## Confirm before I build
- OK to use **email only** (skip web push)?
- OK to enable **Lovable Cloud** and set up an **email sender domain** you own?
