# Technical SEO Audit — sahiltech.app

**Site:** https://sahiltech.app  
**Owner / Brand:** Sahil Mulla / SahilTech  
**Audit Date:** 2026-12-19  
**Automated Check:** `node scripts/audit.mjs` (0 errors, 0 warnings across 20 HTML pages and 19 indexable canonicals)

---

## Executive Summary

Before this optimization pass, the live site on `https://sahiltech.app` already passed basic Lighthouse SEO checks (100/100) but had several high-impact technical SEO, domain-canonicalization, security, and entity-consistency defects that Lighthouse's subset audit does not catch:

1. **Critical domain mismatch (`sahilmulla.dev` vs `sahiltech.app`):** Every page's `<link rel="canonical">`, `og:url`, `og:image`, JSON-LD `@id`/`url`, `robots.txt`, and `sitemap.xml` referenced the wrong domain (`https://sahilmulla.dev/`).
2. **`www` duplicate content (HTTP 200 instead of 301/308):** Both `https://sahiltech.app/` and `https://www.sahiltech.app/` returned HTTP `200 OK` with identical HTML.
3. **Missing security headers & asset caching:** Live Vercel headers lacked `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS `includeSubDomains; preload`, and long-lived immutable `Cache-Control` for static assets.
4. **Thin content architecture & missing case-study / service hubs:** Core service intents and flagship projects lacked dedicated, indexable canonical URLs (`/about`, `/services/*`, `/projects/*`, `/contact`).
5. **Missing custom `404.html` and automated regression checks.**

All five areas have been fixed in the repository and verified locally via `node scripts/audit.mjs` and Lighthouse CLI. Live deployment validation and Search Console submission remain pending after pushing to Vercel.

---

## Detailed Findings & Remediation

| Finding | Impact | Evidence | Fix Applied | Status |
|---|---|---|---|---|
| Canonical, OG, JSON-LD, `robots.txt`, and `sitemap.xml` pointed to `sahilmulla.dev` | Critical | Source inspection & live `curl https://sahiltech.app/robots.txt` | Replaced every reference with `https://sahiltech.app/` across all 19 indexable pages, `robots.txt`, and `sitemap.xml` | Fixed |
| `https://www.sahiltech.app/` served `200 OK` (duplicate) | High | `curl -sI https://www.sahiltech.app/` | Added permanent host redirect rule in `vercel.json` (also confirm primary domain setting in Vercel Domains UI) | Fixed (verify post-deploy) |
| Missing security headers (CSP, nosniff, DENY, Referrer-Policy, Permissions-Policy, HSTS preload) | Medium | `curl -sI https://sahiltech.app/` | Added strict headers in `vercel.json` with `script-src 'self'` (zero inline executable JS) | Fixed (verify post-deploy) |
| Missing immutable cache headers on fonts/images/SVG | High | `curl -sI` + Lighthouse `cache-insight` | Added `public, max-age=31536000, immutable` for versioned/static assets in `vercel.json` | Fixed |
| Incomplete `sitemap.xml` (10 old URLs on wrong domain, no `<lastmod>`) | High | Read `sitemap.xml` | Rebuilt with all 19 canonical `https://sahiltech.app` URLs and honest `<lastmod>2026-12-19</lastmod>` | Fixed |
| Unspecified AI crawler policy in `robots.txt` | Medium | Read `robots.txt` | Documented separate rules for AI search (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`), user retrieval, and training (`GPTBot`, `ClaudeBot`, `Google-Extended`) | Fixed |
| Weak internal linking & missing dedicated service/project pages | High | Repository file list | Created `/about`, `/services`, `/services/ai-solutions`, `/services/mobile-app-development`, `/services/custom-software-development`, `/projects/general-ai-agent`, `/projects/diabetic-retinopathy`, `/projects/zeno-finance`, `/contact`, and `404.html` | Fixed |
| Unsized images & blank/generic `alt` text on showcase cards | Medium | Lighthouse `unsized-images` | Added explicit `width`/`height` and descriptive `alt` text to all content images; kept decorative ribbon images `alt=""` | Fixed |
| Missing Twitter Card tags & `og:site_name` | Low | HTML `<head>` inspection | Added `og:site_name`, `twitter:title`, `twitter:description`, `twitter:image`, and `max-image-preview:large` robots directive | Fixed |
| Non-existent author attribution box & missing publication dates | Medium | Blog post HTML inspection | Added visible `<time datetime="2026-12-19">` dates matching actual repo commit date, author bio cards, and `BreadcrumbList` + `BlogPosting` JSON-LD | Fixed |
| Entity ambiguity around **Zeno Finance** | High | Web search surfaced unrelated `zenofinance.app` | Explicitly disambiguated `Zeno Finance` as the Android UPI expense tracker by Sahil Mulla (`https://zeno.sahiltech.app/`) across `/about`, `/projects/zeno-finance`, and JSON-LD | Fixed |
| No repeatable SEO regression check | Medium | Missing CI/script | Created zero-dependency `scripts/audit.mjs` validating metadata, canonicals, `<h1>`, skip links, JSON-LD, broken links, images, `robots.txt`, `sitemap.xml`, and `vercel.json` | Fixed |

---

## Structured Data Validation Summary

All 19 indexable pages include valid JSON-LD `@graph` markup verified syntactically by `scripts/audit.mjs`, using stable entity `@id`s:

- `https://sahiltech.app/#person` — `Person` (Sahil Mulla, verified `sameAs`: GitHub, LinkedIn, Zeno Finance)
- `https://sahiltech.app/#brand` — `Organization` (SahilTech, linked to `#person` founder)
- `https://sahiltech.app/#website` — `WebSite` (SahilTech)
- Page-specific types matching visible content only:
  - `ProfilePage` (`/`)
  - `AboutPage` (`/about`)
  - `CollectionPage` (`/projects.html`)
  - `Blog` (`/blog.html`) & `BlogPosting` (4 blog posts)
  - `TechArticle` (`/retinal-lesion-detection.html`)
  - `Service` (`/services/ai-solutions`, `/services/mobile-app-development`, `/services/custom-software-development`)
  - `SoftwareApplication` (`/projects/zeno-finance`)
  - `CreativeWork` (`/projects/general-ai-agent`, `/projects/diabetic-retinopathy`, `/tapnrev.html`)
  - `ContactPage` (`/contact`)
  - `BreadcrumbList` on all inner pages

No fabricated ratings, reviews, awards, testimonials, or business addresses were added. `FAQPage` markup was intentionally omitted for Google rich-result targeting because Google retired FAQ rich results on May 7, 2026; visible Q&A remains in semantic HTML `<details>/<summary>` for user UX and answer extraction.

---

## Manual Actions Required After Deployment

1. **Deploy to Vercel** and verify response headers on `https://sahiltech.app/` and `308` redirect on `https://www.sahiltech.app/`.
2. **Vercel Domains UI:** Confirm `sahiltech.app` is set as the Primary Domain and `www.sahiltech.app` redirects to it.
3. **Google Search Console:**
   - Verify domain property `sc-domain:sahiltech.app` (DNS TXT record).
   - Submit `https://sahiltech.app/sitemap.xml`.
   - Use URL Inspection to request indexing for `/`, `/about`, `/services`, and flagship `/projects/*` pages.
   - Monitor the Generative AI performance report (Search / Discover clicks & impressions).
4. **Bing Webmaster Tools & IndexNow:**
   - Import property from Google Search Console or verify via DNS/meta tag.
   - Submit `https://sahiltech.app/sitemap.xml`.
   - Enable IndexNow (or run an automated ping when new articles/pages publish) — Bing's index feeds Microsoft Copilot and contributes to ChatGPT Search discovery.
5. **External Profile Alignment (off-site):**
   - Update GitHub profile bio/website (`sahilmulla16`), LinkedIn (`sahil-mulla-625364263`), and `zeno.sahiltech.app` to link back to `https://sahiltech.app/` with consistent Sahil Mulla / SahilTech naming.
   - Decide whether to keep `GPTBot`, `ClaudeBot`, and `Google-Extended` set to `Allow: /` or switch to `Disallow: /` in `robots.txt` based on your model-training preference (search discovery bots are configured separately).
6. **External Validation Checks:**
   - Run [Google Rich Results Test](https://search.google.com/test/rich-results) and [Schema Markup Validator](https://validator.schema.org/) against the deployed URLs.
   - Run PageSpeed Insights on `https://sahiltech.app/` after deploy to capture live field/CrUX monitoring over the following 28 days.
7. **Unused asset cleanup (optional):** The repository still contains 12 unused image files and `anton.woff2` (~1.1 MB total on disk, not loaded by any page). Keeping them does not affect page speed, though removing unused assets can tidy future repo clones.
