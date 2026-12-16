# ANIME LEGENDS — Pixel RPG Foundation

Foundation build 0.1.0: colorful pixel-art inspired hybrid RPG for landscape mobile and desktop.

## Included
- Supabase email/password authentication (register, login, logout, session restore).
- Player profile and progress persistence with PostgreSQL + RLS.
- Phaser 3 battle arena rendered from original procedural pixel-style shapes.
- Hybrid combat: automatic basic attacks + Q/W/E/R skill buttons and keyboard shortcuts.
- Starter Legends collection, world selection shell, profile and stage progression.
- Responsive landscape-first layout with portrait rotation notice.

## Requirements
- Node.js 20+
- A Supabase project

## Setup
1. Create a Supabase project.
2. Open Supabase Dashboard > SQL Editor.
3. Paste and run `supabase/schema.sql`.
4. Copy `.env.example` to `.env`.
5. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from Supabase Project Settings > API.
6. In Supabase Authentication > Providers, enable Email.
7. For quick testing, configure email confirmation according to your testing needs. If confirmation is enabled, users must verify their email before signing in.
8. Install and run:

```bash
npm install
npm run dev
```

Open the local URL shown by Vite.

## Build
```bash
npm run build
npm run preview
```

## Deploy
Deploy the repository to Vercel or another static hosting provider. Add the two `VITE_SUPABASE_*` environment variables in the hosting dashboard.

## Important security notes
- The browser must only contain the Supabase anon/publishable key. Never expose `service_role`.
- RLS policies restrict each account to its own profile and progress rows.
- This is a foundation prototype. The sample battle reward is currently granted by client-side code and can be modified by a determined user. Before public competitive release, move battle validation, rewards, summons, purchases and inventory writes into Supabase Edge Functions or another trusted server.
- Username creation is currently performed by the authenticated client; production should add server-side validation and collision handling.
- The sample game art uses original generated-in-code shapes and emoji placeholders. Replace these with commissioned/original sprite sheets and animation frames as the art pipeline matures.

## Suggested next milestones
1. Server-authoritative battle/reward functions.
2. Real sprite sheets, character animations, VFX and audio.
3. Full Legends data model, equipment, leveling, awakening and team formation.
4. Chapter/stage definitions, boss phases and difficulty scaling.
5. Summon system with transparent rates and server-side rolls.
6. Automated tests, save migration/versioning and observability.
