# OptiScale Digital Ltd — Change Log

## Release: `V4.0.1` (`2026-12-25` — Final Targeted Corrections for Hostinger Staging)

### Backend & Security Corrections
- **Upload directory resolution (`api/config.example.php`, `api/upload.php`):**
  - Replaced `'upload_dir' => dirname(__DIR__) . '/uploads'` with `'upload_dir' => null` so copying `optiscale_config.php` outside `public_html/` no longer miscalculates the upload path.
  - Updated `api/upload.php` to resolve its safe default relative to `api/upload.php` (`<docroot>/uploads`) when `upload_dir` is `null`/empty, and to reject non-absolute or traversal (`..`) custom paths with HTTP `500`.
- **Fail-closed, concurrency-safe login rate limiting (`api/bootstrap.php`, `api/auth.php`, `api/contact.php`, `api/booking.php`, `api/subscribe.php`):**
  - Stopped silently permitting admin login attempts when rate-limit DB operations fail (returns HTTP `503` instead of fail-open `0`).
  - Added MySQL advisory locking (`GET_LOCK`/`RELEASE_LOCK`) and pre-verification attempt slot reservation (released on successful login, retained on failure) so parallel requests cannot bypass limits.
  - Added account-wide rate limiting (`admin_login_account`, default `10` attempts / `3600s`) alongside IP+username (`5` / `900s`) and IP-wide (`15` / `900s`) guards.
  - Fixed `rate_limits` periodic cleanup to purge only rows older than the global max retention period (`>= 86400s` / longest configured window), preventing short-window endpoints from deleting active records belonging to longer windows.

### Frontend Corrections
- **Verified server-side logout (`pages/AdminDashboard.tsx`):**
  - Updated `handleLogout` to wait for and verify a valid server confirmation (`{ success: true, authenticated: false }`, or `401` if already expired) before clearing local session state. Displays a clear retry notice if the logout request fails.
- **Root-relative blog API & genuine not-found handling (`pages/Blog.tsx`, `pages/BlogPostPage.tsx`):**
  - Switched `./api/blog.php` to root-relative `/api/blog.php` (and `/api/blog.php?id=<id>` for individual articles).
  - Removed fallback to `BLOG_POSTS[0]` on missing/nonexistent posts; API `404` or unknown IDs now render a genuine **Post Not Found** page with matching SEO metadata.
- **Removed personal data console logging (`pages/Contact.tsx`):**
  - Deleted `console.log("CONTACT FORM PAYLOAD:", payload)` so personal contact form submissions are never logged to the browser console.

### Documentation & Architecture Verification
- Verified and documented that Google Apps Script CRM form submissions (`Contact.tsx`, `Booking.tsx`, `NewsletterForm.tsx`, `DesignBrief.tsx`) are **not** currently synchronised with the MySQL tables read by `/admin` (`api/admin_data.php`). Working CRM integrations were left unchanged.
- Updated `docs/BACKEND_MIGRATION_GUIDE.md`, `docs/QA_REPORT.md`, `docs/DEPLOYMENT_CHECKLIST.md`, `README.md`, and regenerated all 3 V4.0.1 ZIP packages with fresh SHA-256 checksums.

---

## Release: `V4.0` (`2026-12-25` — Final Security & Production Readiness)

### Security (Priority 1 & Priority 2)
- **Removed hardcoded admin key & query-parameter authentication:**
  - Deleted `'secret123'`, `?key=` parameters, unauthenticated `/api-v1/upload` fallback, and demo lead fallbacks from `pages/AdminDashboard.tsx`.
  - Implemented server-side username + hashed-password authentication (`api/auth.php`) using `password_verify()` (Argon2id/bcrypt), `HttpOnly; Secure; SameSite=Strict` session cookies, `session_regenerate_id(true)`, idle (30 min) and absolute (8 hr) timeouts, User-Agent hash check, and logout endpoint.
  - Added in-memory `X-CSRF-Token` verification and origin checks on all state-changing admin mutations (`POST`, `PUT`, `DELETE`).
  - Added MySQL-backed login & public-form rate limiting (`rate_limits` table + `api/migrations/v4_rate_limits.sql`).
  - Wired real server-side lead deletion (`DELETE /api/admin_data.php?type=...&id=...`).
  - Removed `window.alert`/`window.confirm`/`window.open` from `AdminDashboard.tsx` in favour of inline notices, confirm dialog, and SPA links.
- **Hardened all PHP backend endpoints (`api/`):**
  - Added `api/config.example.php` (zero real secrets), `api/bootstrap.php`, `api/sanitizer.php` (`DOMDocument` HTML allowlist sanitizer), `api/generate_password_hash.php` (CLI-only), `api/.htaccess`, and `api/uploads.htaccess.example`.
  - Replaced wildcard CORS (`*`) with strict origin allowlist (`https://optiscaledigital.co.uk`, `https://www.optiscaledigital.co.uk`).
  - Converted `contact.php`, `booking.php`, `subscribe.php`, and `blog.php` `DELETE` to prepared statements; added validation and CR/LF mail header-injection stripping.
  - Secured `upload.php` with admin session + CSRF auth, JPG/PNG/WebP allowlist (no SVG/PHP/HTML/JS), `finfo` MIME + `getimagesize()` checks, 5 MB limit, random filenames, `0750`/`0640` permissions, and automatic `uploads/.htaccess` blocking script execution.
  - Locked `setup.php` behind `setup_enabled => false`, CLI / `POST X-Setup-Token`, and `api/.htaccess`.
  - Suppressed raw PHP/DB errors from HTTP responses (logged internally via `error_log`).
  - Added client-side `dompurify` sanitization in `pages/BlogPostPage.tsx` as defense-in-depth alongside server-side sanitization.
- **Updated `.htaccess`:** Added `RewriteRule ^uploads/ - [L]` so missing uploads return HTTP 404 instead of `index.html`.

### Production Metadata (Priority 3)
- Replaced all AI Studio preview-domain URLs in `index.html` and `components/SEO.tsx` with `https://optiscaledigital.co.uk/`.
- Added static `<link rel="canonical" href="https://optiscaledigital.co.uk/" />` in `index.html`.
- Added `1200×630` PNG Open Graph banner (`public/images/og/optiscale-og-1200x630.png`) and updated Schema.org, Open Graph (`og:image:type="image/png"`), and Twitter sharing metadata.

### Documentation & Packaging (Priority 5)
- Added `docs/BACKEND_MIGRATION_GUIDE.md` and updated `README.md`, `docs/QA_REPORT.md`, `docs/DEPLOYMENT_CHECKLIST.md`, and `docs/CHANGELOG.md`.
- Removed legacy default key reference (`secret123`) from `README.md`.
- Packaged 3 clean ZIPs: Source Code, Hostinger Frontend (`dist/` + `.htaccess`), and separate Secure PHP Backend (`api/` + `uploads/.htaccess`).

---

## Release: `2026-12-25` (CSS, Mobile Responsiveness & QA Update)
- Eliminated external `cdn.tailwindcss.com` runtime dependency by compiling Tailwind CSS v4 locally via `@tailwindcss/vite`.
- Fixed mobile & tablet navigation drawer clipping caused by `backdrop-blur-md` containing block on `<header>` (`components/Header.tsx`).
- Synchronised `package-lock.json` with `package.json` for reproducible `npm ci` builds.
- Hardened root `.htaccess` MIME types, compression, cache control, and SPA rewrite exclusions.
- Verified 0 overflow, 0 CSS failures, and 0 nav overlap across 32 viewport×route checks (`320px`–`1920px`).
