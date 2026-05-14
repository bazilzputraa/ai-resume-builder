# TODO - AI Resume Builder

## Step 1: Setup dependencies

- [x] Install core deps: supabase-js, framer-motion, lucide-react, html2canvas, jspdf, react-hook-form, zod, clsx, tailwindcss-animate, vercel analytics

## Step 2: UI framework wiring (shadcn/ui)

- [ ] Add shadcn/ui components + tailwind class config
- [ ] Add shared components: Button, Input, Card, Tabs, Dialog, etc.

## Step 3: Supabase client + SSR helpers

- [ ] Create `src/lib/supabase/client.ts` (browser)
- [ ] Create `src/lib/supabase/server.ts` (optional)

## Step 4: Auth pages

- [ ] Implement `/login` and `/register`
- [ ] Add protected route for dashboard/editor

## Step 5: Resume feature

- [ ] Create resume editor page (form: profile, experiences, educations, skills, contacts)
- [ ] Implement template picker (3 templates)
- [ ] Real-time preview component
- [ ] AI summary generator (rule-based or API route)

## Step 6: Supabase persistence

- [ ] Implement save/load resume to tables: resumes, experiences, educations, skills
- [ ] Ensure RLS works with auth.uid()

## Step 7: Export PDF

- [ ] Implement export button to generate PDF from preview

## Step 8: Dummy data

- [ ] Seed example templates/content (client-side or API seed)

## Step 9: Deploy checklist

- [ ] Add README instructions for Vercel env vars
