# OptiScale Digital V4.0.1 — PHP Backend Migration & Security Setup Guide

This guide migrates an existing Hostinger PHP/MySQL installation cleanly to the V4.0.1 hardened backend **without losing any existing contacts, bookings, subscribers, or blog posts**.

---

## 1. Back Up Existing Backend & Database First
1. In Hostinger **hPanel** → **Databases** → **phpMyAdmin**, select your OptiScale database → **Export** → **Quick / SQL** → download a backup file.
2. In **File Manager**, download a backup copy of your current `public_html/api/` directory (especially `db_connect.php` so you have your exact current MySQL credentials).

## 2. Create Server Configuration File (Zero Secrets in Download Packages)
1. Copy `api/config.example.php` to **one** of these paths:
   - **Recommended:** `/home/<hostinger_user>/optiscale_config.php` *(outside `public_html/`, completely unreachable via HTTP)*
   - **Alternative:** `/home/<hostinger_user>/public_html/api/config.php` *(blocked from HTTP access by `api/.htaccess`)*
2. Fill in your existing MySQL credentials:
   - `db_host`, `db_user`, `db_pass`, `db_name`
3. Generate a strong password hash for your administrator account (12+ characters minimum):
   ```bash
   php api/generate_password_hash.php
   ```
   *(If SSH is unavailable, run `php -r "echo password_hash('YOUR_STRONG_PASSWORD', PASSWORD_BCRYPT), PHP_EOL;"` locally on a trusted machine — never paste real passwords into online hash generators.)*
4. Paste the generated hash into `'admin_password_hash'`.
5. Keep `'setup_enabled' => false`.
6. Set `'allowed_origins'` to match your live domain(s) (and staging origin during Hostinger staging tests):
   ```php
   'allowed_origins' => [
       'https://optiscaledigital.co.uk',
       'https://www.optiscaledigital.co.uk',
   ],
   ```
7. **Upload Directory (`'upload_dir'`):**
   - **Recommended:** Leave `'upload_dir' => null`. `api/upload.php` resolves its safe default relative to its own file location (`dirname(__DIR__) . '/uploads'`, i.e. `<public_html>/uploads/`), so moving `optiscale_config.php` outside `public_html/` will **not** break image uploads.
   - **Explicit override:** If you want a custom directory, specify an **absolute server path** with no `..` segments, for example:
     ```php
     'upload_dir' => '/home/<hostinger_user>/public_html/uploads',
     ```
     Relative paths and `..` segments are rejected with HTTP `500`.
8. **Login Rate Limiting Controls:**
   - V4.0.1 enforces three concurrent MySQL-backed guards under an advisory lock (`GET_LOCK`/`RELEASE_LOCK`):
     - `admin_login` (`ip + username`): default `5` failed attempts / `900s` (15 min)
     - `admin_login_ip` (`ip`): default `15` failed attempts / `900s` (15 min)
     - `admin_login_account` (`username` across all IPs): default `10` failed attempts / `3600s` (1 hr)
   - Rate-limit database failures **fail closed** (HTTP `503`), never silently permitting login attempts.
   - Periodic cleanup purges only rows older than `'rate_limit_retention_seconds'` (default `86400s` / 24 hours, always `>=` the longest configured window).
   - *Operational note:* If the administrator account is locked out by repeated failed attempts across IPs, wait out the 1-hour window or clear matching rows in phpMyAdmin: `DELETE FROM rate_limits WHERE scope IN ('admin_login', 'admin_login_ip', 'admin_login_account');`.
9. Set file permissions on `optiscale_config.php` (or `api/config.php`) to **`0600`**.

## 3. Run Non-Destructive Database Migration
1. Open Hostinger **phpMyAdmin** → select your database → **SQL** tab.
2. Paste and execute **`api/migrations/v4_rate_limits.sql`**:
   ```sql
   CREATE TABLE IF NOT EXISTS rate_limits (
       id BIGINT AUTO_INCREMENT PRIMARY KEY,
       key_hash CHAR(64) NOT NULL,
       scope VARCHAR(40) NOT NULL,
       attempted_at DATETIME NOT NULL,
       INDEX idx_rate_key_time (key_hash, attempted_at),
       INDEX idx_rate_time (attempted_at)
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
   ```
3. Existing tables (`contacts`, `bookings`, `blog_posts`, `subscribers`) and all business records remain completely intact.

## 4. Upload Hardened PHP Backend Package
Extract **`optiscale-digital-php-backend-v4.0.1-2026-12-25.zip`** into `public_html/`:
- `api/` — replaces legacy scripts with hardened versions (`auth.php`, `bootstrap.php`, `sanitizer.php`, `db_connect.php`, `admin_data.php`, `blog.php`, `upload.php`, `contact.php`, `booking.php`, `subscribe.php`, `config.example.php`, `generate_password_hash.php`, `.htaccess`).
- `uploads/.htaccess` — blocks PHP, SVG, HTML, JS, and CGI execution inside `public_html/uploads/` and disables directory listing.
- **Delete `public_html/api/setup.php` immediately** (since your database already exists, or immediately after initial setup on a fresh DB).

