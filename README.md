# Research Studio (Vercel edition)

A private AI/ML study app: paper and section notes, confusion flags, equations, review schedule, comparison table, PyTorch practice, images, PDFs, notebooks, and full backup/import. Vercel hosts the frontend; Supabase stores notes and uploads and handles sign-in. The same Supabase project and login synchronize the local and hosted version. No backend keys or existing study data are included here.

## 1. Set up persistent storage and sign-in

1. Create a project at [Supabase](https://supabase.com/dashboard). Choose a region and plan that fit your needs.
2. Open its SQL Editor, paste the full contents of `supabase.sql` from the repository root and run it once. It creates a private `research-files` bucket and the workspace table. Row-level policies restrict access to the authenticated user's own data and files.
3. Under Authentication > Users, use the dashboard to create and confirm your own email/password user. Disable public sign-ups under Authentication settings if this is only for you. Don't share your sign-in details or commit them to GitHub.
4. In the project's Connect/API settings copy the project URL and **publishable key** (or legacy anon key). Do not use service-role or secret keys in the frontend.

## 2. Run locally

Install Node.js 22.13+ and Git. Clone this repository, then open its root folder:

```bash
npm ci
cp .env.example .env.local
```

On Windows you can copy the file using Explorer or PowerShell. Fill in the two values in `.env.local`:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

Then `npm run dev`, open the URL printed by Vite, and sign in. The database and files remain in Supabase when your computer is off. This version needs internet connectivity for sign-in and syncing. For completely offline, use the separate Research Studio local ZIP.

## 3. Deploy to Vercel

1. Sign in to [Vercel](https://vercel.com/new), import GitHub repository `raoankit72005/Ankit_portfolio`, and create or update the project you want to host Research Studio. The main branch now contains Research Studio only.
2. Keep **Root Directory** at the repository root (`.`), framework preset **Vite**, install command `npm ci`, build command `npm run build`, output directory `dist`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in the Vercel project environment (Production and Preview if desired). These two public client settings are intended for browser use; Supabase RLS protects data. Do not add a secret key.
4. Deploy, open the generated URL, and sign in using the same Supabase user as on your laptop. The Vercel site exposes a login screen; study data remains private to each account.

## 4. Migrate existing ChatGPT Sites data

On the original Research Studio, use **Export full backup**. On the new Vercel (or local Supabase) version, sign in and use **Import backup**. Import includes attachments and preserves earlier notes by adding copies on matching IDs. The old site is unchanged. If you remove an attachment from a paper here, its record is removed from the paper, not the original stored object; manage storage independently if you need to permanently delete it. Do not commit backups, credentials, or your private research notes to this public repository.

Uploads go directly to a private Supabase bucket (15 MB per file); they do not go through Vercel Functions. Large files and free-tier quotas depend on the provider. Keep periodic backups and review Supabase/Vercel usage before relying on hosting indefinitely.

## Verification

`npm run build` performs TypeScript and production-build checks. A real Supabase project is necessary for end-to-end data, login, and uploads; test login, note reload, image upload, and signed-in access after configuring your own project.
