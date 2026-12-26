# OptiScale Digital Ltd — Emergency Rollback Procedure

Because the deployment checklist **retains old hashed files inside `public_html/assets/`**, rolling back to the previous release takes under 2 minutes with zero downtime.

---

## Trigger Conditions
Initiate rollback immediately if any of the following occur after deployment:
- CSS or JavaScript assets fail to load (`404`, `500`, or `text/html` MIME type).
- Blank screen or unrecoverable runtime JavaScript error.
- Navigation menu fails to open/close on desktop or iOS Safari.
- Contact or Consultation booking forms fail to submit.
- Server returns `500 Internal Server Error` (typically caused by an incompatible `.htaccess` directive).

---

## Step 1: Restore `index.html` (Instant Frontend Rollback)
1. Open Hostinger **hPanel** → **Files** → **File Manager** → `public_html/`.
2. Upload your pre-deployment backup `index.html.bak-YYYY-MM-DD`, replacing `public_html/index.html`.
   - Because previous hashed files remain inside `public_html/assets/`, the restored `index.html` immediately points back to the last known working CSS and JS bundles.
3. **Do NOT delete** the newly uploaded files in `assets/` until investigation is complete (harmless to leave alongside old bundles).

## Step 2: Restore `.htaccess` (If HTTP 500 or Rewrite Issue)
1. If pages return `500 Internal Server Error` or deep links break, replace `public_html/.htaccess` with your pre-deployment backup `.htaccess.bak-YYYY-MM-DD`.
2. *(Diagnostic tip: if Hostinger rejects `Options -Indexes` or `Header set`, commenting out that specific line isolates the directive immediately.)*

## Step 3: Purge Caches
1. Hostinger hPanel → **Performance** → **CDN / hCDN** → **Purge All Cache** (if enabled).
2. Hostinger hPanel → **LiteSpeed Cache** → **Purge All** (if enabled).

## Step 4: Verify Recovery
1. Open `https://optiscaledigital.co.uk/` in an **Incognito / Private** window.
2. Confirm `index.html` references the previous asset hashes and returns `200`.
3. Confirm homepage, `/services`, `/contact`, and `/booking` render and function normally.
4. Capture browser console errors, failed network request headers, and device screenshots before retrying deployment.

---

## Full Archive Restore (Last Resort)
If old hashed assets were accidentally deleted before rollback:
1. Restore the full pre-deployment `public_html/` backup from Hostinger **Files** → **Backups** (File Backups → select date immediately prior to deployment → **Restore Files**).
2. Purge hCDN / LiteSpeed Cache and re-verify.
