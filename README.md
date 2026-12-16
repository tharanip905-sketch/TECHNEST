# TECHNEST — INNOVATE NOW

A complete, futuristic, multi-page digital platform for **TECHNEST** built with React, Vite, Tailwind CSS, Framer Motion, Three.js / React Three Fiber, React Router, and Supabase.

## Features

- **Unmodified Official Logo**: Uses `public/images/technest-logo.jpg` directly without altering text, colours, shape, or proportions.
- **Session-Aware Welcome Intro**: Pure black reveal, electric-blue lighting around the logo, floating particles, `Skip Intro`, and `EXPLORE TECHNEST →`.
- **Multi-Page Architecture**:
  - `/` Home (3D orbital tech scene, services preview, featured projects, CTA)
  - `/about` About TECHNEST
  - `/projects` & `/projects/:slug` Project portfolio & case studies with search and category filters
  - `/posters` Posters & Designs Gallery with full-size lightbox modal
  - `/services` Digital Services catalog with direct **Order Your Project** actions
  - `/ai-studio` AI Studio with AI Project Assistant, Website Planner, Design Assistant, Estimator & Client Support
  - `/order-project` 5-step Project Order Form backed by Supabase PostgreSQL and email confirmation notifications
  - `/contact` Official Email, WhatsApp Business & Social links
  - `/login`, `/register` & `/dashboard` User authentication and dashboard
  - `/admin/login` & `/admin/dashboard` Role-verified Admin Dashboard with Project Orders, catalog CRUD, and image uploads
- **Floating AI Voice Assistant**: Multilingual (English, Tamil, Tanglish) voice and text assistant across pages.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your Supabase and contact values:
   ```bash
   cp .env.example .env
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Run unit tests & production build:
   ```bash
   npm test
   npm run build
   ```

## Supabase Setup

1. Create a Supabase project at https://supabase.com.
2. Open the **SQL Editor** and run `supabase/schema.sql`.
3. Optionally run `supabase/seed.sql` (or click **Import 13 Starter Projects** inside `/admin/dashboard`).
4. Create your first Admin account:
   - In Supabase Dashboard → **Authentication → Users**, click **Add user** and create an email/password account.
   - Copy the created user's UUID (`id`) and run this in the SQL Editor:
     ```sql
     insert into public.admin_users (user_id, email, role)
     values ('YOUR-USER-UUID', 'your-admin-email@example.com', 'admin');
     ```
5. Sign in at `/admin/login`.

## Project Order Email Notifications Setup (Supabase Edge Function)

Order confirmation emails and admin notifications are sent securely from `supabase/functions/send-order-notification/index.ts` to:
- `technestdigitals1625@gmail.com` (Admin notification with complete order details)
- Customer's submitted email address (Order confirmation with Order ID, Project Name, and TECHNEST contact details)

1. Deploy the Edge Function:
   ```bash
   supabase functions deploy send-order-notification
   ```
2. Configure server-side secrets in Supabase:
   ```bash
   supabase secrets set RESEND_API_KEY=re_your_api_key
   supabase secrets set FROM_EMAIL="TECHNEST <onboarding@resend.dev>"
   ```
3. Submit a test order on `/order-project` and manage statuses (`Order Received` → `Completed`) internally inside `/admin/dashboard` → **Project Orders**.

## AI Gateway & Cloud TTS Setup (Supabase Edge Functions)

All AI voice/assistant features route through `supabase/functions/ai-gateway/index.ts` and `supabase/functions/ai-tts/index.ts` with server-side rate limiting and usage logging. No API keys are ever placed in frontend code.

1. Deploy the AI Edge Functions:
   ```bash
   supabase functions deploy ai-gateway
   supabase functions deploy ai-tts
   ```
2. Set your LLM provider key on Supabase:
   ```bash
   supabase secrets set GEMINI_API_KEY=your_gemini_api_key
   # and/or for OpenAI text, DALL-E 3 images, and Cloud TTS:
   supabase secrets set OPENAI_API_KEY=your_openai_api_key
   ```

## Vercel Deployment

`vercel.json` configures Vercel for this Vite SPA:
- **Framework Preset**: `vite`
- **Install Command**: `npm install`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Root Directory**: `.` (repository root)
- **SPA Rewrite**: All routes rewrite to `/index.html` so direct URLs and page refreshes on `/projects`, `/services`, `/order-project`, `/contact`, etc. work without 404 errors.

Configure these Environment Variables in **Vercel → Project → Settings → Environment Variables**:
- **Frontend (`VITE_*`)**:
  - `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_MEASUREMENT_ID`
  - `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
  - `VITE_PUBLIC_SITE_URL` *(set `https://technestdigital.vercel.app` in Vercel Production so password recovery redirects to `https://technestdigital.vercel.app/reset-password`; keep unset locally so local dev stays separate)*
- **Server-side Secrets (Vercel Serverless Functions `/api/contact` & `/api/auth-resend-verification`)**:
  - `RESEND_API_KEY` — Resend API key from https://resend.com/api-keys
  - `FROM_EMAIL` — Verified sender (e.g. `TECHNEST <noreply@yourdomain.com>` or `TECHNEST <onboarding@resend.dev>` for Resend test account email)
  - `CONTACT_RECIPIENT_EMAIL` — Admin recipient (`technestdigitals1625@gmail.com`)
  - `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` — From Supabase Project Settings → API (never expose `service_role` in `VITE_*`)
  - `FIREBASE_SERVICE_ACCOUNT_JSON` — Optional Firebase Admin SDK service account JSON from Firebase Console → Project Settings → Service Accounts (enables email-only Resend Verification via Resend API)

### Supabase & Firebase Password Recovery Redirect Setup
1. In **Supabase Dashboard → `tkdasfgbsuhxqcxgdwsw` → Authentication → URL Configuration**:
   - Set **Site URL** to `https://technestdigital.vercel.app` (remove `http://localhost:3000`).
   - Under **Redirect URLs**, add `https://technestdigital.vercel.app/reset-password` (and keep `http://localhost:5173/reset-password` for local development only if testing locally).
2. In **Firebase Console (`technest-b9926`) → Authentication → Settings → Authorized domains**, add `technestdigital.vercel.app` (and `localhost`).
3. In **Firebase Console → Authentication → Templates → SMTP settings**, configure Resend SMTP (`smtp.resend.com`, port `465` SSL or `587` TLS, username `resend`, password `<RESEND_API_KEY>`, verified sender email) so Firebase signup verification & password reset emails deliver reliably.
