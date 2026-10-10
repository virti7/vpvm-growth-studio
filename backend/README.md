# VPVM Growth Studio - Backend

Production-ready headless CMS backend for the VPVM Growth Studio digital agency website.

## Tech Stack

- Node.js 22+
- Express.js + TypeScript
- Supabase (Database, Auth, Storage)
- Zod validation
- Helmet security headers
- Morgan logging
- Rate limiting

## Setup

### Prerequisites

- Node.js 22+
- Supabase project

### Installation

```bash
cd backend
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

### Development

```bash
npm run dev
```

Server runs on `http://localhost:5000`.

## Supabase Setup

### Database Tables

Create the following tables in your Supabase project:

#### profiles
```sql
create table profiles (
  id uuid references auth.users primary key,
  role text default 'editor'
);
```

#### projects
```sql
create table projects (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  slug text unique not null,
  category text not null,
  short_description text not null,
  full_description text not null,
  image_url text not null,
  website_url text,
  featured boolean default false,
  display_order integer default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
```

#### services
```sql
create table services (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  service_number text not null,
  short_description text not null,
  features jsonb not null,
  image_url text not null,
  highlighted boolean default false,
  display_order integer default 0
);
```

#### pricing_plans
```sql
create table pricing_plans (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text not null,
  price numeric not null,
  billing_type text not null,
  features jsonb not null,
  cta_text text not null,
  display_order integer default 0
);
```

#### testimonials
```sql
create table testimonials (
  id uuid default gen_random_uuid() primary key,
  client_name text not null,
  company text not null,
  designation text not null,
  review text not null,
  rating integer not null,
  image_url text,
  featured boolean default false
);
```

#### leads
```sql
create table leads (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text not null,
  phone text,
  company text,
  business_type text,
  message text,
  source text not null,
  status text default 'NEW',
  created_at timestamp with time zone default now()
);
```

#### settings
```sql
create table settings (
  id uuid default gen_random_uuid() primary key,
  site_name text default 'VPVM Growth Studio',
  hero_title text not null,
  hero_subtitle text not null,
  response_time text not null,
  sites_shipped text not null,
  email text not null,
  phone text not null,
  linkedin_url text,
  instagram_url text,
  calendly_url text
);
```

### Storage Bucket

Create a storage bucket named `website-assets` and set it to public.

The upload endpoint accepts a `multipart/form-data` request with:

- `image` (required) — the image file (max 5 MB, image mime types only)
- `folder` (optional) — a sub-folder prefix inside the bucket (letters, numbers, `-`, `_`)

### Row Level Security

Enable RLS on all tables and create appropriate policies.

## API Endpoints

### Public Routes

| Method | Endpoint              | Description             |
|--------|-----------------------|-------------------------|
| POST   | /api/auth/login       | Login                   |
| GET    | /api/projects         | List all projects       |
| GET    | /api/projects/:slug   | Get project by slug     |
| GET    | /api/services         | List all services       |
| GET    | /api/pricing          | List pricing plans      |
| GET    | /api/testimonials     | List testimonials       |
| POST   | /api/leads            | Submit a lead           |
| GET    | /api/settings         | Get site settings       |

### Admin Routes (require admin role)

| Method | Endpoint                    | Description           |
|--------|-----------------------------|-----------------------|
| GET    | /api/auth/me                | Get current user      |
| POST   | /api/admin/projects         | Create project        |
| PUT    | /api/admin/projects/:id     | Update project        |
| DELETE | /api/admin/projects/:id     | Delete project        |
| POST   | /api/admin/services         | Create service        |
| PUT    | /api/admin/services/:id     | Update service        |
| DELETE | /api/admin/services/:id     | Delete service        |
| POST   | /api/admin/pricing          | Create pricing plan   |
| PUT    | /api/admin/pricing/:id      | Update pricing plan   |
| DELETE | /api/admin/pricing/:id      | Delete pricing plan   |
| POST   | /api/admin/testimonials     | Create testimonial    |
| PUT    | /api/admin/testimonials/:id | Update testimonial    |
| DELETE | /api/admin/testimonials/:id | Delete testimonial    |
| GET    | /api/admin/leads            | List all leads        |
| PUT    | /api/admin/leads/:id        | Update lead status    |
| PUT    | /api/admin/settings         | Update site settings  |
| POST   | /api/uploads                | Upload image          |

## Response Format

Every response uses a consistent envelope.

Success:

```json
{
  "success": true,
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Error message"
}
```

Validation errors add an `errors` array:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": ["body.email: Invalid email address"]
}
```

Status codes: `400` validation/bad request, `401` missing/invalid token,
`403` non-admin, `404` not found, `409` conflict, `500` unexpected error.

## Project Structure

```
backend/
├── src/
│   ├── config/            # App configuration
│   ├── middleware/         # Express middleware
│   ├── modules/           # Feature modules
│   ├── routes/            # API route definitions
│   ├── utils/             # Shared helpers (HttpError)
│   ├── app.ts             # Express app setup
│   └── server.ts          # Server entry point
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Module Pattern

Each module follows Controller → Service → Supabase:

- **Controller**: Handles HTTP request/response
- **Service**: Business logic and Supabase queries
- **Schema**: Zod validation schemas
- **Types**: TypeScript type definitions

## License

Private - VPVM Growth Studio
