# Book Share (Jatt / Baqa al-Gharbiyye)

Monorepo for a free school-book sharing platform (Arabic, RTL).

## Structure
- `apps/web` - Next.js (React) web app (Arabic RTL UI)
- `apps/mobile` - Expo (React Native) app for iOS/Android
- `apps/backend` - Java (Spring Boot) REST API
- `apps/desktop` - JavaFX desktop admin/app shell
- `supabase/` - Database schema / RLS / storage setup notes (used by web MVP; backend can use Postgres/Supabase DB)

## Current status
- Web app scaffolded (Next.js + Tailwind) and moved into `apps/web`.
- Monorepo root created.
- Next: implement Stage 1 (database/security) and Stage 2 (add/browse books).

## Dev (web)
```bash
npm install
npm run dev:web
```

## Notes
- User-facing product language: Arabic (RTL).
- Towns limited to: Jatt (جت) and Baqa al-Gharbiyye (باقة الغربية).
- All books are free. Selling is forbidden.
