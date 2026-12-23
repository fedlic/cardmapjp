# CardMapJP

Japan's trading card shop finder for collectors visiting Japan.
**527 shops across 34 areas** — Pokémon, ONE PIECE and other TCG — with map search, English-staff info, opening hours, Google ratings, and a new-release schedule. The site is English-first (Japanese subtitles where helpful).

日本全国のトレーディングカードショップ検索サービス。
527店舗・34エリア対応。英語メイン（日本語サブ）、地図検索、英語対応情報、営業時間、Google評価、発売スケジュールを提供。

**Live / 公開中:** [cardmapjp.vercel.app](https://cardmapjp.vercel.app)
**X:** [@cardmapjp](https://x.com/cardmapjp)
**For AI agents:** [/llms.txt](https://cardmapjp.vercel.app/llms.txt) · [Public API](#public-api--公開api) · [MCP server](#mcp-server)

Operated by FEDLIC TOKYO LLC / 運営：合同会社FEDLIC TOKYO

---

## Features / 機能一覧

### Interactive Map & Shop Directory / 地図とショップ一覧
- Leaflet + OpenStreetMap map with clustered pins; opens from the top page "View Map", area pages, and the mobile **Map** tab / Leaflet + OpenStreetMap（完全無料）、クラスタ表示
- The top page itself is list-first (no map by default); `?region=<slug>` opens the map fitted to that area / トップは一覧が主役、エリア指定時は地図がそのエリアにフィット
- Filters: Open Now, EN Staff, PSA, BOX, Beginner, Vintage / フィルター: 営業中、英語スタッフ、PSA、BOX、初心者向け、ビンテージ
- "Open Now" uses real opening hours from Google Places API (JST timezone-aware, overnight hours supported) / 「営業中」はGoogle Places APIの実際の営業時間を使用（日本時間・深夜営業対応）
- Sort: **Recommended** (default), Top Rated, Most Reviewed, Nearest / 並び替え: おすすめ順（既定）、評価順、レビュー数順、距離順
- Shop photos served via a server-side Google Places photo proxy / 店舗写真はサーバー側プロキシ経由で配信

### Recommended Order & GOLD Listings / おすすめ順とGOLD掲載
- Recommended order ranks GOLD listings first, then a Bayesian-weighted rating (rating × review volume, shrunk toward the global mean) so a single 5.0 review cannot outrank established shops / おすすめ順はGOLD掲載を先頭に、その後はベイズ加重評価順
- Shops that have contacted CardMapJP about their listing carry a **GOLD ribbon** and gold frame in lists and a gold pill on the detail page / 掲載について問い合わせのあった店舗にはGOLDリボン・金枠を表示

### Shop Detail Pages / ショップ詳細ページ (`/shops/[id]`)
- Photo, Google rating and review count, opening hours, address, payment methods / 写真、Google評価、営業時間、住所、支払方法
- AI-generated summaries and visitor tips (Claude API) / AI生成サマリーと訪問Tips（Claude API）
- Inventory grid with 13 product categories / 13カテゴリの在庫グリッド
- Google Reviews display with caching / Googleレビュー表示（キャッシュ付き）
- Google Maps directions link / Google Mapsルート案内リンク
- User review system (Google OAuth via Supabase Auth) / ユーザーレビュー機能（Google OAuth）
- `Store` JSON-LD with address (prefecture/city from the shop's area), coordinates, structured opening hours, photo and description / 住所・座標・営業時間を構造化した `Store` JSON-LD

### Regions / エリア (`/regions`, `/regions/[slug]`)

34 areas across Japan / 日本全国34エリア（店舗数は本番データの実数）:

| Area | Shops |
|------|------:|
| Akihabara (Tokyo) | 117 |
| Nipponbashi (Osaka) | 46 |
| Osu (Nagoya) | 23 |
| Teramachi / Kawaramachi (Kyoto) | 23 |
| Niigata | 23 |
| Hiroshima | 20 |
| Tenjin / Hakata (Fukuoka) | 19 |
| Sendai | 17 |
| Kanazawa | 17 |
| Ikebukuro (Tokyo) | 16 |
| Sannomiya (Kobe) | 16 |
| Sapporo | 14 |
| Yokohama | 13 |
| Hamamatsu | 13 |
| Tachikawa (Tokyo) | 12 |
| Nagoya Station | 12 |
| Shibuya (Tokyo) | 11 |
| Kumamoto | 10 |
| Okayama | 10 |
| Naha | 9 |
| Kagoshima | 9 |
| Shinjuku (Tokyo) | 8 |
| Nakano (Tokyo) | 8 |
| Omiya | 8 |
| Chiba | 8 |
| Machida (Tokyo) | 7 |
| Takamatsu | 6 |
| Matsuyama | 6 |
| Kashiwa / Funabashi | 6 |
| Kawasaki | 5 |
| Utsunomiya | 4 |
| Mito | 4 |
| Kichijoji (Tokyo) | 4 |
| Urawa | 3 |

Each area page is a city guide in itself: hero, live stats (shop count, average rating, English-staff shops), Top Rated and English-Friendly picks, and the full shop list / 各エリアページは統計・注目店つきの都市ガイド形式

### English-Friendly & Guides / 英語対応とガイド
- **English-Friendly Shops** (`/en/english-friendly`): the 33 shops flagged as having English-speaking staff, ranked by weighted rating / 英語対応33店の特集ページ
- English guides: Akihabara guide, Tokyo guide (`/en/guides/*`), English hub (`/en`) / 英語ガイド群
- Japan TCG price board (`/en/prices`) / 国内TCG価格ボード
- Columns & guides blog (`/blog`) / コラム・ガイド

### New Releases / 発売スケジュール
- Upcoming Japanese TCG releases on the top page and via the public API / トップと公開APIで今後の発売予定を表示
- Each release carries one small Amazon.co.jp search link (tag `fedlic-22`, `rel="sponsored nofollow"`); a disclosure note is in the footer / 商品ごとにAmazon検索リンクを1つだけ設置（アソシエイト開示はフッターに明記）

### Search / 検索
- Text search across shop names (JP/EN) and address / ショップ名・住所のテキスト検索
- "Near Me" geolocation-based sorting / 「近くのショップ」位置情報ソート
- "/" keyboard shortcut to focus search / "/"キーで検索フォーカス

### Monetization / 収益化
- Google AdSense integration / Google AdSense広告
  - Infeed ads in shop list / ショップ一覧内インフィード広告
  - Display ads on shop detail and region pages / ショップ詳細・エリアページのディスプレイ広告
- ads.txt configured / ads.txt設定済み
- GOLD listings for shops engaged with CardMapJP (see above) / GOLD掲載
- Partner links and the Japan TCG Intelligence (JTI) Discord banner below the shop list / パートナーリンク、JTI Discordバナー

### X/Twitter Posting / X投稿
- The former Vercel Cron auto-poster was retired on 2026-12-15; posting operations moved off this repository (VPS) / Vercel Cronによる自動投稿は2026-12-15に廃止し、投稿運用はVPS側へ移行
- X: [@cardmapjp](https://x.com/cardmapjp)

### PWA / プログレッシブWebアプリ
- Web app manifest with app icons / Webアプリマニフェスト
- Service Worker with network-first caching / Service Worker（ネットワークファースト）
- Offline access to shop data / オフラインでの店舗データアクセス
- iOS home screen support / iOSホーム画面対応

### App download links / アプリ導線
- The header area shows App Store and Android APK download links / ヘッダー直下にApp StoreとAndroid APKの導線を表示
- URLs are managed in `src/lib/app-downloads.ts`
- Optional environment overrides:
  - `NEXT_PUBLIC_CARDMAPJP_IOS_URL`
  - `NEXT_PUBLIC_CARDMAPJP_ANDROID_APK_URL`
- Default Android APK URL: `https://fedlic.tokyo/cardmapjp/android/cardmapjp.apk`

### SEO
- Dynamic sitemap.xml (588 URLs), robots.txt
- JSON-LD structured data (Schema.org `Store`, `ItemList`, `Organization`/`WebSite`/`WebApplication`)
- OpenGraph meta tags
- Area landing pages for all 34 areas / 全34エリアのランディングページ

### Admin Dashboard / 管理画面 (`/admin`)
- Shop CRUD (create, edit, delete) / ショップCRUD
- Inventory management (13 categories) / 在庫管理
- Member management, ban system / メンバー管理、BAN機能
- Review moderation / レビュー管理
- Google Reviews bulk fetch / Googleレビュー一括取得
- HMAC-SHA256 cookie auth, 24h session / HMAC-SHA256認証

### Internal API / 内部API
- `GET /api/shops` - Shop list with PostGIS radius search / PostGIS半径検索対応
- `POST /api/shops/[id]/generate-summary` - AI summary generation / AIサマリー生成
- `GET /api/shop-photo/[shopId]` - Google Places photo proxy (CDN-cached) / 店舗写真プロキシ
- Admin CRUD routes / 管理者用CRUDルート
- Public, agent-facing endpoints are documented separately below / AI・外部向けの公開エンドポイントは次節

---

## AI-First / Agent Ready — AIファースト対応

CardMapJP is built to be read and used by AI agents, not just browsers. All agent-facing surfaces share one data layer (`src/lib/public-data.ts`), so the numbers an AI sees always match the live site.

AIエージェントが直接読める・叩ける設計にしています。AI向けの面はすべて共通データ層（`src/lib/public-data.ts`）経由で、本番サイトと同じ実数を返します。

- **`/llms.txt`** — English-first site summary for LLMs: what CardMapJP is, key pages, data notes, and pointers to the API and MCP server. Shop/area counts are generated from the live database.
- **`/llms-full.txt`** — The full directory in one Markdown file: all 527 shops grouped by area.
- **Markdown content negotiation** — Send `Accept: text/markdown` to the home page, `/en`, `/en/guides/*`, `/en/prices`, `/regions`, any `/regions/{slug}` page, or any `/shops/{id}` page to get a Markdown rendering of the same content, with live counts.
- **JSON-LD** — `Store` structured data on every shop page (address, coordinates, opening hours, rating, photo), `ItemList` on area pages.
- **robots.txt** — Major AI crawlers (GPTBot, ClaudeBot, PerplexityBot, and others) are explicitly allowed; `/api/public/` and `/api/mcp` are allowed, the rest of `/api/` stays disallowed.

## Public API / 公開API

Read-only, no authentication, no API key. Responses are CDN-cached (`s-maxage=3600`) and return the same data as the public pages.

読み取り専用・認証なし・キー不要。CDNキャッシュ付きで、公開ページと同一データを返します。

| Endpoint | Description |
|----------|-------------|
| `GET /api/public/shops` | Shop list. Query params: `q`, `region`, `english_staff=1`, `sells_vintage=1`, and other feature flags |
| `GET /api/public/shops/{id}` | One shop's full details (address, hours, payment methods, rating, …) |
| `GET /api/public/regions` | All 34 areas with shop counts and English-staff counts |
| `GET /api/public/regions/{slug}` | One area with its full shop list |
| `GET /api/public/releases` | Upcoming Japanese TCG releases |

```bash
curl "https://cardmapjp.vercel.app/api/public/shops?region=akihabara&english_staff=1"
curl "https://cardmapjp.vercel.app/api/public/regions"
```

## MCP Server

CardMapJP exposes a **Model Context Protocol** server so AI agents can query the directory directly.

- **Endpoint:** `POST https://cardmapjp.vercel.app/api/mcp`
- **Transport:** Streamable HTTP, stateless JSON-RPC (no session, no authentication, read-only)
- **Server info:** `cardmapjp` version `1.0.0`, protocol version `2025-03-26`

| Tool | Description |
|------|-------------|
| `search_shops` | Search shops by keyword, area slug, or features (English staff, vintage, PSA, boxes) |
| `get_shop` | Full details for one shop by id |
| `list_regions` | All 34 areas with shop counts |
| `list_shops_by_region` | Shop list for one area |
| `english_friendly_shops` | The 33 shops with English-speaking staff |
| `release_schedule` | Upcoming Japanese TCG releases |

Minimal example / 最小の接続例:

```bash
# initialize
curl -X POST https://cardmapjp.vercel.app/api/mcp \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}'

# list tools
curl -X POST https://cardmapjp.vercel.app/api/mcp \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'

# call a tool
curl -X POST https://cardmapjp.vercel.app/api/mcp \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"search_shops","arguments":{"region":"akihabara","english_staff":true}}}'
```

Or point any MCP client at the endpoint URL (`https://cardmapjp.vercel.app/api/mcp`, Streamable HTTP transport).

---

## Tech Stack / 技術スタック

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, TypeScript) + React 19 |
| UI | Tailwind CSS 4 |
| Maps | Leaflet + OpenStreetMap (free) |
| Database | Supabase (PostgreSQL + PostGIS) |
| Shop data | Google Places API (opening hours, photos, ratings) |
| AI | Anthropic Claude API |
| Auth | Supabase Auth (Google OAuth) |
| Icons | Lucide React |
| Ads | Google AdSense |
| Deployment | Vercel (GitHub `main` → Production) |

---

## Scripts / スクリプト

| Script | Description / 説明 |
|--------|-------------------|
| `scripts/fetch-open-hours.mjs` | Fetch opening hours from Google Places API for all shops / 全店舗の営業時間をGoogle Places APIから取得 |

---

## Android APK distribution / Android APK配布

Android APK is expected to be hosted on the FEDLIC TOKYO server and linked from the website.

想定URL:

```text
https://fedlic.tokyo/cardmapjp/android/cardmapjp.apk
```

### Publish flow / 公開手順

1. Build a signed release APK in the Android repository.
2. Rename or copy the output APK to `cardmapjp.apk`.
3. Upload it to the FEDLIC TOKYO server path `/cardmapjp/android/cardmapjp.apk`.
4. Confirm the URL downloads the APK over HTTPS.
5. If the URL changes, update `src/lib/app-downloads.ts` or set `NEXT_PUBLIC_CARDMAPJP_ANDROID_APK_URL` in Vercel.

### Minimum notes for direct APK distribution / APK直接配布の注意

- This is not a Google Play install. Users may need to allow installation from the browser or file manager.
- Keep the APK signed with the same release key for every update. Android treats a different signing key as a different app update path.
- Serve the file over HTTPS and avoid changing the package name `jp.cardmap.app`.
- Keep versionCode increasing for every public APK.
- Consider publishing SHA-256 checksums next to the APK if the page later becomes a full download page.

### Switching to Google Play / Google Play公開への切り替え

When Google Play is ready, replace the Android link with the Play Store URL in `src/lib/app-downloads.ts` or set `NEXT_PUBLIC_CARDMAPJP_ANDROID_APK_URL` to the Play Store listing URL. Update the label/note in `src/lib/app-downloads.ts` from `Android APK` / `Google Playではありません` to the store wording.

---

## Getting Started / セットアップ

### Prerequisites / 前提条件
- Node.js 22+
- Supabase account / Supabaseアカウント

### Setup

```bash
git clone https://github.com/fedlic/cardmapjp.git
cd cardmapjp
npm install

# Environment variables / 環境変数
cp .env.local.example .env.local
# Fill in Supabase URL, keys, Google Maps API key, admin password
# Supabase URL、キー、Google Maps APIキー、管理者パスワードを設定

# Run migrations / マイグレーション実行
npx supabase db query -f supabase/migrations/001_initial.sql --linked
npx supabase db query -f supabase/migrations/002_views_and_functions.sql --linked

# Seed data / データ投入
npx supabase db query -f supabase/seed.sql --linked

# Fetch opening hours / 営業時間取得
node scripts/fetch-open-hours.mjs

# Start dev server / 開発サーバー起動
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Database Schema / データベース構成

| Table / テーブル | Description / 説明 |
|-----------------|-------------------|
| regions | Shopping districts / ショッピングエリア |
| buildings | Physical buildings with PostGIS locations / 建物（PostGIS） |
| shops | Core shop data (47 fields) / ショップデータ（47フィールド） |
| shop_inventory | Product categories with availability / 商品カテゴリと在庫状況 |
| google_reviews_cache | Cached Google Places reviews / Googleレビューキャッシュ |
| reviews | User-submitted reviews / ユーザーレビュー |
| banned_users | Banned user list / BANユーザーリスト |

PostGIS `geography` type, `shops_with_coords` view, `shops_within_radius()` function, RLS policies, GiST indexes.

---

## Roadmap / ロードマップ

### Done / 完了
- [x] 527 shops across 34 regions / 全国34エリア527店舗
- [x] "Open Now" filter with Google Places API opening hours / Google Places API営業時間による「営業中」フィルター
- [x] Leaflet + OpenStreetMap interactive map / Leaflet + OpenStreetMapインタラクティブマップ
- [x] Text search + "Near Me" / テキスト検索 + Near Me
- [x] Recommended sort (Bayesian-weighted) + GOLD listings / おすすめ順（ベイズ加重）+ GOLD掲載
- [x] AI-generated shop summaries (Claude API) / AI生成ショップサマリー
- [x] Google Reviews display / Googleレビュー表示
- [x] User auth (Google OAuth) + review system / ユーザー認証 + レビュー機能
- [x] Admin dashboard (shops, inventory, members, reviews) / 管理画面
- [x] SEO (sitemap, JSON-LD, OpenGraph) / SEO対策
- [x] PWA with offline shop data / オフライン対応PWA
- [x] Google AdSense ads / Google AdSense広告
- [x] English-first top page, English guides and TCG price board / 英語メインのトップ、英語ガイド・TCG価格ボード
- [x] English-Friendly shops feature (33 shops) / 英語対応店特集（33店）
- [x] New-release schedule with Amazon links / 発売スケジュール（Amazonリンク付き）
- [x] AI-first: llms.txt / llms-full.txt, Markdown negotiation, JSON-LD / AIファースト対応
- [x] Public read-only JSON API (`/api/public/*`) / 公開JSON API
- [x] MCP server (`/api/mcp`, 6 tools) / MCPサーバー
- [x] City-specific SEO landing pages (34 area pages) / エリア別ランディングページ
- [x] iOS app / iOSアプリ
- [x] GitHub Actions CI / GitHub Actionsによる自動検証
- [x] CI/CD with GitHub Actions

### Planned / 予定
- [ ] Blog auto-generation (Claude API) / ブログ自動生成
- [ ] Game-style splash screen / ソシャゲ風起動フロー
- [ ] Advanced multi-filter search / 複合フィルター検索
- [ ] Bookmark / favorites / お気に入り機能
- [ ] Photo uploads for reviews / レビュー写真アップロード
- [ ] "I visited" check-in badges / 訪問チェックインバッジ
- [ ] Multi-language (JA, ZH, KO, TH) / 多言語対応
- [ ] Price trend charts / 価格推移チャート
- [ ] E2E tests with Playwright

---

## Changelog / 更新履歴

### 2026-12-23
- AI-first release: `/llms.txt` and `/llms-full.txt` (live counts), Markdown negotiation extended to regions and shop pages, public read-only JSON API (`/api/public/*`), and an MCP server at `/api/mcp` with 6 tools — all sharing one data layer / AIファースト対応：llms.txt、公開API、MCPサーバーを共通データ層で提供
- Fixed shop JSON-LD so `addressLocality`/`addressRegion` come from each shop's area instead of a fixed "Tokyo" / 店舗JSON-LDの住所が全店Tokyo固定だった問題を修正
- Full link & map debug: region cards now link to area pages, map fit ignores coordinates outside Japan, fixed wrong region centers (Kobe, Naha) and 29 shop data records (wrong place_ids and coordinates, incl. one shop placed in the UK) / 全面デバッグ：エリア導線・地図フィット・座標データ29件を修正
- HappyCow-style light top page: white header, seasonal banner as a rounded card under the search box, no navy panels / HappyCow式ライト化：白ヘッダー、季節バナーを角丸カード化
- English-first top page, 4-tab mobile bottom bar (Home / Map / Areas / Columns), account links (Login / Profile / Settings) consolidated in the header / 英語メイン化、下バー4項目、ヘッダーにアカウント集約
- Seasonal banner slot with the Pack-kun mascot (Christmas banner, auto-hides after Dec 25) / 季節バナー枠とマスコット「パックくん」
- Recommended sort (Bayesian-weighted) as the default, GOLD ribbon for engaged shops / おすすめ順を既定化、GOLDリボン
- Top page no longer opens with the map; area pages rebuilt as HappyCow-style city guides with photos / トップの地図なし化、エリアページの都市ガイド化

### 2026-12-15
- Added English hubs, Akihabara/Tokyo guides, and a Japan TCG price board / 英語ハブ、秋葉原・東京ガイド、国内TCG価格ボードを追加
- Redesigned the home, region, and shop detail experiences with map/list coordination and weighted rating order / トップ・エリア・店舗詳細を再設計し、地図と一覧の連動・評価順表示を改善
- Added App Store navigation and a contact page for listing, correction, and removal requests / App Store導線と店舗掲載・修正・停止依頼用の問い合わせページを追加
- Added shop-provided photos and automatic URL links in visitor tips / 店舗提供写真と訪問者向けヒント内URLの自動リンクを追加
- Added JSON-LD, fixed Open Graph images, and provided Markdown responses for AI agents / JSON-LD、OG画像、AIエージェント向けMarkdown応答を整備
- Hardened admin/API access, added rate limiting and CI, and updated Next.js and Capacitor to patched releases / 管理画面・APIの認証、レート制限、CIを整備し、Next.jsとCapacitorを脆弱性修正版へ更新
- Retired the Vercel Cron X poster after moving automated posting to the VPS / X自動投稿をVPSへ統合し、Vercel Cronを廃止
- Refactored shop search and Japan-time opening-hours logic into tested shared helpers / 店舗検索と日本時間の営業時間判定を共通化し、テストを追加

### 2026-03-28
- Replaced Google Maps with Leaflet + OpenStreetMap (free, saves ¥23k/month) / Google MapsをLeaflet + OpenStreetMapに置き換え（無料化）
- "Near Me" map zoom to user location (zoom 17) with blue pulsing marker / Near Meで現在地にズーム + 青パルスマーカー
- Google AdSense ads on shop list, detail, and region pages / AdSense広告をショップ一覧・詳細・エリアページに配置
- ads.txt for AdSense verification / AdSense認証用ads.txt設置
- Automated daily X/Twitter posting via Vercel Cron / Vercel Cronによる毎日自動X投稿

### 2026-03-26
- Text search across shop names and address / ショップ名・住所のテキスト検索
- "Near Me" button with geolocation sorting / 位置情報による近くのショップ機能

### 2026-03-25
- PWA support with Service Worker and offline caching / PWA対応（Service Worker + オフラインキャッシュ）

### 2026-03-24
- "Open Now" filter fix: fetched real opening hours from Google Places API / 「営業中」フィルター修正：Google Places APIから実営業時間を取得

---

## License / ライセンス

MIT License. See [LICENSE](./LICENSE) for the full text.

Copyright (c) 2026 FEDLIC TOKYO LLC

---

Built with Next.js, Supabase, and Claude AI.
