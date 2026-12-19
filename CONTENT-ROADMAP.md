# Content Roadmap — sahiltech.app

**Goal:** Build durable topical authority around applied AI automation, mobile engineering, custom business software, and real product-building case studies — targeting both Indian (including Mumbai) and international audiences without doorway pages, thin SEO posts, or mass-produced articles.

---

## Content Principles

1. **First-hand engineering over generic tutorials:** Every article should include a real tradeoff, test setup, screenshot, code pattern, or failure mode from an actual build.
2. **One clear intent per URL:** Never create multiple near-duplicate city or keyword-swapped service pages.
3. **Update dates only for substantive changes:** Preserve original `datePublished` and log meaningful updates.
4. **Cross-link tightly:** Every blog post links upward to its matching `/services/*` page and `/projects/*` case study.

---

## Priority 1 — Deepen Existing Flagship Case Studies & Proof (Weeks 1–4)

| Topic / Piece | Target URL / Action | Purpose |
|---|---|---|
| Add real architecture diagram & evaluation table to General AI Agent | Enhance `/projects/general-ai-agent` | Strengthens authority for "custom AI agent development" & SmartSSD 2026 citations (pull exact benchmark figures from the GitHub repo/paper only) |
| Add Zeno Finance Android privacy & notification-permission walkthrough | Enhance `/projects/zeno-finance` | Answers real user trust questions and strengthens disambiguation vs. `zenofinance.app` |
| Expand `Tapnrev` with live pilot learnings once tested on a real counter | Enhance `/tapnrev.html` | Converts concept visual into verified field experience |
| Publish companion GitHub README backlinks | Off-site (`DEV-Hackathon`, `Jarvis`, `zeno.sahiltech.app`) | Strengthens `sameAs` entity consistency and third-party corroboration |

---

## Priority 2 — AI Agents & Workflow Automation (Months 2–3)

| Working Title | Primary Keyword / Query | Internal Link Target |
|---|---|---|
| How to evaluate a RAG support bot before letting it talk to customers | RAG evaluation methodology | `/services/ai-solutions`, `/projects/general-ai-agent` |
| Rule-based automation vs. AI agents: when you don’t need an LLM | AI workflow automation | `/services/ai-solutions` |
| Chunking business policies so “Exceptions” don’t disappear in vector search | RAG chunking best practices | `/rag-document-search.html`, `/projects/general-ai-agent` |
| Human-in-the-loop AI workflows for small operations teams | AI automation for small businesses | `/services/ai-solutions`, `/contact` |

---

## Priority 3 — Mobile App Engineering (Months 3–4)

| Working Title | Primary Keyword / Query | Internal Link Target |
|---|---|---|
| Handling duplicate UPI and bank alerts on Android without losing real purchases | UPI expense tracker Android | `/projects/zeno-finance`, `/services/mobile-app-development` |
| React Native vs. native Android: how I choose for small-team apps | React Native developer India | `/services/mobile-app-development` |
| Offline-first expense & field apps for unreliable mobile networks | offline-first mobile app | `/services/mobile-app-development`, `/projects/zeno-finance` |

---

## Priority 4 — Web Performance, Architecture & Computer Vision (Months 4–6)

| Working Title | Primary Keyword / Query | Internal Link Target |
|---|---|---|
| How I kept a full-bleed studio video hero fast on mobile without destroying video quality | hero video Core Web Vitals | `/scroll-animation-performance.html`, `/services/custom-software-development` |
| Full-frame vs. tiled inference on IDRiD: testing higher resolution for microaneurysms | diabetic retinopathy microaneurysm detection | `/projects/diabetic-retinopathy`, `/yolov8-diabetic-retinopathy.html` |
| Scoping custom internal software: replacing one spreadsheet before rebuilding everything | custom software for small businesses | `/services/custom-software-development`, `/contact` |

---

## Quarterly Review Cadence

1. Run `node scripts/audit.mjs` on every PR / release before deploying.
2. Review Google Search Console queries in positions **8–20** for refresh opportunities (tighten direct answer boxes, add real visuals/examples, fix title-link clarity).
3. Review Bing Webmaster Tools + monthly AI citation checks across the 10 core prompts in `AEO-GEO-STRATEGY.md`.
4. Only publish a new article when it draws on real code, measurements, or first-hand project experience.
