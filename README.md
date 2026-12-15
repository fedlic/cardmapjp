# CardMapJP

The ultimate Pokemon card shop finder for foreign visitors to Japan.
Find 284+ shops across 23 regions with real-time "Open Now" status, inventory info, English support details, and visitor tips.

日本全国のポケモンカードショップ検索サービス。
284店舗以上、23エリア対応。リアルタイム営業中フィルター、在庫情報、英語対応情報、訪問者向けTipsを提供。

**Live / 公開中:** [cardmapjp.vercel.app](https://cardmapjp.vercel.app)
**Twitter / X:** [@cardmapjp](https://x.com/cardmapjp)

---

## Features / 機能一覧

### Interactive Map / インタラクティブマップ
- Leaflet + OpenStreetMap (completely free) / Leaflet + OpenStreetMap（完全無料）
- 284 card shops across 23 regions / 全国23エリア284店舗
- Region-aware navigation from region pages / エリアページからのマップ連携
- Blue pulsing marker for user's current location / 現在地を示す青パルスマーカー

### Shop Directory / ショップ一覧
- Filter: Open Now, EN Staff, PSA, BOX, Beginner / フィルター: 営業中、英語スタッフ、PSA、BOX、初心者向け
- "Open Now" uses real opening hours from Google Places API (JST timezone-aware, overnight hours supported) / 「営業中」フィルターはGoogle Places APIから取得した実際の営業時間を使用（日本時間対応、深夜営業対応）
- Distance-based sorting with geolocation / 位置情報による距離順ソート
- Infinite scroll (20 items per page) / 無限スクロール（20件ずつ）
- Google rating display / Google評価表示

### Shop Detail Pages / ショップ詳細ページ (`/shops/[id]`)
- AI-generated summaries and visitor tips (Claude API) / AI生成サマリーと訪問Tips（Claude API）
- Inventory grid with 13 product categories / 13カテゴリの在庫グリッド
- Google Reviews display with caching / Googleレビュー表示（キャッシュ付き）
- Payment methods, English staff schedule, ATM info / 支払方法、英語スタッフスケジュール、ATM情報
- Google Maps directions link / Google Mapsルート案内リンク
- User review system (Google OAuth via Supabase Auth) / ユーザーレビュー機能（Google OAuth）

### Regions / エリア (`/regions`)

23 regions across Japan / 日本全国23エリア:

| Area | Regions / エリア |
|------|-----------------|
| Tokyo / 東京 | Akihabara (78), Ikebukuro (12), Shibuya (10), Shinjuku (8), Nakano (8), Tachikawa (7), Machida (6) |
| Kanto / 関東 | Yokohama (8), Omiya (7), Chiba (7) |
| Kansai / 関西 | Nipponbashi/Osaka (20), Kyoto (11), Kobe (10) |
| Chubu / 中部 | Osu/Nagoya (15), Niigata (6), Kanazawa (5) |
| Kyushu & Okinawa / 九州・沖縄 | Fukuoka (15), Kumamoto (6), Naha (6) |
| Chugoku / 中国 | Hiroshima (10), Okayama (7) |
| Tohoku & Hokkaido / 東北・北海道 | Sapporo (11), Sendai (11) |

### Search / 検索
- Text search across shop names (JP/EN) and address / ショップ名・住所のテキスト検索
- "Near Me" geolocation-based sorting / 「近くのショップ」位置情報ソート
- "/" keyboard shortcut to focus search / "/"キーで検索フォーカス

### Monetization / 収益化
- Google AdSense integration / Google AdSense広告
  - Infeed ads in shop list (after 5th and 15th items) / ショップ一覧内インフィード広告
  - Display ads on shop detail pages / ショップ詳細ページのディスプレイ広告
  - Display ads on region pages / エリアページのディスプレイ広告
- ads.txt configured / ads.txt設定済み

### Automated X/Twitter Posting / X自動投稿
- Daily automated tweets via Vercel Cron (12:00 JST) / 毎日12:00 JSTに自動投稿
- 3 tweet templates: Shop Spotlight (60%), Area Summary (25%), Stats (15%) / 3種類のテンプレート
- OAuth 1.0a via twitter-api-v2 / twitter-api-v2によるOAuth 1.0a連携
- [@cardmapjp](https://x.com/cardmapjp)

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
- Dynamic sitemap.xml, robots.txt
- JSON-LD structured data (Schema.org `Store`)
- OpenGraph meta tags
- SEO landing page for Akihabara / 秋葉原向けSEOランディングページ

### Admin Dashboard / 管理画面 (`/admin`)
- Shop CRUD (create, edit, delete) / ショップCRUD
- Inventory management (13 categories) / 在庫管理
- Member management, ban system / メンバー管理、BAN機能
- Review moderation / レビュー管理
- Google Reviews bulk fetch / Googleレビュー一括取得
- HMAC-SHA256 cookie auth, 24h session / HMAC-SHA256認証

### API
- `GET /api/shops` - Shop list with PostGIS radius search / PostGIS半径検索対応
- `POST /api/shops/[id]/generate-summary` - AI summary generation / AIサマリー生成
- Admin CRUD routes / 管理者用CRUDルート

---

## Tech Stack / 技術スタック

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, TypeScript) |
| UI | Tailwind CSS 4 + shadcn/ui |
| Maps | Leaflet + OpenStreetMap (free) |
| Database | Supabase (PostgreSQL + PostGIS) |
| AI | Anthropic Claude API |
| Auth | Supabase Auth (Google OAuth) |
| Icons | Lucide React |
| Ads | Google AdSense |
| Twitter/X | twitter-api-v2 (OAuth 1.0a) |
| Cron | Vercel Cron Jobs |
| Deployment | Vercel |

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
- Node.js 18+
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
- [x] 284 shops across 23 regions / 全国23エリア284店舗
- [x] "Open Now" filter with Google Places API opening hours / Google Places API営業時間による「営業中」フィルター
- [x] Leaflet + OpenStreetMap interactive map / Leaflet + OpenStreetMapインタラクティブマップ
- [x] Text search + "Near Me" with blue pulsing location marker / テキスト検索 + 青パルスマーカー付きNear Me
- [x] Distance-based sorting / 距離順ソート
- [x] AI-generated shop summaries (Claude API) / AI生成ショップサマリー
- [x] Google Reviews display / Googleレビュー表示
- [x] User auth (Google OAuth) + review system / ユーザー認証 + レビュー機能
- [x] Admin dashboard (shops, inventory, members, reviews) / 管理画面
- [x] SEO (sitemap, JSON-LD, OpenGraph) / SEO対策
- [x] PWA with offline shop data / オフライン対応PWA
- [x] Google AdSense ads / Google AdSense広告
- [x] English travel guides and TCG price board / 英語旅行ガイド・TCG価格ボード
- [x] Agent-ready JSON-LD and Markdown responses / AIエージェント向けJSON-LD・Markdown応答
- [x] GitHub Actions CI / GitHub Actionsによる自動検証

### Planned / 予定
- [ ] Blog auto-generation (Claude API) / ブログ自動生成
- [x] City-specific SEO landing pages / 都市別SEOランディングページ
- [ ] Game-style splash screen / ソシャゲ風起動フロー
- [ ] Advanced multi-filter search / 複合フィルター検索
- [ ] Bookmark / favorites / お気に入り機能
- [ ] Photo uploads for reviews / レビュー写真アップロード
- [ ] "I visited" check-in badges / 訪問チェックインバッジ
- [ ] Multi-language (JA, ZH, KO, TH) / 多言語対応
- [ ] Price trend charts / 価格推移チャート
- [ ] iOS app (SwiftUI + MapKit) / iOSアプリ
- [x] CI/CD with GitHub Actions
- [ ] E2E tests with Playwright

---

## Changelog / 更新履歴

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

Private project. All rights reserved.

---

Built with Next.js, Supabase, and Claude AI.
