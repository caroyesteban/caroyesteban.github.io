Build a complete, production-ready Spanish wedding invitation web application in Next.js (App Router, TypeScript, Tailwind CSS) configured for static deployment on GitHub Pages with a persistent Supabase backend.

### 1. Core Requirements & Constraints
- **Couple & Date:** Title must prominently display **Esteban & Caro** and the date **Febrero 20, 2027** (countdown target `2027-02-20T15:00:00-06:00`).
- **Language:** 100% Spanish UI (`<html lang="es">`).
- **Responsive:** Must look and feel polished on both mobile (`375px+`) and desktop (`1280px+`).
- **GitHub Pages Static Export:** Configure `next.config.ts` with `output: 'export'`, `trailingSlash: true`, `images: { unoptimized: true }`, and `basePath` / `assetPrefix` read from `process.env.NEXT_PUBLIC_BASE_PATH || ''`. **Do not create Next.js API routes or Server Actions.**
- **BasePath Asset Helper:** Create `src/lib/assets.ts` exporting `withBasePath(path: string)` and use it for all local image/asset URLs so GitHub Pages subpath hosting never 404s.
- **Packages:** Install `framer-motion`, `lucide-react`, `@supabase/supabase-js`, `canvas-confetti`, and `@types/canvas-confetti`.

### 2. Visual Aesthetic (Editorial Botanical Luxury)
- **Palette:**
  - Canvas/Paper: `#FAF7F2` (Warm Ivory)
  - Cards: `#FFFFFF` with `#E8E0D5` borders
  - Primary Accent: `#1B3022` (Deep Forest Emerald)
  - Gold Accent: `#C5A059` (Antique Champagne Gold)
  - Text Primary: `#242422`, Text Muted: `#6E6A63`
  - Confirmed Badge: `#2E5A3E` text on `#EDF4EF` background
  - Error: `#9E3A3A`
- **Fonts (`next/font/google`):** `Cormorant Garamond` (display/headings/monogram), `Plus Jakarta Sans` (body/UI), `JetBrains Mono` (hex code input).
- **Details:** Subtle CSS SVG cotton-paper grain overlay (`opacity: 0.03`), fine gold hairline dividers (`rgba(197, 160, 89, 0.35)`), and smooth Framer Motion transitions.

### 3. Persistent Backend & Security (`supabase/schema.sql` + Mock Fallback)
- Create `supabase/schema.sql` containing:
  1. `public.parties` (`id UUID PK`, `hex_code TEXT UNIQUE` uppercase 4–8 hex chars, `party_name TEXT`, `created_at TIMESTAMPTZ`).
  2. `public.guests` (`id UUID PK`, `party_id UUID FK ON DELETE CASCADE`, `full_name TEXT`, `is_confirmed BOOLEAN DEFAULT FALSE`, `confirmed_at TIMESTAMPTZ`, `sort_order INT DEFAULT 0`).
  3. Enable RLS on both tables with **no public table policies** (block direct table reads/writes from `anon`).
  4. Two `SECURITY DEFINER` PostgreSQL RPC functions granted to `anon`:
     - `get_party_by_code(p_hex_code TEXT) RETURNS JSONB`: cleans input (`UPPER(TRIM(REPLACE(p_hex_code, '#', '')))`), returns `NULL` if invalid, or `{ id, hex_code, party_name, guests: [{ id, full_name, is_confirmed, confirmed_at }] }`.
     - `confirm_guest_rsvp(p_hex_code TEXT, p_guest_id UUID) RETURNS JSONB`: verifies the guest belongs to the party matching `p_hex_code` and performs a **one-way update** `is_confirmed = TRUE, confirmed_at = COALESCE(confirmed_at, NOW())` (no boolean parameter—undo must be impossible at the DB layer).
  5. Sample seed data at the bottom (commented or clearly marked) with 3 test parties using codes `A1B2C3`, `D4E5F6`, and `F00D99`.
- Create `src/lib/rsvpService.ts` that switches cleanly between Supabase RPC calls and a `localStorage`-persisted Mock Mode when `NEXT_PUBLIC_USE_MOCK_DB=true` (seeded with the same 3 test parties so the app can be tested end-to-end immediately before Supabase credentials are configured).
- Create `.env.example` and `.env.local` (with `NEXT_PUBLIC_USE_MOCK_DB=true` for local testing).
- Create `scripts/generate-codes.mjs` to convert a CSV of parties/guests into SQL `INSERT` statements with unique random 6-character uppercase hex codes.

