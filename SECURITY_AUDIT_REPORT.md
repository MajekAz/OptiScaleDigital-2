# Security Audit Report

**Project:** OptiScale Digital Ltd website (`MajekAz/OptiScaleDigital-2`)
**Baseline:** `c6f96c7e` (production and `main`) | **Branch:** `security/website-hardening-v1` | **Date:** 23 December 2026

## 1. Executive summary

- `npm audit` went from **27 vulnerable packages (4 critical, 12 high, 9 moderate, 2 low) to 0** known vulnerabilities on the audit date. This is not a guarantee of complete security; new advisories appear regularly.
- **The admin key was public.** It was written in this public repository and shipped in the live site's JavaScript. It is removed from the current code but remains in Git history, so it must never be reused.
- **The live site contained edits that were not in Git.** `index.html` was changed directly on Hostinger on 21 December (E-book Shop links, homepage book section, stricter analytics consent). They are now in this branch. Deploying `main` without them would probably remove them.
- The live site is served as static files. The Express server and PHP endpoints in this repository did not respond there, so their flaws were not seen to be reachable on the live domain. They are fixed in case they are ever deployed.
- 58 of 58 page comparisons (29 routes, desktop and mobile) were pixel-identical to the current live version.
- `main` and production are unchanged.

## 2. Production baseline

| Check | Result |
| --- | --- |
| `c6f96c7e` against `main` | Identical, no undeployed commits |
| Live JavaScript, CSS, robots, sitemap, favicon and logo | Byte-identical (SHA-256) to a clean build of `c6f96c7e` |
| Live `index.html` | **Different**: 17,076 bytes against 9,736, last modified 21 December 2026 |

Commit `d0fbd29` on this branch builds to exactly the live `index.html` and JavaScript (hashes match).

## 3. Vulnerability audit

| | Critical | High | Moderate | Low | Total |
| --- | --- | --- | --- | --- | --- |
| Hostinger report (103, including 1 unknown) | 4 | 50 | 40 | 8 | 103 |
| `npm audit` before, vulnerable packages | 4 | 12 | 9 | 2 | 27 |
| `npm audit` before, unique advisories | 4 | 37 | 36 | 6 | 83 |
| `npm audit --omit=dev` before, vulnerable packages | 3 | 7 | 7 | 1 | 18 |
| **`npm audit` after** | 0 | 0 | 0 | 0 | **0** |
| **`npm audit --omit=dev` after** | 0 | 0 | 0 | 0 | **0** |

The critical count matches Hostinger's. The totals differ, most likely because Hostinger counts differently; its itemised list was not available, so the 103 could not be reconciled line by line.

### Critical and high findings resolved

| Package | Severity | Before | After |
| --- | --- | --- | --- |
| vite | Critical | 6.4.1 | 6.4.6 |
| cross-spawn | Critical | 7.0.6 | No longer installed |
| protobufjs | Critical | 7.5.4 | 7.6.6 |
| proxy-addr | Critical | 2.0.7 | 2.0.8 |
| react-router, react-router-dom | High | 7.13.1 | 7.18.8 |
| es-toolkit | High | 1.45.0 | 1.54.0 |
| ws | High | 8.19.0 | 8.23.4 |
| body-parser | High | 1.20.4 | 1.20.9 |
| path-to-regexp | High | 0.1.12 | 0.1.13 |
| brace-expansion | High | 2.0.2 | No longer installed |
| browserslist | High | 4.28.1 | 4.30.0 |
| nanoid | High | 3.3.11 | 3.3.20 |
| picomatch | High | 4.0.3 | 4.0.7 |
| postcss | High | 8.5.8 | 8.5.35 |
| source-map-js | High | 1.2.1 | 1.3.0 |

`cross-spawn` and `brace-expansion` were only needed by an older `gaxios`; the patched version does not use them. The full list is in `SECURITY_CHANGELOG.md`.

### Production versus development

- **In visitors' browsers:** `react-router` and `es-toolkit` (used by the admin charts). The exploitability of each individual advisory was not assessed.
- **Server code, not seen running on the live domain:** `express`, `proxy-addr`, `body-parser`, `path-to-regexp`, `qs`, `multer`.
- **Installed but not imported by any code:** `@google/genai`, which brings in `protobufjs`, `ws` and `google-auth-library`.
- **Build machine only:** `vite`, `postcss`, `nanoid`, `picomatch`, `source-map-js`, `browserslist`, `@babel/*`, `esbuild`.

`npm audit --omit=dev` lists server packages as production because `package.json` does, not because the live site runs them.

### Major version change

`multer` 1.4.5-lts.2 to 2.5.0. The 1.x line is discontinued. Only one upload route uses it, the calls used are unchanged, and that route passed its tests. React, Express 4, Vite 6, TypeScript and Recharts stay on their current major versions.

## 4. Secret exposure

