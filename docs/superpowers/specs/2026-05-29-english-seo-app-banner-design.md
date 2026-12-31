# CardMapJP English SEO and App Banner Design

## Goal

Grow CardMapJP traffic by targeting English search intent first, especially "city or area name + Pokemon card shops", while adding a clear App Store path for visitors who prefer the iPhone app.

## Scope

- Improve existing region pages as detailed area guides.
- Add city-level SEO hub pages under `/pokemon-card-shops/[city]`.
- Add a dismissible App Store banner to the homepage, region pages, and city SEO pages.

## SEO Structure

City hub pages:

- `/pokemon-card-shops/japan`
- `/pokemon-card-shops/tokyo`
- `/pokemon-card-shops/osaka`
- `/pokemon-card-shops/kyoto`
- `/pokemon-card-shops/nagoya`
- `/pokemon-card-shops/fukuoka`
- `/pokemon-card-shops/sapporo`
- `/pokemon-card-shops/sendai`
- `/pokemon-card-shops/yokohama`

City pages act as broad search landing pages. Existing `/regions/[slug]` pages remain detailed area guides and link back to the relevant city hub. City pages link down to regions and shops.

## App Store Banner

Text:

```text
Get the Card Map JP app on the App Store
```

URL:

```text
https://apps.apple.com/jp/app/card-map-jp/id6761031128
```

Behavior:

- Show on `/`, `/regions/[slug]`, and `/pokemon-card-shops/[city]`.
- Allow dismissal with an `X` button.
- Store dismissal in `localStorage`.
- Hide for 30 days after dismissal.
- Use a compact top placement on mobile and a calm inline placement on desktop.

## Data

No database schema changes. City hubs reuse `REGION_CONFIGS` and query Supabase by region IDs.

## Verification

- `npm run lint`
- `npm run build`
- Check `/`, `/regions/akihabara`, `/pokemon-card-shops/tokyo`, and `/pokemon-card-shops/japan`.
- Confirm the banner appears, dismisses, and stays dismissed across reloads.
- Confirm new SEO pages are included in sitemap.
