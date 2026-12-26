# OptiScale Digital V4.0.1 — Security & Production Readiness QA Report

**Date:** 25 December 2026  
**Status:** **PASS — Ready for Hostinger Staging & Actual-Device Acceptance Testing (NOT deployed to live site)**  
**Target Production Domain:** `https://optiscaledigital.co.uk/`  
**E-book Shop:** `https://shop.optiscaledigital.co.uk/e-books/`

---

## 1. Executive Summary

V4.0.1 applies the six final targeted corrections requested after independent QA review of V4.0 while preserving all approved mobile responsiveness improvements, branding, pages, metadata, Google Analytics / Consent Mode v2, Meta Pixel consent controls, WooCommerce e-book shop links, WhatsApp button, Client Portal/onboarding routes, and Google Apps Script CRM integrations.

### Deliverables (3 Clean Packages — Zero Secrets)
1. **`optiscale-digital-hostinger-dist-v4.0.1-2026-12-25.zip`** — production frontend `dist/` contents at ZIP root plus hardened root `.htaccess` and `/images/og/optiscale-og-1200x630.png`.
2. **`optiscale-digital-php-backend-v4.0.1-2026-12-25.zip`** — standalone hardened PHP `api/` backend package, `uploads/.htaccess`, `api/config.example.php` (no real credentials), CLI password hash generator, non-destructive SQL migration (`api/migrations/v4_rate_limits.sql`), and `BACKEND_MIGRATION_GUIDE.md`.
3. **`optiscale-digital-source-v4.0.1-2026-12-25.zip`** — complete React/Vite source, synced `package-lock.json`, `bun.lock`, hardened `api/`, `public/` (including `1200×630` PNG OG image), `README.md`, and `docs/`.

---

## 2. Priority 1 & 2: Authentication & PHP Backend Safeguards

- **Zero hardcoded credentials in frontend or compiled JS:** Removed hardcoded access key (`secret123`), `?key=` query-parameter auth, unauthenticated upload fallbacks, and demo fallback lead arrays from `pages/AdminDashboard.tsx`.
- **Secure server-side sessions (`api/auth.php`, `api/bootstrap.php`):**
  - Verifies administrator passwords using `password_verify()` against Argon2id/bcrypt hashes stored in server config (`optiscale_config.php` outside `public_html/` or protected `api/config.php`).
  - Issues `HttpOnly`, `SameSite=Strict`, `Secure` (on HTTPS) session cookies (`optiscale_admin_sid`) with `session_regenerate_id(true)` on login, 30-minute idle timeout, 8-hour absolute timeout, and User-Agent hash check.
  - Protects all state-changing admin requests (`POST`, `PUT`, `DELETE`) with server-generated `X-CSRF-Token` headers stored strictly in React memory (never in `localStorage`/`sessionStorage`) and origin verification.
  - Rate-limits login attempts (`5` attempts per `15` minutes per IP+username, `15` per IP) via MySQL `rate_limits` table returning `429` + `Retry-After`.
  - Clean logout destroys session data and expires cookie immediately.
  - Unauthenticated access to `api/admin_data.php`, `api/upload.php`, and write actions on `api/blog.php` returns `401`. Public `GET /api/blog.php` exposes only `published` (and past-`scheduled`) posts.
  - Legacy `?key=` parameters are explicitly rejected with `400`.
- **Hardened PHP endpoints:**
  - `api/db_connect.php`: external config loader, `utf8mb4`, `MYSQLI_REPORT_STRICT`, errors logged internally without leaking `$conn->connect_error`.
  - `api/contact.php`, `api/booking.php`, `api/subscribe.php`: converted to prepared statements, strict validation, CR/LF stripping against mail header injection, and IP rate limiting.
  - `api/blog.php`: prepared statements for all operations including `DELETE`, strict status/date/URL validation, and `DOMDocument` allowlist HTML sanitization (`api/sanitizer.php`).
  - `pages/BlogPostPage.tsx`: defense-in-depth client-side HTML sanitization using `dompurify`.
  - `api/upload.php`: admin session + CSRF auth, JPG/PNG/WebP allowlist only (SVG/PHP/HTML/JS blocked), `finfo` real MIME check + `getimagesize()` binary check, 5 MB cap, random hex filenames, `0750`/`0640` permissions, and automatic `uploads/.htaccess` blocking script execution.
  - `api/setup.php`: disabled by default (`setup_enabled => false`), requires CLI or `POST` with `X-Setup-Token`, blocked in `api/.htaccess`, and instructions require deleting it after setup.
  - Strict CORS allowlist (`https://optiscaledigital.co.uk`, `https://www.optiscaledigital.co.uk`) — no wildcard `*`.
  - `api/.htaccess` denies direct HTTP access to `config.php`, `config.example.php`, `bootstrap.php`, `db_connect.php`, `sanitizer.php`, `generate_password_hash.php`, `setup.php`, and `*.sql`/`*.log`/`*.json`.

*Static PHP check note:* The build container does not include a PHP CLI binary, so PHP files were verified via structural brace/tag review (all 13 files start with `<?php`, balanced `{}` pairs, PHP 8.0–8.4 compatible with zero deprecated `mb_convert_encoding(..., 'HTML-ENTITIES')`). Operators should run `php -l api/*.php` or verify on Hostinger staging (PHP 8.2/8.3) per `docs/BACKEND_MIGRATION_GUIDE.md`.

---

## 3. Priority 3: Production Metadata & Social Sharing Image

