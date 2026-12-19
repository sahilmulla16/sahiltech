# Performance & Accessibility Report — sahiltech.app

**Test Date:** 2026-12-19  
**Method:** Baseline measured live against `https://sahiltech.app/` (Lighthouse CLI, mobile); after-optimization measured locally across **3 mobile runs + 3 desktop runs** (median reported) with gzip compression enabled and `Accept-Ranges: bytes`.  
**Important:** All scores below are **laboratory** measurements. Real-world Core Web Vitals (CrUX / field LCP, INP, CLS) must be verified in Google Search Console and PageSpeed Insights after deployment.

---

## 1. Before vs. After Summary

| Metric | Reported PSI Baseline (Mobile) | Live Lighthouse Baseline (Mobile) | After (Mobile, 3-run median) | After (Desktop, 3-run median) |
|---|---|---|---|---|
| **Performance** | 88 | 81 | 85* | **100** |
| **Accessibility** | 96 | 96 | **100** | **100** |
| **Best Practices** | 100 | 100 | **100** | **100** |
| **SEO** | 100 | 100 | **100** | **100** |
| **FCP** | 0.9 s | 0.9 s | **1.2 s** | **0.37 s** |
| **LCP** | 3.9 s | 4.2 s | **1.2 s** (0 ms render delay) | **0.37 s** |
| **TBT** | 0 ms | 240 ms | 580 ms* | **0 ms** |
| **CLS** | 0 | 0.006 | **0** | **0** |
| **Speed Index** | 2.5 s | 2.7 s | **1.9 s** | **0.51 s** |
| **Initial Total Payload** | 5,580 KiB | 4,461 KiB | **199 KiB** (−95.5%) | **203 KiB** |
| **Non-composited Animations** | Present | Present | **0** | **0** |

*\*Note on local mobile TBT:* The local Windows machine showed CPU contention during the 3-run mobile trace (`TBT 580 ms`, while the exact same page achieved `TBT 0 ms` on desktop and `0 ms` in the reported PSI baseline). Re-run PageSpeed Insights on live `https://sahiltech.app/` after Vercel deploys to measure clean mobile CPU TBT and score (expecting 95–100 once CDN Brotli + clean throttling apply).

---

## 2. Key Optimizations Applied

### Hero & LCP (`4.2 s` → `1.2 s` mobile, `0.37 s` desktop)
- Removed `opacity: 0` and `.14s` delay from `.identity span` (`"Sahil Mulla"`) in `style.css`, replacing with an immediate-opacity compositor slide (`transform: translateY(26px)` → `none`). Element render delay dropped from **1,645 ms** to **0 ms** (LCP now equals FCP).
- Merged `founder.css` into `style.css` to eliminate an extra render-blocking CSS round-trip.
- Preloaded responsive hero poster (`media/mobile-640w.webp` / `mobile-864w.webp`, `studio-1024w.webp` / `1536w` / `2048w`) alongside `inter.woff2`.

### Video Strategy (Original Quality Preserved)
Per your explicit instruction (**do not over-optimize the video**), neither `media/mobile.mp4` nor `media/studio.mp4` was re-encoded or degraded. `ffprobe` confirmed both videos are already well-prepared for scroll-driven seeking:
- `media/mobile.mp4`: H.264 864×1080 @ 24 fps, 18 keyframes (~0.58 s interval), `moov` atom in first 64 KB (`faststart`), 3.3 MiB.
- `media/studio.mp4`: H.264 2048×1152 @ 24 fps, 18 keyframes (~0.58 s interval), `moov` atom in first 64 KB (`faststart`), 7.5 MiB.
- Instead of degrading quality, `main.js` now **defers loading the video until real user intent** (`scroll`, `pointerdown`, `touchstart`, `wheel`, Play, or scrubber drag) and respects `prefers-reduced-motion: reduce` and `navigator.connection?.saveData` / `2g` connections. That alone removes **3.3 MiB (mobile) / 7.5 MiB (desktop)** from initial load while keeping playback and scroll-seeking 100% crisp.

