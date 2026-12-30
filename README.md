# VPVM Agency website

The website is a TanStack Start and Nitro application deployed on Vercel. The `frontend` directory is the deployment root. The other top-level directories contain unrelated samples.

## Local development

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Configure the Google Apps Script deployment and shared secret as described in the [enquiry setup guide](frontend/ENQUIRY_SETUP.md). The enquiry endpoint forwards submissions to the script for storage and email delivery.

## Checks and deployment

```bash
npm exec tsc -- --noEmit
npm run lint
npm run test:enquiry
npm run build
```

The Vercel build output is generated in `frontend/.vercel/output`. Set the Vercel root directory to `frontend` and configure the environment variables before deploying. The setup guide covers production delivery and optional firewall rate limiting.

Public agency contact details are configured in `frontend/src/lib/brand.ts`.
