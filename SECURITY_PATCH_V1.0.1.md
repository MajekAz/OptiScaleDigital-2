# Security Patch V1.0.1: Validation Report and Rollback

**Branch:** `security/website-hardening-v1.0.1` | **Base:** production `0ec081c2` | **Date:** 23 December 2026
**Status:** ready for owner review. Not merged, not deployed.

## 1. Production status before this patch

- Pull request #1 was merged on 23 December 2026 at 22:35 GMT (merge commit `0ec081c2`).
- The contents of `main` are identical to the validated commit `8532751`.
- Seven live files, including the homepage and JavaScript, match a clean build of `main` byte for byte.
- The old admin key is no longer in the live JavaScript. It remains in Git history and must never be reused.

## 2. The esbuild finding

| | |
| --- | --- |
| Advisory | GHSA-gv7w-rqvm-qjhr, High (8.1) |
| Package | esbuild 0.25.12, transitive: installed by Vite 6.4.6 |
| Status | **Withdrawn by GitHub on 17 June 2026** |

GitHub withdrew it because the wrong package had been identified. The fault is in esbuild's separate module for Deno, which this project does not use. The advisory says the Node.js version already checks its downloads. This is why `npm audit` reports 0 vulnerabilities while Hostinger reports 1.

esbuild runs only while the site is being built. It is not part of the live website. **The finding was not an exploitable risk to this site.** This patch clears the alert and moves to a newer build tool.

Source: https://github.com/advisories/GHSA-gv7w-rqvm-qjhr

## 3. The fix

| Package | Before | After |
| --- | --- | --- |
| vite | 6.4.6 | 7.3.8 |
| esbuild | 0.25.12 (and 0.28.2 through tsx) | 0.28.2 only |
| @vitejs/plugin-react | 5.1.4 | 5.2.0 |

- Vite 6 only accepts esbuild 0.25. Forcing 0.28 into it would be an unsupported combination.
- Vite 7.3.8 officially accepts esbuild 0.28. Vite 8 was not chosen because it replaces the build engine, which is a larger change than needed.
- Vite 7 would stop supporting some older browsers by default, so `vite.config.ts` now sets the same browser list Vite 6 used.
- No other package changed.

Files changed: `package.json`, `package-lock.json`, `vite.config.ts`, and this report.

## 4. Validation results

| Check | Result |
| --- | --- |
| Clean install (`npm ci`), TypeScript check, production build | Passed |
| `npm audit` and `npm audit --omit=dev` | 0 vulnerabilities |
| esbuild versions installed | 0.28.2 only, above Hostinger's recommended 0.28.1 |
| Builds on Node.js 20.19.0, 22.12.0, 22.24.0 and 24.24.0 | Passed, identical output |
| 29 pages, desktop and mobile, against the live version | 58 of 58 identical |
| Homepage file | Identical except for the JavaScript filename |
| E-book Shop links (header, mobile menu, footer) and book section | Passed |
| Cookie choices; no analytics before consent or after rejection | Passed |
| Google Analytics and Meta Pixel after consent; environment variables honoured | Passed |
| Contact, booking, design brief and newsletter forms | Same data as live; all submissions intercepted |
| Server start, upload protection, CORS and rate limits | Passed |

### Not verified

- **Hostinger's build of this branch**, until a pull request is opened.
- **Hostinger's scanner result**, until it rescans.
- Safari, Firefox, physical phones and real CRM delivery.
- Tests used placeholder images and a locally compiled copy of the site's Tailwind styling.

### Requirement

Vite 7 needs **Node.js 20.19 or later, or 22.12 or later**. Confirm the version shown in Hostinger before merging.

## 5. The earlier preview 404

The cause is **not proven**, but the evidence points to Hostinger's preview setup rather than the website code:

- Commit `8532751` returned Hostinger's own 404 page on the preview address.
- Identical code then deployed correctly to production.
- Every tested address returned the same Hostinger page, so no website files were being served there.

The preview was closed when the pull request was merged. The build log in Hostinger (Deployments) is the only place likely to show the exact cause.

## 6. Rollback

Everything live is now in Git, so Hostinger's rollback to `0ec081c2` is safe and keeps the e-book links, book section and consent controls. **Do not roll back to `c6f96c7e` or `14ba0d46`:** they lack those features and contain the old admin key.

1. **Fastest:** in Hostinger, open Deployments and roll back to `0ec081c2`.
2. **Through GitHub:** open the merged V1.0.1 pull request, choose **Revert**, then merge the new pull request.
3. **Files:** upload `live-site-rollback-copy-V1.0.zip` with File Manager.

Afterwards, check the homepage, a service page, the contact page, the E-book Shop links and the cookie banner. No database is involved.

## 7. Before merging

- [ ] Hostinger uses Node.js 20.19+, or 22.12+.
- [ ] The pull request preview loads, or the reason it does not is understood.
- [ ] Nobody has edited the live site directly since 22:35 GMT on 23 December 2026.
- [ ] Approved by Azeez Majekodunmi.
