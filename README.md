# Abdullah Gas Stove

Bengali storefront for gas stoves — cash on delivery across Bangladesh.

**Live site:** https://nightwatchman17.github.io/gas-stove-store/

## Pages

- `/` — home
- `/products.html` — catalogue, specs and prices
- `/about.html` — about us, contact and FAQ
- `/order.html` — order form

## Contact

Phone / WhatsApp: 01XXXXXXXXX · Dhaka, Bangladesh

## For the owner

- Replace the placeholder phone and address in the HTML pages, and swap the SVGs in `images/` for real product photos.
- The Google Sheet receiver (`google-apps-script.gs`) is private and not in this repo. Its Web App URL goes in `script.js` → `SHEET_URL` (visible to visitors, so no secrets there).
- Prices live in two places: the HTML pages and `PRODUCTS` in `script.js`. Delivery charges are `data-charge` values in `order.html`.
- GitHub Pages serves `main` from the repo root.
