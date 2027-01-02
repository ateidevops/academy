# Moving the academy to your own Supabase project

Today the app runs on Lovable Cloud, which is a Supabase project that Lovable manages for you. These steps move it to a Supabase project that you own. Allow about 30 minutes.

## Using a database created through Vercel
If you create the Supabase database from Vercel's Supabase integration, use this section instead of steps 1 and 3.

1. In **Connect a Project**, choose the `academy` project, keep **Production** and **Preview** selected, and leave both **Supabase Preview Branch** boxes unticked. Connecting doesn't change the live site.
2. In Vercel, open **Storage**, choose the database, then **Open in Supabase**. Create the tables as described in step 2 below, then set up sign-in and email as described in step 4. This database belongs to the academy alone, so set its **Site URL** too.
3. In the Vercel project, under **Settings → Environment Variables**, add `ACADEMY_DATABASE` with the value `vercel` for **Preview** only. Redeploy a preview, then sign up and sign in there.
4. When that works, add the same variable for **Production** and redeploy. This is the step that moves the live site.

Create the tables one way only. If Supabase's GitHub integration has **Deploy to production** on, every merge to `main` runs the new files in `supabase/migrations`, and you don't need `setup.sql`. If you ran `setup.sql` yourself, leave **Deploy to production** off, because Supabase would try to create the same tables again and stop with `relation "profiles" already exists`.

To go back, delete `ACADEMY_DATABASE` and redeploy. The site then uses the database in `.env` again.

The build passes only the public URL and the publishable key to the browser. The integration also adds secret values, such as the service role key and the Postgres password. Never rename one of those to start with `VITE_`, because that would publish it.

Accounts aren't copied to the new database. Learners who signed up before the move need to sign up again, and their saved progress and certificates stay behind.

