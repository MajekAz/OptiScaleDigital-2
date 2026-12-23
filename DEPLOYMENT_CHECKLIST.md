# Deployment Checklist

**Do not merge without explicit approval from Azeez Majekodunmi.** Merging to `main` may deploy automatically.

## Before merging

- [ ] Download a copy of the live site files from Hostinger, especially `index.html`. The server copy has been edited by hand.
- [ ] Confirm nobody has edited the live site since 23 December 2026. If they have, those edits need adding to this branch first.
- [ ] Confirm the Hostinger build command is `npm run build`, the output folder is `dist` and Node.js is version 22 or later.
- [ ] Confirm `VITE_GA_MEASUREMENT_ID` and `VITE_META_PIXEL_ID` in Hostinger are correct. Do not replace them with blanks from `.env.example`.
- [ ] Confirm the old admin key is not used anywhere else.
- [ ] Review the reports and the pull request preview. **Do not submit forms on the preview:** they reach the real CRM.
- [ ] Do not use Hostinger's automatic vulnerability repair.
- [ ] Choose a quiet time and have `ROLLBACK_GUIDE.md` open.

`ADMIN_API_KEY` and the database settings are needed only if the Express or PHP backend is deployed. The current static site does not need them.

## Approval

- [ ] Approved by Azeez Majekodunmi. Date: ____________

## Straight after deployment

- [ ] Homepage loads with normal styling, and the "Pick your next practical guide" section appears.
- [ ] "E-book Shop" is in the header, mobile menu and footer, and opens the shop.
- [ ] Opening `/services/web-design` directly works.
- [ ] In a private window: reject cookies, then accept, and check that Google Analytics real-time shows the visit.
- [ ] Send one contact enquiry yourself and confirm that it arrives in the CRM.
- [ ] Check the site on a phone.
- [ ] Rerun Hostinger's vulnerability scan and note the result.

If any check fails, use `ROLLBACK_GUIDE.md`.
