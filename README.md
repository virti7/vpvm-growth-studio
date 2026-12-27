# VPVM Growth Studio — website

One deployable app: TanStack Start (React + Vite, Nitro server) on Vercel, with
Supabase for project enquiries. No separate backend to run or host.

```
class/  gym/  pet clinic/  zipdrop/  *.html   # unrelated samples, not part of the deploy
frontend/                                      # the website (Vercel Root Directory)
  src/routes/                                  # 6 pages + /api/leads
  src/lib/leads.server.ts                      # validation, Supabase insert, email notify
  supabase/migrations/                         # project_leads table + RLS
  vercel.json
```

## Local development

```bash
cd frontend
npm install
cp .env.example .env    # fill in Supabase values (see below)
npm run dev             # http://localhost:8080
```

`npm run build` produces the Vercel Build Output API in `frontend/.vercel/output`.
Preview the built server with `npx srvx --static .vercel/output/static .vercel/output/functions/__server.func/index.mjs`.

## Supabase setup

1. Create a project at supabase.com (Mumbai region pairs well with `bom1`).
2. In the SQL editor, run `frontend/supabase/migrations/20261108000000_project_leads.sql`.
   It creates `public.project_leads` and enables Row Level Security with **no**
   policies, so only the service role (server) can read or write leads.
3. Project Settings → API: copy the Project URL and the `service_role` key.

## Environment variables (Vercel → Settings → Environment Variables)

| Name | Required | Notes |
| --- | --- | --- |
| `SUPABASE_URL` | yes | Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | yes | Server-only. Never prefix with `VITE_` |
| `RESEND_API_KEY` | optional | Email notifications |
| `LEAD_FROM_EMAIL` | optional | Verified Resend sender, e.g. `VPVM <enquiries@yourdomain.com>` |
| `VITE_SITE_URL` | recommended | Public site origin for absolute social sharing image URLs |

Public agency details and contact links are configured in `frontend/src/lib/brand.ts`.
Enquiry notifications are sent to the agency email in that file.

Without the Resend variables the form still stores every enquiry and the UI
shows the success message; only the email notification is skipped (a warning is
logged server-side).

## Deploying to Vercel

1. Import the repository, set **Root Directory** to `frontend` (framework
   preset: "Other"; `vercel.json` sets the build command and `bom1` region).
2. Add the environment variables above (Production + Preview).
3. Deploy. Visit `/contact`, submit the form, and confirm the row appears in
   **Supabase → Table Editor → project_leads**.