- Replaced all AI Studio preview-domain references (`ais-pre-...` / `ais-dev-...`) across `index.html` and `components/SEO.tsx` with `https://optiscaledigital.co.uk/`.
- Added `<link rel="canonical" href="https://optiscaledigital.co.uk/" />` in `index.html`.
- Generated a crisp **`1200×630` PNG** social sharing image (`public/images/og/optiscale-og-1200x630.png`, 659 kB) and wired `og:image`, `og:image:secure_url`, `itemprop="image"`, `link rel="image_src"`, and `twitter:image` to `https://optiscaledigital.co.uk/images/og/optiscale-og-1200x630.png` (`image/png`, `1200×630`).

---

## 4. Clean Build, Automated Security Scan & Browser Checks

| Verification Check | Result |
| --- | --- |
| Clean `npm ci` (325 packages, 9s) | **PASS** |
| Clean `npm run lint` (`tsc --noEmit`) | **PASS** |
| Clean `npm run build` (`vite build`) | **PASS** |
| Compiled CSS (`dist/assets/index-BfckH2Hs.css`) | **100.51 kB** (gzip 15.69 kB), `0` raw `@tailwind`, `0` CDN Tailwind |
| Compiled JS (`dist/assets/index-B7us7XX5.js`) | **1,569.23 kB** (gzip 408.50 kB) |
| Grep for `secret123`, `ais-pre-`, `ais-dev-`, `cdn.tailwindcss.com`, `CONTACT FORM PAYLOAD`, `./api/blog.php` in `dist/` | **0 matches** |
| PHP structural check (all 13 files in `api/`) | All start with `<?php`, string/comment-aware brace balance **13/13 OK** |
| Playwright `/post/7` (mocked 200 JSON) | Renders article `7` cleanly |
| Playwright `/post/999999` (mocked 404 JSON) | Renders genuine **Post Not Found** state (no unrelated fallback) |
| Playwright `/admin` logout (500 failure) | Retains authenticated view and displays retry notice |
| Playwright `/admin` logout (200 confirmed) | Clears session state and returns to login screen |
| Mobile `390×844` horizontal overflow | `0 px` |

---

## 4b. V4.0.1 Targeted Corrections & CRM Architecture Verification

1. **Upload Directory Config (`api/config.example.php`, `api/upload.php`):** Set `'upload_dir' => null` so `api/upload.php` resolves `<docroot>/uploads` safely relative to itself even when `optiscale_config.php` lives outside `public_html/`. Non-absolute or `..` traversal overrides are rejected with HTTP `500`.
2. **Verified Server-Side Logout (`pages/AdminDashboard.tsx`):** `handleLogout` confirms `{ success: true, authenticated: false }` (or `401` if already expired) before clearing local session state, disables logout buttons while in flight, and shows a clear retry message on failure.
3. **Fail-Closed Concurrency-Safe Rate Limiting (`api/bootstrap.php`, `api/auth.php`):** Uses MySQL advisory lock (`GET_LOCK`/`RELEASE_LOCK`), pre-verification slot reservation, account-wide protection (`admin_login_account`, 10/3600s) alongside `admin_login` (5/900s) and `admin_login_ip` (15/900s), fails closed (`503`) on DB errors, and cleans up only rows older than global max retention (`>= 86400s` / longest configured window).
4. **Root-Relative Blog API & Not-Found State (`pages/Blog.tsx`, `pages/BlogPostPage.tsx`):** Changed `./api/blog.php` to `/api/blog.php` and `/api/blog.php?id=<id>`; eliminated fallback to `BLOG_POSTS[0]` on missing/nonexistent posts.
5. **Removed Personal Form Logging (`pages/Contact.tsx`):** Removed `console.log("CONTACT FORM PAYLOAD:", payload)`.
6. **CRM vs MySQL Synchronisation:** Confirmed **no automatic sync** exists. Live forms (`Contact.tsx` dedicated script URL; `Booking.tsx`, `NewsletterForm.tsx`, `DesignBrief.tsx` shared `CRM_ENDPOINT`) post exclusively to Google Apps Script (`mode: 'no-cors'`), whereas `api/contact.php`, `api/booking.php`, and `api/subscribe.php` (feeding `/admin`) are not invoked by the frontend. Documented in `docs/BACKEND_MIGRATION_GUIDE.md` Section 7 without modifying working CRM integrations.

---

## 5. Preserved Integrations (Unchanged Behaviour)

- Single Google tag (`gtag.js`) for `G-QFYBNQCTYD` with legacy destination `G-V4SM3069P2` and Google Consent Mode v2 defaults (`denied` until granted; cookieless pings when denied).
- Meta Pixel (`1627665848697345`) strictly deferred until `marketing` consent is granted.
- Contact, Consultation Booking, and Newsletter Google Apps Script CRM endpoints.
- E-book shop links (`https://shop.optiscaledigital.co.uk/e-books/`).
- WhatsApp floating widget, Client Portal/onboarding flows, and all approved responsive layouts & full-viewport mobile drawer fix.

---

## 6. Non-Blocking Advisories

- **No live PHP credentials included:** Server admin must create `optiscale_config.php` (outside `public_html/`) and generate `admin_password_hash` via `php api/generate_password_hash.php`.
- **Delete `api/setup.php`** after any fresh install.
- **Unused `public/assets/aistudio/image_9fa62d05.png`:** Excluded from the production frontend deployment ZIP.
- **Dependency notices:** `multer@1.4.5-lts.2` (Express dev helper) and transitive `glob@10.5.0` emit npm deprecation warnings; neither ships to the static Hostinger frontend.
