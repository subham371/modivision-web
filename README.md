# modivision.in

The ModiVision website: Astro static site, brand system v2 ("House colours", Cabinet Grotesk + Satoshi).
Design rules: `../design-system/modivision/MASTER.md`. Product facts: `../PRODUCT.md`.

## Run it on this computer
```
npm install
npm run dev        # http://localhost:4321
npm run build      # outputs the finished site to dist/
```

## Where the content lives (all editable in the admin panel)
| What | File |
|---|---|
| Phones, email, addresses, homepage headline, years/customers | `src/data/site.json` |
| The 5 sector pages (petrol pumps, schools, hotels, industry & safety, corporate) | `src/content/sectors/*.md` |
| Product photos and the Products page | `src/content/products/*.md` + `public/images/products/` |
| "Seven product lines" list on the homepage | `src/data/lines.json` |
| "Supplied to" client wall | `src/data/clients.json` + `public/images/clients/` |
| Customer reviews | `src/data/testimonials.json` |

## Admin panel (Pages CMS)
1. Create a free GitHub account and put this `web/` folder in a new repository.
2. Go to https://app.pagescms.org, sign in with GitHub and open the repository. The forms come from `.pages.yml`.
3. Edits save as commits; the host rebuilds the site automatically.

## Going live
1. Create a free Netlify or Cloudflare Pages account and connect the GitHub repository.
2. Build command `npm run build`, output folder `dist`.
3. Point www.modivision.in at it (the host shows the DNS records to add at your domain registrar).

## Still to supply
- Photos and a short video of the Rourkela factory (a stock sewing clip and its still frame stand in on the homepage and About page; replace the files in `public/video/`, same names)
- School, hotel and corporate product photos (12 free Unsplash stock photos stand in for now, without a label on the page, and are kept off the Products page; see `docs/stock-photos.md`. To replace one: admin panel → Products → the item → new photo, and turn off "Stock photo")
- Logos for L&T and Shyam Metallics (they show as text until then)
- Named reviews with organisation and role

## Notes
- The quote list opens WhatsApp with the buyer's list filled in. Sending by email would need a form service (e.g. Web3Forms) added to `src/scripts/site.js`.
- Brand and client names use `translate="no"` so browser auto-translate doesn't change them.