## 1. Create the project
1. Sign in at [supabase.com](https://supabase.com/dashboard) and click **New project**.
2. Pick a region close to your learners. For learners in Kenya, a European region such as **Frankfurt (eu-central-1)** is a good choice.
3. Save the database password somewhere safe.

## 2. Create the tables
1. Open **SQL Editor**, then **New query**.
2. Paste the whole of [`supabase/setup.sql`](../supabase/setup.sql) and click **Run**.

This creates:

| What | Purpose |
| --- | --- |
| `profiles` | Name and email for each learner. Filled automatically when someone signs up. |
| `user_state` | Each learner's saved progress (courses, quizzes, plans, portfolio). |
| `page_views` | Homepage visits, used for the admin conversion stats. |
| `user_roles` + `has_role()` | The academy team. Admins can read learners' progress, certificates and visitor numbers. Super admins can also change things. |
| `certificate_catalog`, `certificates` | Which certificates exist and which have been issued. Learners can read their own but cannot write to either table. |
| `claim_certificate()`, `verify_certificate()` | Issue a certificate after checking saved progress, and let anyone check a certificate number. |
| `get_conversion_stats()` | Visits and sign-ups for the admin dashboard. |
| `academy_courses` | Courses that a super admin edited, hid or added. Anyone can read the published ones. |
| `entry_catalog`, `learner_certifications` | The outside certifications that count towards joining Atei Devops, and the ones each learner holds. A learner's list is private until they send it in. |
| `entry_invitations` | Learners a super admin assigned the entry certifications to. Nobody else can keep a list or send one in. |
| `entry_applications` | Lists sent in for approval. The learner and the team can read them. Only `admin_review_entry()` can approve one, and never for the caller's own list. |
| `entry_stages` | Where each approved learner is in joining Atei Devops. The learner and the team can read it. Only `admin_set_entry_stage()` changes it, and never for the caller themselves. |
| `project_reviews` | The 12-week projects learners sent in, with the decision and feedback on each. The learner and the team can read them. Only `admin_review_project()` decides, and never for the caller's own project. The program certificate needs all 12 approved. |
| `learner_emails` | Who wants the weekly reminder, and which emails were sent. Learners can read and change only their own setting. |
| `account_deletion_codes` | Scrambled codes for deleting an account. Only the server can read them. |
| `public_profiles` | Which learners share a public page, its address and the projects on it. `public_profile()` is the only way visitors read one, and it never returns an email address. |
| `admin_activity` | Every change a super admin makes. Only super admins can read it. |
| `admin_*()` | The changes a super admin can make. Each one checks the caller's role first. |

Row-level security is on for every table. Learners can only read and write their own data.

## 3. Point the app at the new project
In **Project Settings → API**, copy the **Project URL**, the **anon / publishable key** and the **project ref** (the ID in the URL). Then update the following. Learners sign in with email and password, or with Google once you switch it on (step 4).

- **`.env`** in the repo:
  ```
  VITE_SUPABASE_URL=https://<project-ref>.supabase.co
  VITE_SUPABASE_PUBLISHABLE_KEY=<anon or publishable key>
  VITE_SUPABASE_PROJECT_ID=<project-ref>
  ```
- **`supabase/config.toml`**: set `project_id = "<project-ref>"`.
- **Vercel and Cloudflare**: add the same three variables under each project's environment variables if you set them there, then redeploy.

Also set `VITE_SITE_URL=https://academy.ateidevops.co.ke`. It is the address printed on certificates. Without it, a certificate shows the address the learner was using.

Never put the **service_role** key in the app or in `.env`. It bypasses all security rules.

## 4. Set up sign-in
In **Authentication → URL Configuration**:
- **Site URL**: `https://academy.ateidevops.co.ke`. Change this only in a Supabase project that the academy has to itself. In a shared project such as `ateidevopsos`, leave it alone, because the other app relies on it. The academy sends its own return address with every email, so the redirect URLs below are enough.
- **Redirect URLs**: add these. For a preview site, add the same three paths on its address.
  - `https://academy.ateidevops.co.ke/app`
  - `https://academy.ateidevops.co.ke/auth/confirm`
  - `https://academy.ateidevops.co.ke/reset-password`
  - `http://localhost:8080/**` for local development

### Continue with Google
The sign-in page shows the Google button only while Google is on in Supabase, so there is nothing to change in the code or in Vercel.

1. In [Google Auth Platform](https://console.cloud.google.com/auth/overview), create a project, choose the **External** audience, and add the home, privacy and terms addresses under **Branding**.
2. Under **Clients**, create a **Web application** with the origin `https://academy.ateidevops.co.ke` and the redirect URI `https://academy.ateidevops.co.ke/auth/google`. Learners return to the academy, so Google shows the academy's address and not Supabase's. If you make a new client, put its ID in `src/lib/googleSignIn.ts` too.
3. Under **Audience**, press **Publish app**.
4. In Supabase, open **Authentication → Sign In / Providers → Google**, turn it on and paste the client ID and secret. Keep the secret out of the repo, `.env` and chats.
   Leave **Skip nonce checks** off.

To remove the button, turn Google off in Supabase. The button is also hidden inside the browsers of apps such as Facebook and Instagram, because Google refuses to sign people in there.

### Email verification
New accounts open only after the learner types the code from their confirmation email. Password reset emails carry a code and a link to `/reset-password`; using one also uses up the other. The code appears in the email only after you paste in the templates below. Until then, Supabase sends a link, which still works through `/auth/confirm` and `/reset-password`.

1. **Authentication → Sign In / Providers → Email**: turn **Confirm email** on.
2. Connect Resend, as described below. Supabase's built-in sender only delivers to the email addresses of your Supabase team members and sends very few emails an hour, so students won't receive their codes without this.
3. **Authentication → Emails → Templates**: paste in the emails in the academy's look.

   | Template | Subject | File |
   | --- | --- | --- |
   | Confirm signup | `Your Atei Devops Academy code` | `supabase/templates/confirm-signup.html` |
   | Reset password | `Your password reset code` | `supabase/templates/reset-password.html` |

### Sending email with Resend
You need a domain you own. A `vercel.app` or `workers.dev` address can't send email.

1. Create an account at [resend.com](https://resend.com). Under **Domains**, add `academy.ateidevops.co.ke` and choose the Ireland (eu-west-1) region.
2. The domain's DNS is managed in Cloudflare, so records added in the web hosting panel have no effect. In Cloudflare, open **ateidevops.co.ke → DNS → Records**, add the three records Resend shows, then click **Verify DNS Records** in Resend. They will look like this. Copy the values from Resend, because the key is unique to you:

   | Type | Name | Value | Priority |
   | --- | --- | --- | --- |
   | MX | `send.academy` | `feedback-smtp.eu-west-1.amazonses.com` | 10 |
   | TXT | `send.academy` | `v=spf1 include:amazonses.com ~all` | |
   | TXT | `resend._domainkey.academy` | `p=...` (long key from Resend) | |

   Enter the names exactly as above. Cloudflare adds `.ateidevops.co.ke` itself. These are new names, so they don't replace the records for your website or your normal mailbox.
3. In Resend, open **Settings → Integrations → Connect to Supabase**. Choose the academy's Supabase project and your domain, add an API key, set the sender to `noreply@academy.ateidevops.co.ke` with the name `Atei Devops Academy`, and click **Configure SMTP Integration**.
4. In Supabase, check **Authentication → Rate Limits** and raise the email limit to suit your sign-ups.
5. Sign up on the site with an address outside your Supabase team, and check that the email arrives. Then try **Forgot password?**.

If you prefer to fill in **SMTP Settings** by hand, use host `smtp.resend.com`, port `465`, username `resend`, and a Resend API key as the password. Enter the key only in Supabase. It doesn't belong in the repo, in `.env` or in a chat.

### Emails about joining Atei Devops
When a super admin approves someone or changes their stage, `api/stage-email.ts` sends the email. It runs on Vercel, so it needs its own Resend key there. Supabase's key can't be reused.

1. In Resend, open **API Keys → Create API Key**. Name it `academy-site`, choose **Sending access** and the domain `academy.ateidevops.co.ke`, then copy the key.
2. In Vercel, open the `academy` project, then **Settings → Environment Variables**. Add `RESEND_API_KEY` with that key, for **Production** only, and mark it as sensitive.
3. Redeploy the latest Production deployment.

Until then, stages still change and learners still see them. Admin shows **Email not sent**, with a button to send the email later.

### Welcome email and reminders
These use the same `RESEND_API_KEY`, and `SUPABASE_SECRET_KEY`, which the Vercel integration adds by itself. Until both are there, none of these emails is sent.

- **Welcome** (`api/welcome-email.ts`): sent once, when a new learner opens the site after confirming their address. If it can't be sent within 7 days, it is skipped.
- **Weekly reminder** (`api/weekly-reminder.ts`): sent on Friday between 9:00 and 10:00 in Nairobi to learners who haven't studied since Monday, at most once a week each. New learners get their first one the week after they join. The days and time are in `vercel.json` (in UTC) and in `claim_weekly_reminders()`, so change both.
- **Confirm reminder** (`api/confirm-reminder.ts`): sent once, between 10:00 and 11:00 in Nairobi, to people who signed up 1 to 30 days ago and never confirmed their address. At most 10 a day, so sign-up codes still fit in the free plan. **Admin → Learners** shows who was reminded and who is due. If you change the time in `vercel.json`, change it in `src/lib/confirmReminder.ts` too.
- **New year email 2027** (`api/new-year-email.ts`): once per learner, at most 80 a day, until January 15. No schedule sends it. It goes out only when `APPROVED` is true in that file and someone sends a POST request to `/api/new-year-email`. People who turned the weekly reminder off don't get it.
- Learners can turn the weekly reminder off from the email, or under **My profile → Emails**.

Resend's free plan sends 100 emails a day, and sign-up codes count too. Each run therefore sends at most 80 reminders, and Saturday and Sunday pick up anyone left. When more than 240 learners a week need one, move to a paid Resend plan and raise `DAILY_LIMIT` in `api/weekly-reminder.ts`.

### Deleting an account
Learners delete their own account under **My profile → Delete my account**, with a code sent by email (`api/delete-account.ts`). It uses the same keys as the emails above. Super admins can't delete themselves; take them off the team first. When someone asks by email instead, delete them under **Authentication → Users**. Both ways remove everything saved for them, and take their address out of the activity log. Backup files you downloaded earlier still hold their data, so delete old files, and after a restore delete those people again.

A new table with people's data needs `REFERENCES auth.users(id) ON DELETE CASCADE`, so that it goes with the account.

### Backup
Supabase's free plan has no automatic backups. A super admin downloads a copy of all accounts, progress and certificates under **Admin → Overview → Backup**, which also shows when that was last done. Nothing is copied on its own.

The file is SQL and puts everything back: the steps are at its top. It has no passwords, so after a restore learners choose a new one with **Forgot password?**. Visitor counts (`page_views`, `trial_steps`) aren't in it. When you add a table with people's data, add it to `academy_backup_data()` and to `src/lib/backup.ts`.

## 5. AI coach (optional)
The `ai-coach` edge function calls Lovable's AI gateway using `LOVABLE_API_KEY`, which only exists on Lovable Cloud. On your own project, the AI coach needs a different AI provider and that provider's API key. The rest of the app works without it.

To deploy the function after switching providers:
```
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase functions deploy ai-coach --no-verify-jwt
npx supabase secrets set <PROVIDER>_API_KEY=...
```

## 6. Make yourself the super admin
Sign up on the site and confirm your email address first. Then run this in the SQL editor with your address:

```sql
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'super_admin' FROM auth.users WHERE email = 'you@example.com' AND email_confirmed_at IS NOT NULL;
```

Reload the site and open **Admin** in the side menu. You only do this once: from then on, add other admins and super admins under **Admin → Team**.

## 7. Moving existing learners (optional)
Learner accounts and progress live in the Lovable Cloud database. Lovable can export them, or you can ask Lovable support for a database dump. Passwords can't be copied between projects, so moved learners will need to use **Forgot password?** once.
