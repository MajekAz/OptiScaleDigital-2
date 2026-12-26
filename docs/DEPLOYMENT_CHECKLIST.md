# OptiScale Digital V4.0.1 — Hostinger Staging & Deployment Checklist

> **Do NOT deploy to live production until Hostinger staging and actual-device acceptance testing are complete.**

---

## Phase 1: Pre-Deployment Backups
- [ ] Export existing MySQL database backup via Hostinger **phpMyAdmin** (preserves all contacts, bookings, subscribers, blog posts).
- [ ] Back up current `public_html/index.html`, `public_html/.htaccess`, and `public_html/api/` (keep note of current DB credentials).
- [ ] Record existing filenames inside `public_html/assets/` (do **NOT** delete them).

## Phase 2: Package Verification
- [ ] **`optiscale-digital-hostinger-dist-v4.0.1-2026-12-25.zip`** → frontend static assets + root `.htaccess` (contains `assets/index-BfckH2Hs.css`, `assets/index-B7us7XX5.js`, `images/og/optiscale-og-1200x630.png`; zero `.env`, zero `node_modules`, zero `api/`).
- [ ] **`optiscale-digital-php-backend-v4.0.1-2026-12-25.zip`** → hardened `api/` + `uploads/.htaccess` + `api/migrations/v4_rate_limits.sql` (zero real credentials).
- [ ] Verify SHA-256 checksums match the handoff summary.

## Phase 3: Secure Backend Migration (See `docs/BACKEND_MIGRATION_GUIDE.md`)
- [ ] Create `optiscale_config.php` **outside `public_html/`** (preferred) or `public_html/api/config.php` (`0600`) with real DB credentials and hashed admin password from `php api/generate_password_hash.php`.
- [ ] Leave `'upload_dir' => null` (auto-resolves `<public_html>/uploads`) or specify an explicit absolute path (e.g. `'/home/<hostinger_user>/public_html/uploads'`).
- [ ] Run `api/migrations/v4_rate_limits.sql` in Hostinger phpMyAdmin (non-destructive; adds `rate_limits` table only).
- [ ] Upload `optiscale-digital-php-backend-v4.0.1-2026-12-25.zip` contents (`api/` and `uploads/.htaccess`).
- [ ] Run `php -l api/*.php` via SSH (or verify on staging PHP 8.2/8.3).
- [ ] Confirm `public_html/api/setup.php` is **deleted** (after initial setup if brand new).

## Phase 4: Frontend Upload (Asset-Retention Order)
1. [ ] Upload new `assets/` (`index-BfckH2Hs.css`, `index-B7us7XX5.js`) **alongside** old hashed files — do **NOT** delete old hashed assets immediately.
2. [ ] Upload `favicon.svg`, `robots.txt`, `sitemap.xml`, and `images/` (including `images/og/optiscale-og-1200x630.png`).
3. [ ] Upload/replace `public_html/.htaccess`.
4. [ ] **LAST**, replace `public_html/index.html`.

## Phase 5: Cache Purge
- [ ] Purge Hostinger **hCDN** cache (if enabled) and **LiteSpeed Cache**.

## Phase 6: Post-Deployment Verification
- [ ] Homepage renders with local compiled CSS (`Content-Type: text/css`) and zero `cdn.tailwindcss.com` requests.
- [ ] Missing asset `/assets/missing.css` returns **`404`**, not `index.html`.
- [ ] OG image `https://optiscaledigital.co.uk/images/og/optiscale-og-1200x630.png` returns `200 image/png`.
- [ ] View-source of `https://optiscaledigital.co.uk/` shows canonical, `og:url`, `og:image`, and `twitter:image` using `https://optiscaledigital.co.uk/` (zero `ais-pre-` URLs).
- [ ] Mobile Safari (`390px`): full-screen navy drawer opens, Services expands, closes cleanly.
- [ ] Security checks:
  - `GET /api/admin_data.php` unauthenticated → `401`
  - `GET /api/admin_data.php?key=secret123` → `400`
  - `GET /api/config.php` → `403`
  - `GET /api/setup.php` → `403`/`404`
  - Admin login works with hashed password, issues `HttpOnly; Secure; SameSite=Strict` cookie, rate-limits after 5 failures per IP+username / 10 per account (`429`), uploads JPG/PNG only into `<public_html>/uploads/`, rejects `.php`/`.svg` (`415`), and verifies confirmed server-side logout.
- [ ] Blog & logging checks:
  - `/blog` requests root-relative `/api/blog.php`.
  - `/post/<valid_id>` requests `/api/blog.php?id=<valid_id>` and displays the matching article.
  - `/post/999999` returns genuine **Post Not Found** state (no unrelated article fallback).
  - Submitting Contact form logs zero personal data to browser console.
- [ ] Consent & integrations: GA4 (`G-QFYBNQCTYD`) Consent Mode v2 default-denied + update on grant; Meta Pixel deferred until marketing consent; Contact, Booking, Newsletter CRM, WhatsApp, and E-book Shop all verified. *(Note: live CRM forms are not auto-synced to MySQL `/admin` Enquiries.)*
- [ ] After **7–14 days** of stable live operation, old unused hashed files in `public_html/assets/` may be pruned safely.
