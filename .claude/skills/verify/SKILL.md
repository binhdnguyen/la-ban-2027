---
name: verify
description: Verify the production-built Next.js site through its browser UI.
---

1. Run `npm run build` from `career-playbook-web/`.
2. Start the production server on an unused port, for example `PORT=3100 npm run start`.
3. Open `http://127.0.0.1:3100/?verify=<cache-buster>` with Playwright.
4. Drive the changed chapter through visible controls and capture an accessibility snapshot plus one representative screenshot.
5. For responsive changes, resize to `390x844` and compare `document.documentElement.scrollWidth` with `window.innerWidth`; intentional `.table-wrap` overflow is acceptable when page-level overflow is zero.
6. Check browser console warnings/errors, then stop the local server with `fuser -k <port>/tcp`.
