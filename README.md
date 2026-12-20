# Abdullah Gas Stove

A multi-page Bengali storefront hosted with GitHub Pages.

**Live site:** https://nightwatchman17.github.io/gas-stove-store/

## Pages

| File | Purpose |
|---|---|
| `index.html` | Home — hero, featured products, benefits, ordering steps |
| `products.html` | Product catalogue, spec list, comparison table |
| `about.html` | About us, contact details, FAQ |
| `order.html` | Full-page order form (replaces the old popup) |
| `style.css` | Shared theme (navy/teal + gold), all layouts |
| `script.js` | Mobile nav, product catalog, order form logic |
| `images/` | Local SVG illustrations — swap for real photos when available |

Each page has its own title, description, canonical URL, Open Graph tags and structured data. `order.html` is set to `noindex, follow` intentionally.

## GitHub Pages

Repo Settings → **Pages → Build and deployment → Source: Deploy from a branch → `main` / `/(root)` → Save.**

## Before going live

- Replace `01XXXXXXXXX` / `+8801XXXXXXXXX` and the placeholder shop address across all pages.
- Replace the SVG illustrations in `images/` with real product photos (WebP/JPG, under 150 KB) and update the `<img>` tags, `og:image` tags and JSON-LD image URLs.
- Update product names, prices and descriptions in **two** places: the HTML pages (for display/SEO) and the `PRODUCTS` object in `script.js` (for the order calculation). Delivery charges live in `order.html` (`data-charge`).
- Keep file and folder names lowercase.

## Google Sheet order receiver

The Apps Script receiver (`google-apps-script.gs`) is intentionally **private** and is not part of this repository.

1. Create a Google Sheet → **Extensions → Apps Script** → add a `doPost(e)` handler that appends order fields to an `Orders` sheet and returns JSON.
2. Deploy → **New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone**. Copy the Web App URL.
3. Paste that URL into `SHEET_URL` in `script.js`.
4. After any Apps Script change, create a new deployment version.

> The `/exec` URL is visible to every visitor in browser code. Treat it as a write-only order endpoint and expect some spam; never put credentials there. The form uses `mode: 'no-cors'`, so it will show success even if the POST fails — verify new orders in the Sheet.
