# PSVWOOD — Personal Digital Archive

A React + TypeScript starter for your personal digital archive.

## What is included

- Public-facing PSVWOOD homepage and archive
- Responsive layout for desktop and mobile
- Content categories: Projects, Achievements, Ideas, Learning, Interests, Experiences and Journal
- Owner dashboard with create, edit, delete, search and filter
- Draft / Published / Archived status
- Public / Private / Unlisted visibility fields
- Profile editor
- Small attachment demo (up to 1.5 MB)
- Supabase SQL schema and starter RLS policies for the next integration milestone

## Requirements

- Node.js 20 LTS or newer
- npm
- VS Code (recommended)

## Run locally

1. Extract the ZIP.
2. Open the `PSVWOOD` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:

```bash
npm install
```

5. Copy `.env.example` to `.env`.
6. Change `VITE_DEMO_ADMIN_PASSWORD` to a password of your choice.
7. Run:

```bash
npm run dev
```

8. Open the local URL printed by Vite, normally `http://localhost:5173`.

## Open the owner dashboard

- Click **Owner login** in the header or **Owner access** in the footer.
- Enter the password configured in `.env`.
- You can add, edit, publish, unpublish, filter and delete archive entries.
- Use Profile settings to update the homepage introduction.

## Important: local demo limitations

This ZIP is a runnable local-first Phase 1 starter. It uses browser `localStorage` for demo content and a demo password to let you test the interface without creating cloud accounts.

- Data stays in the browser/device where it was entered.
- Clearing browser storage can remove demo content.
- The demo login is NOT secure production authentication.
- Do not deploy this demo login as your real public admin security.
- Demo attachments are stored as browser data URLs and limited to 1.5 MB.
- The demo is not yet connected to Supabase; the SQL migration is supplied as the next integration foundation.

Before public production use, complete Supabase Auth + database + Storage integration, apply and test RLS policies, and remove local demo authentication.

## Production build

```bash
npm run build
npm run preview
```

The generated website is in `dist/`.

## Supabase setup (next milestone)

1. Create a Supabase project.
2. Open SQL Editor.
3. Run `supabase/migrations/001_initial_schema.sql`.
4. Configure Supabase Auth and create your owner account.
5. Create a **private** Storage bucket called `psvwood-files`.
6. Add strict Storage policies scoped to authenticated owner folders.
7. Add your project URL and publishable/anon key to `.env`.
8. Implement and test the Supabase client integration before enabling production admin access.

Never put a Supabase service-role key in frontend code or any `VITE_` environment variable.

## Deploy later

Build with `npm run build`, then deploy the `dist` folder to Cloudflare Pages. For Git-based deployment, connect your repository and use:

- Build command: `npm run build`
- Build output directory: `dist`

For a React SPA, configure a fallback to `index.html` for routes such as `/admin`.

## Suggested next development milestone

Connect the current UI to Supabase so your archive is shared across devices, admin authentication is secure, and uploaded files are stored in cloud storage with proper permissions.
# PSVWOOD
