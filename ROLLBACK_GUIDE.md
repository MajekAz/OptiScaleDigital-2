# Rollback Guide

## Read this first

Hostinger's rollback to `c6f96c7e` or `14ba0d46` probably will **not** restore the site exactly as it is today. The live `index.html` was edited on the server on 21 December, and those edits are not in either commit. The E-book Shop links, homepage book section and stricter analytics consent would be lost.

Commit **`d0fbd29`** on `security/website-hardening-v1` rebuilds today's live homepage file and JavaScript exactly.

| | SHA-256 |
| --- | --- |
| Live `index.html` | `d542c297309364fa9ab473e88d7462e4e2cafa8a09f321e157a6fbbbbaebbc3f` |
| Live `assets/index-Di_sfVRL.js` | `f775a74c6f2fc6a5562e4f859b3326f2dd1913b3a70676130446597d304594c2` |

## Option A: restore the backup (closest match)

Restore the live files downloaded before deployment, using Hostinger's File Manager.

## Option B: restore through GitHub

Use this if Option A is not available. After the pull request is merged with a merge commit:

```bash
git switch main && git pull
git switch -c rollback/website-hardening-v1
git restore --source=d0fbd29 --staged --worktree .
git commit -m "Roll back to the pre-hardening live site"
git push -u origin rollback/website-hardening-v1
```

Open a pull request and merge it when approved. Hostinger then redeploys. Do not force-push `main`. Do not squash the original pull request, or `d0fbd29` will exist only on its branch; in any case, keep that branch until the release is settled.

This also restores the old public admin key and the vulnerable packages, so treat it as temporary.

## Option C: Hostinger's rollback button (fastest)

Use this if the site is down and speed matters most. In Deployments, choose `c6f96c7e`. Then restore the backed-up `index.html`.

## After any rollback

- [ ] Homepage, a service page and the contact page load.
- [ ] E-book Shop links and the homepage book section are present.
- [ ] The cookie banner works.
- [ ] Hostinger's environment variables are unchanged.

No database change is part of this release, so there is no data to roll back.