### 4. Locked Envelope Gate & Session Behavior (`EnvelopeGate.tsx`)
- Initial screen is a centered, tactile luxury locked envelope with an embossed gold wax seal (`E & C`), **Esteban & Caro**, **Febrero 20, 2027**, and subtitle *"Ingresa tu código de invitación para abrir el sobre"*.
- Monospace hex input (`maxLength={8}`), auto-uppercases and strips spaces/`#`, validates `/^[0-9A-F]{4,8}$/i`. Also reads `?code=` from the URL query string to pre-fill the input.
- Invalid code: horizontal shake animation + inline message *"Código no válido. Verifica los caracteres de tu invitación."*
- Valid code: Framer Motion 3D unlock sequence (wax seal fades/cracks, top flap rotates open, inner invitation card rises and transitions into the main app).
- Persist only the validated `hex_code` in `localStorage` (`ec_wedding_code`). **Never cache RSVP status as truth**—on every page load with a saved code, always call `get_party_by_code` to hydrate the freshest persisted confirmation state.
- Include a subtle *"Ingresar otro código"* button in the footer to clear `localStorage` and return to the locked envelope.

### 5. App Shell, Hero & 5 Spanish Tabs
- Centralize all editable Spanish text, venue info, schedule, dress code details, and gift/bank info in `src/config/weddingContent.ts`.
- **Hero (`HeroHeader.tsx`):** **Esteban & Caro**, **Febrero 20, 2027**, personalized pill (*"Invitación para: [party_name]"*), and live countdown (`Días · Horas · Minutos · Segundos`).
- **Navigation (`NavigationTabs.tsx`):** Desktop sticky top tab bar with Framer Motion `layoutId` gold underline; mobile fixed bottom navigation bar (`safe-area-inset-bottom` padded) with Lucide icons and labels:
  1. **Lugar (`VenueTab.tsx`):** Ceremony & reception cards, responsive Google Maps embed, **Abrir en Google Maps** and **Abrir en Waze** buttons, and **Agregar al Calendario** (generates and downloads a valid `.ics` file for Feb 20, 2027).
  2. **Vestimenta (`DressCodeTab.tsx`):** Formal/Etiqueta guidelines split into *Ellas* / *Ellos*, visual color palette swatches, and polite note reserving white/ivory/beige for the bride.
  3. **Regalos (`GiftsTab.tsx`):** Warm Spanish intro + modular gift cards (SINPE Móvil, IBAN transfer, registry link) with one-click **Copiar** -> **¡Copiado!** feedback.
  4. **Confirmación (`RsvpTab.tsx` + `ConfirmModal.tsx`):**
     - Party header showing confirmation progress (e.g., *"1 de 3 personas confirmadas"*).
     - Populates the exact guest list belonging to the unlocked party code.
     - Each guest row: full name + status caption on the left; **strictly right-aligned** action on the right:
       - Unconfirmed: interactive **Confirmar** button.
       - Confirmed: locked, disabled **Confirmado** badge with check icon (cannot be clicked or undone).
     - Clicking **Confirmar** opens an accessible modal (`ConfirmModal.tsx`):
       - Displays the guest's name, date (**20 de febrero de 2027**), and an amber/gold warning box: *"Atención: Una vez confirmada la asistencia, esta acción es definitiva y no se puede deshacer."*
       - Buttons: **Cancelar** and **Sí, confirmar** (shows loading spinner during RPC call).
       - On success: replaces guest with returned confirmed record, closes modal, triggers subtle gold `canvas-confetti`, and shows a confirmation toast. On error: keeps modal open with retry message.
  5. **Fotos (`PhotosTab.tsx`):**
     - In `src/app/page.tsx` (Server Component at build time), scan `public/images/engagement/` via `fs.readdirSync` for `.jpg`, `.jpeg`, `.png`, `.webp`, `.avif` (sorted alphabetically) and pass filenames into `<WeddingApp />`. Ensure the folder exists (`.gitkeep`) and gracefully render a styled Spanish empty state if no photos are present yet.
     - Responsive masonry grid (1–2 cols mobile, 3 cols desktop) + fullscreen lightbox with Next/Prev buttons, keyboard navigation (`ArrowLeft`, `ArrowRight`, `Escape`), touch swipe, and photo counter.

### 6. GitHub Pages Deployment (`.github/workflows/deploy.yml`)
- Trigger on push to `main`.
- Use Node 20, `npm ci`, and `npm run build` with env vars:
  - `NEXT_PUBLIC_SUPABASE_URL` (from secrets)
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (from secrets)
  - `NEXT_PUBLIC_BASE_PATH` (from repo variable or `/<repo-name>`)
  - `NEXT_PUBLIC_USE_MOCK_DB=false`
- Create `out/.nojekyll`, upload `./out` with `actions/upload-pages-artifact@v3`, and deploy with `actions/deploy-pages@v4`.

### 7. Verification Before Finishing
1. Run `npm run build` and confirm `/out` builds with zero TypeScript or static-export errors.
2. Verify both mobile (`375px`) and desktop (`1280px`) layouts have no horizontal overflow and the mobile bottom nav does not cover content.
3. Verify the full RSVP lifecycle in Mock Mode: invalid hex rejected -> `A1B2C3` unlocks envelope -> right-aligned **Confirmar** opens modal -> **Cancelar** changes nothing -> **Sí, confirmar** locks guest -> full page reload preserves confirmed state with no undo option.
4. Confirm engagement images placed in `public/images/engagement/` render via `withBasePath` and open properly in the lightbox.