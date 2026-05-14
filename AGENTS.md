<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AI Resume Builder

## Commands
- `npm run dev` — dev server at http://localhost:3000
- `npm run build` — production build
- `npm run lint` — ESLint (flat config, no args)
- No tests configured.

## Architecture
- **Pages** live in root `app/` (not `src/app/`). `src/app/` holds a route group re-exported by `app/page.tsx`.
- **Route groups**: `(auth)` wraps `/login` and `/register` (unprotected). Dashboard at `/dashboard` is client-side auth-gated only (no middleware).
- **Three Supabase clients** in `src/lib/supabase/`: `browser.ts` (client-side), `auth.ts` (server/SSR via `@supabase/ssr`), `admin.ts` (service role key).
- **AI summary** is rule-based in `src/lib/ai/summary.ts` — no API route.
- **Theme provider** in `src/components/theme-provider.tsx` is custom (not next-themes), toggles `dark` class on `<html>`.
- **`@/` alias** maps to `./src/*` first, then `./*`.
- **`cn()` helper** in `src/lib/utils.ts` uses clsx + tailwind-merge.
- PDF export via html2canvas + jspdf (`src/lib/pdf-export.ts`).
- Resume types: `ResumeDraft`, `Experience`, `Education`, `Skill` in `src/types/resume.ts`.
- Supabase schema types in `src/types/supabase.ts` (matches SQL schema with RLS policies, `handle_new_user` trigger).
- CRUD operations in `src/lib/supabase/queries.ts` — `saveResume`, `fetchResumes`, `fetchResumeWithDetails`, `deleteResume`.
- Dummy data seeder in `src/lib/dummy-data.ts` (`createDummyResume()`).

## State
- Save/load/delete resumes from Supabase is wired. PDF export works. No middleware — dashboard is client-side auth-gated only.
- `.env.local` with Supabase public keys is committed.
- `TODO.md` tracks remaining feature work.
