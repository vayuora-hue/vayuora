# Vayuora Media (`www.vayuora.com`)

Production-ready, responsive **React + Vite + Tailwind CSS** Hindi news portal for **Vayuora Media**, based in Ranchi, Jharkhand.

## Quick Start

> **Prerequisite:** Node.js 18+ and npm (if not installed on macOS, install via [nodejs.org](https://nodejs.org/) or `brew install node`).

```bash
npm install
npm run dev      # Start local dev server at http://localhost:5173
npm run build    # Production build into dist/
npm run preview  # Preview production build
```

## Project Structure

```text
├── index.html                  # Fonts (Noto Sans Devanagari + Mukta), SEO meta, favicon
├── public/
│   ├── favicon.svg             # Cropped green "वा" icon
│   ├── logo-light.svg          # Header light-mode logo
│   ├── logo-dark.svg           # Footer dark-mode logo
│   └── images/                 # Editorial photography (16:9 & 9:16 stories)
├── src/
│   ├── data/                   # Cleanly separated mock data (swap for REST / WP API)
│   │   ├── categories.js       # 10 nav tabs + Jharkhand districts
│   │   ├── articles.js         # Breaking ticker, lead, trending, stories, articles
│   │   └── constituencies.js   # UP 403 Vidhan Sabha seed records (AC 175, 200, 204, 205...)
│   ├── components/
│   │   ├── Header.jsx          # IST utility bar, Ranchi weather, logo, search, 728×90 AdSlot
│   │   ├── StickyNav.jsx       # Sticky #0D5C34 10-tab navigation bar
│   │   ├── Ticker.jsx          # #D32F2F Breaking News ticker (pause-on-hover)
│   │   ├── DistrictWidget.jsx  # Jharkhand district pills + UP AC 403 quick jump cards
│   │   ├── WebStoriesCarousel.jsx # 9:16 video/web stories with preview modal
│   │   ├── NewsCard.jsx        # Reusable article card with lazy-loaded image
│   │   ├── AdSlot.jsx          # Fixed-height CLS-safe AdSense placeholder
│   │   ├── SearchModal.jsx     # Live search across articles & AC records
│   │   ├── MobileBottomNav.jsx # 4-icon mobile bar (होम, जिले, वीडियो, चुनाव डेटा)
│   │   ├── Footer.jsx          # #111827 charcoal footer with dark logo & legal links
│   │   └── Layout.jsx          # Shared shell
│   ├── pages/
│   │   ├── HomePage.jsx        # 3-column Dainik Jagran-style homepage
│   │   ├── CategoryPage.jsx    # /:category 2-col grid + trending & AdSense sidebar
│   │   ├── ArticlePage.jsx     # /article/:slug with highlights, share, inline ads
│   │   ├── ElectionsHubPage.jsx# /elections searchable UP 403 directory
│   │   ├── MlaProfilePage.jsx  # /elections/:acCode KPIs, chart, history & disclaimer
│   │   └── LegalPage.jsx       # /about, /editorial-policy, /privacy-policy
│   ├── utils/seo.js            # Per-route <title> / meta tags & IST date formatter
│   ├── App.jsx                 # React Router route configuration
│   ├── index.css               # Tailwind layers, CSS variables, ticker & scrollbar rules
│   └── main.jsx
├── tailwind.config.js          # Brand colors (#0D5C34, #D32F2F, #F4F6F9, #111827)
└── vite.config.js
```

## Swapping Mock Data for WordPress REST API

1. Replace exports in `src/data/articles.js` with fetch helpers pointing to `https://your-wp-domain.com/wp-json/wp/v2/posts?_embed`.
2. Replace `src/data/constituencies.js` with your custom post type or JSON API endpoint for all 403 UP Vidhan Sabha records.
3. Replace `<AdSlot />` inner markup in `src/components/AdSlot.jsx` with your live Google AdSense `<ins class="adsbygoogle" ... />` tags while keeping the fixed height classes to preserve zero CLS.

## WordPress-Free Admin Login & MLA Importer

- **`/admin/login`**: GitHub OAuth sign-in screen (no hardcoded passwords or tokens in client code).
- **`/admin/mla-import`**: Protected route powered by `GET /api/auth/session`. Supports client-side `.docx` upload via **mammoth** (rejects `.zip` archives with extraction guidance), field mapping, Old vs New diff preview against `src/data/constituencies.json`, `Commit to GitHub` (`POST /api/admin/commit-constituencies`), and fallback `Download constituencies.json`.
- **Vercel Serverless Functions (`/api/`)**: Native Node.js `(req, res)` handlers (`_lib/auth.js`, `auth/login.js`, `auth/callback.js`, `auth/session.js`, `auth/logout.js`, `admin/commit-constituencies.js`) with `vercel.json` excluding `/api/*` from SPA rewrites.

### Required Vercel Environment Variables
Copy `.env.example` and configure these in **Vercel Project Settings → Environment Variables** (do **not** prefix with `VITE_`):
- `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` (GitHub OAuth App callback: `https://<your-domain>/api/auth/callback`)
- `ADMIN_GITHUB_ALLOWLIST` (comma-separated GitHub usernames, e.g. `vayuora-hue`)
- `GITHUB_TOKEN` (fine-grained PAT with `Contents: Read and write` on `vayuora-hue/vayuora`)
- `GITHUB_REPO` (`vayuora-hue/vayuora`), `GITHUB_BRANCH` (`main`)
- `SESSION_SECRET` (random 32+ byte secret for HMAC-SHA256 signed `HttpOnly` cookies)