| Item | Location | Status |
| --- | --- | --- |
| Admin security key (hardcoded) | `README.md`, `pages/AdminDashboard.tsx`, `api/admin_data.php`, `api/blog.php`, Git history, live JavaScript | **Compromised.** Removed from code. Do not reuse. |
| `.env` | Tracked since `c6f96c7e` | Contained only the GA4 and Meta Pixel IDs, which are public by design. No longer tracked. |
| Google Apps Script URL | `constants.tsx`, `pages/Contact.tsx`, live JavaScript | Not a password, but anyone can post to it. See Outstanding risks. |
| Database password | `api/db_connect.php` | Placeholders only |

A pattern scan of all 67 commits found no Gemini key, email credential, access token, private key or deployment credential. Pattern scans can miss unusual formats.

`vite.config.ts` contained settings that would have compiled a `GEMINI_API_KEY` into public JavaScript if any page had referred to it. None did, so nothing leaked. The settings are removed.

## 5. Application security improvements

| Area | Before | Now |
| --- | --- | --- |
| Admin login | Checked in the browser against a public key | Checked by the server; closed until `ADMIN_API_KEY` is set |
| Admin key transport | In the web address, so stored in logs | In a request header |
| `api/upload.php` | Anyone could upload any file type, including scripts | Admin only, real images only, 5 MB limit, random names |
| Logo upload | Anyone could replace the logo | Admin only, PNG only, 2 MB limit |
| `api/setup.php` | Could be run by any visitor | Command line only |
| Form endpoints (PHP) | Escaped SQL strings, little validation | Prepared statements, validation, email header protection |
| Rate limiting | None | Added to form, admin and API endpoints |
| CORS | Any website | OptiScale domains only |
| Error messages | Exposed database errors and server paths | Generic message; type and code logged |
| Express server | Always ran Vite's development server, exposing source files | Serves the built site; development server only with `npm run dev` |
| `npm start` | **Crashed** on a missing module | Works |
| Security headers (Express) | None | nosniff, Referrer-Policy, Permissions-Policy, X-Frame-Options, HSTS |
| Blog HTML | Inserted unfiltered | Sanitised with DOMPurify |
| Contact form | Wrote the visitor's details to the browser console | Removed |

`dompurify` is the one new dependency. It adds about 29 kB (13 kB compressed) to the JavaScript.

## 6. Compatibility and behaviour changes

- **Admin page:** the old key no longer opens it. The live site has no admin backend, so it now says the service is unavailable. Previously it opened a demonstration dashboard with sample data.
- **Logo tool (`/fix-my-logo`):** now asks for the admin key.
- **Node.js:** `npm start` needs Node 22.18 or later. The build and tests ran on 22.24.0. The version selected on Hostinger was not visible.
- **PHP:** now needs `api/security.php` and configuration as described in `README.md`.

## 7. Hostinger pull request previews

Hostinger documents that opening a pull request automatically builds a preview in a separate folder on a temporary `hostingersite.com` address, and that the live website is not changed. It is removed when the pull request is merged or closed.
Source: https://www.hostinger.com/support/how-to-use-pull-request-previews-for-node-js-websites-in-hostinger/

Hostinger's guide does not say whether previews can be turned off, are private, or share environment variables. **Forms on a preview send to the real CRM**, and accepted cookies record real analytics. Do not submit test enquiries there.

## 8. Outstanding risks

1. **Old admin key in Git history.** Harmless once never reused. Rewriting history needs separate approval.
2. **Forms report success even when they fail.** They post to Google Apps Script in a mode that hides the response, so a rejected enquiry still shows "thank you". The script's own validation and spam protection could not be reviewed.
3. **Booking dates are one day early during British Summer Time.** Selecting 15 June 2027 sends 14 June 2027. This is an existing fault and was left unchanged because it is a functional change. Recommended as the next fix.
4. **Tailwind loads from `cdn.tailwindcss.com`** on every visit. Tailwind says this is not for production, and an outage would remove the site's styling. Compiling it at build time needs its own visual testing.
5. **No security headers on the live static site beyond `upgrade-insecure-requests`.** The headers above apply only to the Express server. Adding them on Hostinger is a hosting change that needs approval. A full Content Security Policy should wait until Tailwind is compiled.
6. **Social sharing tags point to an AI Studio preview address**, not optiscaledigital.co.uk.
7. **`@google/genai` is unused.** Removing it would remove many indirect packages. Kept because the brief protects AI functionality.
8. **Direct edits on Hostinger** will be lost again on a future deployment. Make changes in GitHub.

## 9. Files modified

`.env` (untracked), `.env.example`, `.gitignore`, `README.md`, `index.html`, `package.json`, `package-lock.json`, `server.ts`, `vite.config.ts`, `pages/AdminDashboard.tsx`, `pages/BlogPostPage.tsx`, `pages/Contact.tsx`, `pages/FixLogo.tsx`, all files in `api/`, new `api/security.php`, and the five report files.

## 10. Recommendation

Suitable for owner review. Follow `DEPLOYMENT_CHECKLIST.md`, and take a backup of the live files first. Test results are in `TEST_REPORT.md`; rollback is in `ROLLBACK_GUIDE.md`.
