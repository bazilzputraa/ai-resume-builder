<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AI Resume Builder

## Commands
- `npm run dev` — dev server at http://localhost:3000
- `npm run build` — production build
- `npm run lint` — ESLint flat config (no args)
- No tests, no formatter, no pre-commit hooks.

## Architecture
- **Dual page dirs**: Routes live in root `app/`. `src/app/` holds a `(public)` route group re-exported by `app/page.tsx`.
- **Auth**: Client-side only (no middleware). Dashboard gates on `supabaseBrowser.auth.getUser()`.
- **Three Supabase clients** in `src/lib/supabase/`: `browser.ts` (client-side), `auth.ts` (SSR via `@supabase/ssr`), `admin.ts` (service role key).
- **Supabase env vars** (public keys) committed in `.env.local`.
- **CRUD quirk**: `saveResume()` deletes all child rows (experiences/educations/skills) then reinserts, rather than upserting.
- **AI summary** is rule-based in `src/lib/ai/summary.ts` (no API route).
- **Theme provider** in `src/components/theme-provider.tsx` — custom (not next-themes), toggles `dark` class on `<html>`.
- **Tailwind v4** — CSS-first config via `@import "tailwindcss"` in `globals.css` with `@variant dark`, `@theme inline`. The `tailwind.config.ts` exists only for shadcn/ui tooling.
- **shadcn/ui** — "new" style, zinc base, components in `src/components/ui/`.
- **Neo-brutalism design** — custom shadow utilities in `globals.css` (`shadow-neo`, `shadow-neo-sm`, etc.), heavy use of `border-2 border-black dark:border-white`.
- **PDF export** via jsPDF only (`src/lib/pdf-export.ts` — no html2canvas).
- **Resume types** (`ResumeDraft`, `Experience`, `Education`, `Skill`) in `src/types/resume.ts`. Supabase schema types in `src/types/supabase.ts`.
- **`@/` alias**: `./src/*` first, then `./*`.
- **Dummy data seeder** in `src/lib/dummy-data.ts` (`createDummyResume()`).
- `TODO.md` tracks remaining feature work.
