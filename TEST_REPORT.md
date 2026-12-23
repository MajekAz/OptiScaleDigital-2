# Test Report

**Date:** 23 December 2026 | **Environment:** isolated Linux workspace, Node 22.24.0, npm 10.9.9, Chromium, PHP 8.3, temporary MariaDB

No real enquiry, email or transaction was sent. Browser tests intercepted all external requests. PHP tests used a temporary database with email disabled.

## Commands, before and after

| Command | Before (`c6f96c7e`) | After |
| --- | --- | --- |
| `npm ci` | Passed | Passed |
| `npm run lint` | Passed | Passed |
| `npm run build` | Passed | Passed |
| `npm audit` | **Failed**: 27 packages | Passed: 0 |
| `npm audit --omit=dev` | **Failed**: 18 packages | Passed: 0 |
| `npm start` | **Failed**: crashed, module not found | Passed |
| `npm run dev` | Passed | Passed |

"After" results come from a fresh clone of the branch. Both builds warn that the JavaScript file is over 500 kB (before 1,048 kB, after 1,077 kB).

## Website comparison: passed 58 of 58

29 routes at 1366 px and 390 px, comparing the current live version with the new build. Screenshots, titles, text, metadata, links, main-content images and console errors all matched, with zero differing pixels.

The first run found a real regression: sanitising removed an image privacy attribute in blog post 7. It was fixed and all pages were retested.

## Behaviour

| Test | Result |
| --- | --- |
| Contact, booking, design brief and newsletter forms send the same data as before | Passed |
| Empty contact form is blocked | Passed |
| No Google Analytics or Meta request before consent, or after rejection | Passed |
| Both load after "Accept All", with the correct Google ID | Passed |
| Cookie choice remembered after reload | Passed |
| Analytics environment variables still override the defaults | Passed |
| E-book Shop links (header, footer, mobile) and homepage book section | Passed |
| Mobile menu opens and navigates | Passed |
| Blog list and posts | Passed |
| Old admin key no longer opens the dashboard | Passed (intended change) |
| Contact details no longer written to the browser console | Passed (intended change) |

## Express server

Passed: home and direct page links; uploads refused without a key (403), with a wrong key (403), when not a PNG (400), when too large (413) and when no key is configured (503); valid upload accepted; other websites refused by CORS; malformed JSON gives a generic error; rate limit returns 429; source files and Vite development tools not served.

## PHP endpoints

Passed: contact, booking and subscribe save correctly; SQL injection text stored harmlessly; invalid email, date and data types rejected; admin data refused without a key and with the old key; draft posts hidden from the public; blog create and delete with the key; script upload rejected and image accepted; setup blocked from the web; rate limit works; database failure gives a generic message.

## Skipped or not possible

| Item | Reason |
| --- | --- |
| Live form delivery to the CRM | Would create real enquiries |
| Real analytics and Meta receipt | Requests intercepted; script loading was checked, not data arriving |
| Real Tailwind CDN, Google Fonts and photos | Blocked or replaced in the test environment. Both versions used the same locally compiled Tailwind and placeholder images. |
| Embedded onboarding form | External content not loaded; the page around it matched |
| Shop pages | Separate project; links checked but not opened |
| Blog editing (PUT) and the signed-in dashboard's screens | Not exercised |
| Safari, Firefox and physical phones | Chromium only |
| Hostinger build and preview | Needs the pull request to be opened |
| AI functionality | No AI code is connected in this repository |
| Load testing | Not performed |
