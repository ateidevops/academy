# Moving the academy to your own Supabase project

Today the app runs on Lovable Cloud, which is a Supabase project that Lovable manages for you. These steps move it to a Supabase project that you own. Allow about 30 minutes.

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
| `user_roles` + `has_role()` | Admin role. Admins can read every learner's course progress. |
| `get_conversion_stats()` | Visits and sign-ups for the admin dashboard. |

Row-level security is on for every table. Learners can only read and write their own data.

## 3. Point the app at the new project
In **Project Settings → API**, copy the **Project URL**, the **anon / publishable key** and the **project ref** (the ID in the URL). Then update the following.

- **`.env`** in the repo:
  ```
  VITE_SUPABASE_URL=https://<project-ref>.supabase.co
  VITE_SUPABASE_PUBLISHABLE_KEY=<anon or publishable key>
  VITE_SUPABASE_PROJECT_ID=<project-ref>
  VITE_GOOGLE_AUTH=supabase
  ```
- **`supabase/config.toml`**: set `project_id = "<project-ref>"`.
- **Vercel and Cloudflare**: add the same four variables under each project's environment variables if you set them there, then redeploy.

Never put the **service_role** key in the app or in `.env`. It bypasses all security rules.

## 4. Set up sign-in
In **Authentication → URL Configuration**:
- **Site URL**: your live site, for example `https://ateiacademy.com`.
- **Redirect URLs**: add each domain you use, with these paths:
  - `https://<domain>/app`
  - `https://<domain>/reset-password`
  - `http://localhost:8080/**` for local development

Under **Authentication → Providers → Email**, keep **Confirm email** on unless you want learners to get in without confirming.

### Google sign-in (optional)
1. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an **OAuth client ID** of type *Web application*.
2. Add this authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`
3. In Supabase, go to **Authentication → Providers → Google**, turn it on, and paste the client ID and secret.
4. Keep `VITE_GOOGLE_AUTH=supabase` in `.env`. Without it, the app keeps using Lovable's Google sign-in, which only works on Lovable Cloud.

## 5. AI coach (optional)
The `ai-coach` edge function calls Lovable's AI gateway using `LOVABLE_API_KEY`, which only exists on Lovable Cloud. On your own project, the AI coach needs a different AI provider and that provider's API key. The rest of the app works without it.

To deploy the function after switching providers:
```
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase functions deploy ai-coach --no-verify-jwt
npx supabase secrets set <PROVIDER>_API_KEY=...
```

## 6. Make yourself an admin
Sign up on the site first, then run this in the SQL editor:
```sql
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin' FROM auth.users WHERE email = 'you@example.com';
```

## 7. Moving existing learners (optional)
Learner accounts and progress live in the Lovable Cloud database. Lovable can export them, or you can ask Lovable support for a database dump. Passwords can't be copied between projects, so moved learners will need to use **Forgot password?** once.