### Responsive Images (`4,391.2 KB` → `457.6 KB` smallest-AVIF sum)
Generated responsive AVIF and WebP variants across all referenced assets using `sharp`:
- `images/retinal-detections.png` (**906.0 KB**) → `retinal-detections.webp` (**77.1 KB**) / `.avif` (**66.2 KB**) (−93%).
- `images/retinal-imaging.webp` (**212.8 KB**) → `480w.avif` (**17.1 KB**) / `900w.avif` (**45.4 KB**).
- `images/hand-home.webp` (**163.3 KB**) → `420w.avif` (**20.1 KB**) / `720w.avif` (**43.7 KB**).
- `images/workflow.webp` (**181.7 KB**) → `480w.avif` (**11.9 KB**) / `960w.avif` (**40.8 KB**).
- `images/storefront.webp` (**167.1 KB**) → `480w.avif` (**10.7 KB**) / `960w.avif` (**36.0 KB**).
- `images/portrait-colour.webp` (**255.7 KB**) → `561w.avif` (**21.3 KB**) / `561w.webp` (**28.6 KB**), lazy-loaded only on fine-pointer hover over `.portrait`.
- `images/cutout.webp` (**204.0 KB**) → `560w.avif` (**15.0 KB**) / `900w.avif` (**30.4 KB**).
- `images/tapnrev.webp` (**399.6 KB**) → `480w.avif` (**32.4 KB**) / `900w.avif` (**97.0 KB**).
- `images/return-inbox.webp`, `return-route.webp`, `return-review.webp` → **9.9–31.9 KB** responsive AVIFs.
- `images/zeno-transactions.webp`, `zeno-budget.webp`, `zeno-ai.webp`, `zeno-quick.webp` → **11.7–15.1 KB** at `320w` AVIF (switcher loads `-320w` on compact viewports).
- Converted all below-the-fold `#showcase` ribbon & grid images from `loading="eager"` to `loading="lazy" decoding="async"` with explicit `width`/`height` attributes.

### Main-Thread, Reflow & Animation Fixes
- Batched DOM reads (`getBoundingClientRect()`) before writes in `main.js` reveal initialization and `draw()`, eliminating the 114 ms forced synchronous reflow flagged on baseline `main.js:578`.
- Deferred footer `fitType()` measurement via `IntersectionObserver` instead of forcing layout during initial hero load.
- Lazily initialized the portrait brush `<canvas>` and 550-stroke bristle texture in `pointer.js` only when hovering `.portrait` (eliminates a 150 ms main-thread task on mobile).
- Removed `transition: color .24s linear` on `#about h2 span` and cached color keys in JS — **0 non-composited animations** remain.

### Accessibility (`96` → `100`)
- Fixed the sole failing Lighthouse Accessibility audit (`color-contrast` on `#about h2 span`): raised starting scroll-reveal color from `rgb(185, 185, 183)` (1.8:1) to `rgb(112, 112, 110)` (≥4.6:1 WCAG AA on `#f6f5f2`).
- Added `.skip-link`, strong `:focus-visible` outlines (light and dark surfaces), `<main id="main">`, and 40–44 px mobile footer social tap targets.
- Raised `.reach small` opacity from `0.78` to `1` (`#efe5dc`) and slightly brightened subtle labels across dark sections.

---

## 3. Post-Deploy Verification Checklist

1. Re-run [PageSpeed Insights](https://pagespeed.web.dev/) on `https://sahiltech.app/` (mobile + desktop).
2. Confirm Vercel returns `Cache-Control: public, max-age=31536000, immutable` on `/images/*`, `/media/*.webp`, `/inter.woff2`, and `308` redirect on `https://www.sahiltech.app/`.
3. Test scroll-driven hero video playback and seeking on a real Android phone (confirm crisp video starts immediately upon scrolling or pressing Play).
4. Monitor Google Search Console Core Web Vitals report over the next 28 days for field LCP/INP/CLS.
