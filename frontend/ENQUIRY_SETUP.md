# Enquiry delivery

Both forms post to the same server route, `/api/leads`. The existing Resend integration sends the email to the agency's Gmail inbox. Gmail mailbox credentials and app passwords are not needed or stored. The sender must be a domain verified in Resend, and cannot be an unverified Gmail address.

## Production on Vercel

1. Create or open the Resend account, verify the sending domain using its DNS instructions, and create an API key with sending access.
2. In the Vercel project, open **Settings → Environment Variables**. Add `RESEND_API_KEY` and `LEAD_FROM_EMAIL` (for example, `VPVM Agency <enquiries@your-verified-domain.com>`). Add `ENQUIRY_RECIPIENT` with the value `vpvmagency@gmail.com`. Set these for the intended deployment environments.
3. In the existing Supabase project, apply the SQL migrations in `supabase/migrations` in order, including `20261227000000_enquiry_delivery.sql`. The new migration adds the shared rate-limit ledger and updates the existing lead archive. Use the Supabase CLI migration workflow or run the migration in the SQL editor after the original project-leads migration.
4. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to Vercel as server-only variables. Use the project URL and service-role key from the Supabase project settings. Never put these secrets in a `VITE_` variable, source file or commit.
5. Redeploy. Keep the Vercel/Nitro server deployment enabled. A static-only deployment cannot serve the endpoint. Production fails closed if email or shared rate limiting is not configured.
6. Submit an explicitly labelled test enquiry from each form, including a pricing-page link. Check Resend's delivery activity and the `vpvmagency@gmail.com` inbox (and spam folder). Reply to the message to verify the customer Reply-To address. Provider acceptance alone does not prove inbox delivery.

## Local verification

Copy `.env.example` to `.env.local` and replace the placeholders with server credentials. The local development server can use an in-memory rate limiter when Supabase is absent. Production requires the shared Supabase limiter. Do not commit the local file.

Run `npm run test:enquiry` for automated tests using a mocked email provider. These tests never send real email. Run `npm exec tsc -- --noEmit`, `npm run lint` and `npm run build` for the application checks.

Run `npm run test:enquiry:browser` for the optional headless Chrome or Edge smoke test. Set `CHROME_PATH` if the browser is installed elsewhere. It uses a mocked provider and checks validation, loading, success, failure, retry and pricing selection.

The endpoint limits new attempts per connection and globally, rejects oversized or cross-origin requests, and uses the provider's idempotency key for retries of the same submission. The private reservation ledger removes hashes older than 24 hours on subsequent requests. Accepted enquiries are also saved to the existing private lead archive. A failure to archive an already accepted message does not cause a second email.
