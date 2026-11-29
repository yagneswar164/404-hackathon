# SIDE-B // CHKDSK Recovery Terminal (`INSERT DISK 404`)

An original **FILE 04-C – OLD COMPUTER** 404 recovery experience built for the **haX.baby 404 Hackathon (Transmission #002)**.

When a visitor navigates to any missing route (such as `/nope` or `/deep/missing/route`), the server returns a genuine **HTTP 404** document response and boots into **CHKDSK // SIDE-B v2.4** — a late-1990s amber-phosphor disk-recovery utility.

---

## Features

- **Genuine HTTP 404:** Uses Next.js App Router [app/not-found.tsx](app/not-found.tsx) so single-segment and nested missing routes return HTTP `404` without `302` redirects or `200` SPA fallbacks.

- **Animated Boot Sequence:** On load, four BIOS lines step through before the main interface appears. Press **`Space`** or the **SKIP** button to skip instantly. `prefers-reduced-motion` bypasses the boot sequence entirely.

- **Intelligent URL Recovery:** Compares the missing pathname against `ROUTE_REGISTRY` in [lib/routes.ts](lib/routes.ts) using Damerau-Levenshtein fuzzy matching and ranks the closest valid routes with confidence percentages (e.g. `/archvie` → `/archive  94% match`).

- **Animated 3.5″ Floppy Swap & 64-Sector Scan (`[F2]`):** Pressing `F2` (or the **INSERT SIDE-B** button) animates the disk insertion, runs a real-time 64-sector platter scan with a live progress bar, then activates the **DAMAGE SECTOR REPORT** panel.

- **6-Sector Damage Map & Salvage Mini-Game:** After the scan, six interactive sectors on `DISK B: BACKUP` show HEALTHY, CORRUPTED, RECOVERING… or RECOVERED states. Tapping sectors `#12`, `#27`, and `#44` individually recovers them, reconstructing `RECOVERY_1998.TXT` from three salvaged fragments when all three are complete.

- **Surviving Directory Explorer & Preview Panel:** Keyboard- and pointer-navigable directory (`↑`/`↓` or `j`/`k`, `Enter` to open/preview, `Esc` to go back) with inline file preview for text/log files and navigation info for directory routes.

- **Interactive Recovery Terminal:** A real command terminal at the bottom accepts:
  - `HELP` — lists all commands
  - `DIR` / `LS` — lists directory entries
  - `SCAN` — re-runs the 64-sector scan (inserts disk if needed)
  - `RECOVER [12|27|44]` — salvages a specific sector
  - `STATUS` — shows current disk and salvage state
  - `HOME` — navigates to `/`
  - `ABOUT` — shows build info
  - `WHOAMI` — returns `GUEST@SIDE-B`
  - `SYSOP` — decrypts and displays the hidden SYSOP log
  - `CLEAR` — clears terminal output
  - `↑`/`↓` while in terminal — cycles through command history

- **F1 Help Overlay:** Press `F1` or click `[F1] Help` to show/hide the full keyboard reference.

- **Reset Sectors Button:** Resets the damage map and salvage progress so visitors can replay the experience.

- **Hidden SYSOP Easter Egg:** Entering the classic sequence `↑ ↑ ↓ ↓ ← → B A` (Konami-style) decrypts `SYSOP.LOG` into the directory and opens the classified SYSOP modal. Also accessible via the `SYSOP` terminal command.

- **The Forgotten Transmission — 1998:** Completing all 3 sector salvages (`#12`, `#27`, `#44`) reveals a live `SIGNAL DETECTED` indicator in the directory and Completion modal (also accessible via the `TRANSMIT` / `SIGNAL` terminal command). Visitors lock 3 carrier frames (`FRAME A`, `FRAME B`, `FRAME C`) to reconstruct a hidden 1998 transmission from `SYSOP-01`, with replay and dismiss controls.

- **Silent-by-Default Retro Audio:** Web Audio API cues in [lib/sound.ts](lib/sound.ts) start **muted** and only play when toggled on via **`[M] Sound: OFF → ON`** in the footer or by pressing `M`.

- **Keyboard Shortcuts:**
  | Key | Action |
  |-----|--------|
  | `F2` / `D` | Insert or Eject SIDE-B disk |
  | `F1` | Toggle Help overlay |
  | `H` | Navigate to Home `/` |
  | `M` | Toggle audio mute |
  | `Space` | Skip boot sequence |
  | `↑` / `↓` | Navigate directory |
  | `Enter` | Open selected entry |
  | `Esc` | Close SYSOP/Help modal → Go Back |
  | `↑↑↓↓←→ba` | Konami SYSOP Easter egg |

  > **Lenovo LOQ note:** On some Lenovo laptops with FnLock off, the physical `F2` key sends a media scan event instead of `F2`. Press `Fn + F2` to send the standard key, or use the `D` shortcut / the on-screen **INSERT SIDE-B** button as a reliable fallback.

- **Accessibility & Responsive Design:** High-contrast amber-on-charcoal palette (`#ffcf7b` / `#9dff7a` on `#1a1a16`), `:focus-visible` outlines on all interactive elements, `aria-label` on all icon-only controls, `aria-live` regions for status updates, `prefers-reduced-motion` skips all animations, and a touch-first `360px` mobile layout with 44px minimum tap targets.

- **Working Volume Routes:** `/`, `/about`, `/projects`, `/archive`, `/profile`, and `/contact` all return HTTP `200`.

---

## Design Language

| Token | Value | Use |
|-------|-------|-----|
| Amber phosphor | `#ffcf7b` | Primary text, headings, buttons |
| CRT charcoal | `#1a1a16` | Background |
| CRT surface | `#23231d` | Panel backgrounds |
| Bezel ridge | `#666258` | Borders |
| Inode green | `#9dff7a` | Healthy / success states |
| Sector warn | `#ff8a5b` | Damaged / error states |
| Scanlines | CSS `repeating-linear-gradient` | Subtle overlay at 3% opacity |
| Typography | Geist Mono (Next.js default) | All text |

---

## Technologies

- **Framework:** Next.js 16.4.6 (App Router, Turbopack) + React 19.3 + TypeScript
- **Styling:** Tailwind CSS v4 + custom CRT CSS variables in [app/globals.css](app/globals.css)
- **Audio:** Web Audio API (`RetroSoundEngine` in [lib/sound.ts](lib/sound.ts)) — no external audio library required
- **Testing:** Playwright Test (`@playwright/test`) with local Chrome

---

## Setup & Local Development

```bash
cd side-b
npm install
npm run dev
```

Open `http://localhost:3000` in your browser, or visit any missing path like `http://localhost:3000/nope` or `http://localhost:3000/deep/missing/route`.

---

## Testing Instructions

1. **Lint & Production Build:**
   ```bash
   npm run lint
   npm run build
   ```
2. **Automated End-to-End QA (Playwright against production `next start`):**
   ```bash
   npx playwright test
   ```
   The suite in [tests/side-b.spec.ts](tests/side-b.spec.ts) verifies 10 end-to-end specs:
   - HTTP `404` on `/nope`, `/deep/missing/route`, and `/random-missing-page`, HTTP `200` on all valid routes and `/favicon.ico`, and zero failed static assets or uncaught JS/React errors.
   - `1440px` desktop interactions: `[F2]` floppy swap, 64-sector scan, 3-sector salvage + completion modal + Forgotten Transmission 1998 3-frame reconstruction, intelligent URL recovery (`/archvie` → `/archive`, `/profle` → `/profile`, `/contcat` → `/contact`), directory explorer (`↑`/`↓`/`Enter`), `Tab` focus, `[M]` audio toggle, `[F1]` Help overlay, `[Esc]` Back, terminal commands (`HELP`, `DIR`, `SCAN`, `RECOVER`, `SYSOP`, `TRANSMIT`), and sector reset.
   - `360px` mobile touch interactions and `768px` tablet layout with zero horizontal overflow.
   - `prefers-reduced-motion: reduce` immediate Side-B mount (no boot delay).
   - SYSOP Konami Easter egg unlocks `SYSOP.LOG`.
   - `F2` keyboard guards: blocked in inputs/textareas, blocked during active scan, no duplicate triggers.

---

## Deployment Instructions (Vercel / Node.js)

1. Push the `side-b` directory to a public GitHub repository (or set **Root Directory** to `side-b` in Vercel).
2. Deploy with Next.js defaults (`npm run build`, output `.next`). Next.js App Router automatically serves `app/not-found.tsx` with HTTP status `404` for all unmatched routes.
3. Verify the live deployment:
   ```bash
   curl -s -o NUL -w "%{http_code}" https://YOURDOMAIN.com/nope
   # → 404
   curl -s -o NUL -w "%{http_code}" https://YOURDOMAIN.com/deep/missing/route
   # → 404
   curl -s -o NUL -w "%{http_code}" https://YOURDOMAIN.com/
   # → 200
   ```

---

## AI & Asset Disclosure

This project was built with assistance from **Google Antigravity** (powered by Gemini) for code generation, iteration, and debugging throughout the development session.

No external templates, copied code snippets, stock UI components, or third-party icon libraries were used. All HTML/CSS/TypeScript was written in this session. Audio is generated entirely with the Web Audio API — no audio files or libraries. No images or external fonts beyond the Next.js default Geist Mono are used.
