# OptiScale Digital - Hostinger Live Deployment

Follow these steps to connect your forms and go live.

## 1. Create the Database (Hostinger hPanel)
1. Log in to your Hostinger hPanel.
2. Go to **Databases** > **MySQL Management**.
3. Create a new database. Note down the **DB Name**, **Username**, and **Password**.

## 2. Configure Database & Admin Credentials (Outside `public_html`)
1. Copy `api/config.example.php` to **`optiscale_config.php` outside `public_html/`** (preferred: `/home/<hostinger_user>/optiscale_config.php`) or `public_html/api/config.php`.
2. Fill in your Hostinger MySQL credentials (`db_host`, `db_user`, `db_pass`, `db_name`).
3. Generate a hashed administrator password via SSH/terminal (never store plaintext passwords):
   ```bash
   php api/generate_password_hash.php
   ```
   Paste the hash into `admin_password_hash` and set file permissions to `0600`.

## 3. Upload Backend & Run Migration
1. Upload the hardened PHP backend package (`api/` and `uploads/.htaccess`) to Hostinger `public_html/`.
2. **Existing databases (preserves all data):** Run `api/migrations/v4_rate_limits.sql` inside Hostinger phpMyAdmin → SQL.
3. **Brand-new databases:** Temporarily set `setup_enabled => true` and a 32+ character `setup_token`, run `php api/setup.php` via SSH (or `POST` with header `X-Setup-Token`), then **immediately** set `setup_enabled => false` and **delete `api/setup.php`** from the server.

## 4. Frontend Upload (Safe Zero-Downtime Procedure)
1. Install cleanly using the supplied lockfile and build:
   ```bash
   npm ci
   npm run build
   ```
   *(Alternatively, extract the supplied Hostinger frontend production deployment ZIP directly.)*
2. **Back up the current `public_html/index.html` and `public_html/.htaccess`** before uploading anything.
3. **Retain old hashed files in `public_html/assets/` temporarily.** Upload new `assets/` files **alongside** previous ones so visitors with cached HTML continue to load matching styles and scripts, and emergency rollback remains instant.
4. Upload updated `.htaccess`, `favicon.svg`, `robots.txt`, `sitemap.xml`, `images/` (including `images/og/optiscale-og-1200x630.png`), and **lastly** replace `public_html/index.html`.
5. Purge Hostinger **LiteSpeed Cache** and **hCDN** immediately after replacing `index.html`.
6. After 7–14 days of verified live operation, old unused hashed files in `assets/` may be pruned safely.

For full details, see:
- `docs/BACKEND_MIGRATION_GUIDE.md`
- `docs/QA_REPORT.md`
- `docs/DEPLOYMENT_CHECKLIST.md`
- `docs/CHANGELOG.md`
- `docs/ROLLBACK_PROCEDURE.md`

---

## Database Schema Reference
- `contacts` (`id`, `name`, `email`, `service`, `message`, `created_at`)
- `bookings` (`id`, `name`, `email`, `service`, `booking_date`, `booking_time`, `created_at`)
- `blog_posts` (`id`, `title`, `excerpt`, `content`, `author`, `category`, `image`, `status`, `scheduled_at`, `created_at`)
- `subscribers` (`id`, `email`, `subscribed_at`)
- `rate_limits` (`id`, `key_hash`, `scope`, `attempted_at`) — added in V4.0 for login & form rate limiting.

---

## Admin Dashboard
- **URL**: `https://optiscaledigital.co.uk/admin`
- **Authentication**: Server-side username + hashed password session (`HttpOnly`, `SameSite=Strict`, `Secure` cookie + `X-CSRF-Token` header on mutations + fail-closed concurrency-safe rate limiting). No credentials are stored in frontend code.
- **Note on CRM vs MySQL Leads**: Live frontend forms (Contact, Booking, Newsletter, Design Brief) currently submit exclusively to Google Apps Script CRM endpoints (`mode: 'no-cors'`) and are **not** automatically synced into the MySQL tables shown in `/admin`. See `docs/BACKEND_MIGRATION_GUIDE.md` Section 7 for full details.
