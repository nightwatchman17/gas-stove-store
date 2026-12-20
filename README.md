# Abdullah Gas Stove

A static product landing page with an order form. Hosted with GitHub Pages.

## Live site

URL: https://nightwatchman17.github.io/gas-stove-store/

To enable Pages in your repo: **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `/(root)` → Save.**

## Before going live

- Replace `01XXXXXXXXX` / `+8801XXXXXXXXX` and the placeholder shop address in `index.html` with your real contact details.
- Replace `images/stove.svg` with real product photos (WebP/JPG, under 150 KB) and update each `<img>` and the `og:image` tag.
- Edit product names, prices and delivery charges in `index.html` (`data-price`, `<option data-charge>`).
- File and folder names are kept lowercase for GitHub Pages compatibility.

## Order form (Google Sheet)

The Apps Script receiver (`google-apps-script.gs`) is intentionally kept **private** and is not part of this repository.

1. Create a Google Sheet, open **Extensions → Apps Script**, and add a `doPost(e)` handler that appends the submitted order fields to an `Orders` sheet and returns a JSON response.
2. Deploy → **New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone**. Copy the Web App URL.
3. Paste that URL into `SHEET_URL` in `script.js`.
4. After any change to the Apps Script, create a new deployment version.

> Note: whatever URL you put in `script.js` is visible to every visitor in the browser. Treat it as a write-only order endpoint and expect some spam submissions; never place credentials there.