Verify folder permissions:
- `public_html/api/`: `0755` (PHP files `0644`, `config.php` if used `0600`)
- `public_html/uploads/`: `0750` (uploaded images are written with `0640`)

## 5. Verify PHP Compatibility & Extensions
Requires **PHP 8.0+** (recommended **PHP 8.2/8.3**) in Hostinger hPanel → **Advanced** → **PHP Configuration**, with standard extensions enabled:
- `mysqli`
- `fileinfo` (used by `api/upload.php` MIME inspection)
- `dom` / `libxml` (used by `api/sanitizer.php` HTML allowlist sanitizer)
- `mbstring`
- `json`

## 6. Post-Migration Security Verification Checks
Run these quick checks after uploading both frontend and backend packages:

1. **Legacy query key rejected:**
   - `GET https://optiscaledigital.co.uk/api/admin_data.php?key=secret123` → **`400` JSON** (`Query-parameter authentication is disabled`)
   - `GET https://optiscaledigital.co.uk/api/blog.php?key=secret123` → **`400` JSON**
2. **Unauthenticated private endpoints blocked:**
   - `GET https://optiscaledigital.co.uk/api/admin_data.php` → **`401` JSON** (`Authentication required`)
   - `POST https://optiscaledigital.co.uk/api/upload.php` → **`401` JSON**
   - `POST https://optiscaledigital.co.uk/api/blog.php` → **`401` JSON**
3. **Config & helper files protected:**
   - `GET https://optiscaledigital.co.uk/api/config.php` → **`403` Forbidden**
   - `GET https://optiscaledigital.co.uk/api/bootstrap.php` → **`403` Forbidden**
   - `GET https://optiscaledigital.co.uk/api/setup.php` → **`403` or `404`** (deleted!)
4. **Public blog hides drafts:**
   - `GET https://optiscaledigital.co.uk/api/blog.php` → returns only `published` posts (and `scheduled` posts whose `scheduled_at <= NOW()`).
5. **Admin login, session, CSRF, rate limit, logout:**
   - Sign in at `https://optiscaledigital.co.uk/admin` with your configured username + password.
   - Confirm browser DevTools shows `optiscale_admin_sid` cookie with `HttpOnly`, `Secure`, and `SameSite=Strict`.
   - Confirm submitting **5 wrong passwords** triggers `429 Too Many Requests`.
   - Upload a test `.jpg` or `.png` (<5 MB) — succeeds and saves to `/uploads/<random>.jpg`.
   - Attempt to upload a renamed `.php` or `.svg` — rejected with `415`.
   - Click **Logout** — confirm `GET /api/admin_data.php` returns `401` immediately afterwards.
6. **Upload script execution blocked:**
   - Confirm `public_html/uploads/.htaccess` exists and `/uploads/` directory listing is forbidden (`403`).

## 7. Google Apps Script CRM vs MySQL Admin Leads Dashboard
There is **no automatic synchronisation** between the live website forms and the MySQL tables read by `/admin` (`api/admin_data.php`):
- **Live frontend forms** currently submit directly to Google Apps Script Web App URLs using `mode: 'no-cors'`:
  - `pages/Contact.tsx` → dedicated Contact Google Apps Script URL (`AKfycbwH5UNssa1lJV0_xeGx2D4Wh9j3_dkzhdT7qddjyrKrYE5Uv2lHvAjxzDWo81eGHdCCpA/exec`)
  - `pages/Booking.tsx`, `components/NewsletterForm.tsx`, `pages/DesignBrief.tsx` → shared `CRM_ENDPOINT` in `constants.tsx` (`AKfycbx4TWt0eQ6myK6sC7cjU0e067qUSNFNT-a2HBQqgZ6oXT2zL2yCQgg4mGGGlP-xV-Hw/exec`)
- **MySQL backend endpoints** (`api/contact.php`, `api/booking.php`, `api/subscribe.php`) are hardened and preserved, but are **not invoked by the current React frontend**.
- **Limitation:** Leads submitted on the live site go to Google Apps Script (Google Sheets / email workflows) and **do not appear in the MySQL-backed `/admin` Enquiries dashboard**. Because `mode: 'no-cors'` returns an opaque response, the frontend cannot detect remote HTTP errors returned by Google Apps Script.
- If unified reporting inside `/admin` is desired in a future phase, you must explicitly approve either dual-writing from the frontend (to both CRM and `/api/*.php`) or server-side forwarding from `/api/*.php` to Google Apps Script.

## 8. Backend Rollback Procedure
If any PHP issue occurs (e.g., HTTP 500 due to missing extension or server directive):
1. Check Hostinger **error_log** inside `public_html/` or hPanel → **Logs**.
2. If needed, restore your backed-up `public_html/api/` directory. *(Keep the new `rate_limits` table — it is harmless and does not affect legacy scripts.)*
3. Confirm database records remain intact via phpMyAdmin.
