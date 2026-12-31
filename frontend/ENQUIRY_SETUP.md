# Google Apps Script enquiry delivery

The homepage and Contact page submit to `/api/leads`. This server endpoint validates the form, then POSTs the mapped enquiry to the configured Google Apps Script web app. The script owns Google Sheets storage, email delivery, duplicate detection and hourly/daily limits. No other enquiry provider or database is configured by the website.

## Production setup

1. In Google Apps Script, open the existing deployment under **Deploy → Manage deployments**. Copy its web app URL ending in `/exec`. Ensure the deployed version can be called by the website server and executes with the permissions required to write the sheet and send email. Review its access settings with the script owner. The script's `SPREADSHEET_ID` property must point to a spreadsheet containing a tab named exactly `Enquiries`.
2. In Vercel → Project → Settings → Environment Variables, set `GOOGLE_APPS_SCRIPT_URL` to that URL and `ENQUIRY_SECRET` to the same secret as the script property `ENQUIRY_SECRET` (at least 32 characters). Set both as server-only variables for the intended environments. Never prefix either with `VITE_`. Redeploy after changing Vercel environment variables.
3. Redeploy the Nitro server application. A static-only deployment cannot serve `/api/leads`.
4. Submit a labelled test from each form and a pricing link. Confirm the rows in the sheet and check the agency inbox. A successful response confirms storage even when the script reports `emailSent: false`. Check the script's execution history if email delivery needs investigation.

## Contract and retries

The server sends `secret`, `id`, `fullName`, `businessName`, `email`, `whatsappNumber`, `services` (an array of labels), `pricingPackage` (the selected name and price or an empty string), `budget`, `timeline`, `projectDescription` and `sourcePage` (Home or Contact). The script should return JSON with `success`, `enquiryId` and `emailSent`, plus `duplicate` or `error` where applicable.

Only a successful JSON response with an enquiry ID confirms receipt. A failed email after a successful save does not trigger a second submission. Failed or timed-out attempts retain the same ID while the form is unchanged, allowing the script's duplicate protection to handle uncertain delivery. Changing the form creates a new ID. Upstream rate limits are surfaced as a retry-later message.

The server accepts only HTTPS Google Apps Script `/exec` URLs. It follows ContentService redirects to Googleusercontent using GET without the secret or enquiry body. Requests time out after 25 seconds. Secrets and customer data are not logged.

For a 503, inspect Vercel function logs for JSON entries with `component: "enquiry"`. A shared `trace` connects request, upstream status and outcome events. Check `configuration_invalid`, `script_unauthorized`, `sheet_not_configured`, `script_execution_failed`, `invalid_response` and `request_failed` or `request_timeout`. The script can return HTTP 200 with `success: false`, so a completed Apps Script execution alone does not confirm storage. Verify the exact worksheet name and the script owner's sheet permissions. A `storage_confirmed` event with `emailConfirmed: false` means storage succeeded but email delivery was not confirmed. Check the script's mail quota and the sheet's delivery-status column.

## Optional Vercel firewall protection

The Apps Script's existing limits remain authoritative. For an additional edge limit, an administrator can review Vercel WAF pricing and configure a rule under **Firewall → Configure → New Rule** for POST requests to `/api/leads`, using a fixed window and IP counting. A starting limit is 5 requests per 10 minutes per IP. Review usage pricing and the project's plan before enabling it. No paid rule is activated automatically. See [Vercel rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) and [pricing](https://vercel.com/docs/vercel-firewall/vercel-waf/usage-and-pricing).

## Local verification

Copy `.env.example` to `.env.local` and provide the deployment URL and shared secret for a real test. Do not commit credentials.

Run `npm run test:enquiry` for backend tests and `npm run test:enquiry:browser` for the headless Chrome or Edge smoke test. These tests mock the script and do not write to a real sheet or send email. Set `CHROME_PATH` if needed. Also run `npm exec tsc -- --noEmit`, `npm run lint` and `npm run build`.
