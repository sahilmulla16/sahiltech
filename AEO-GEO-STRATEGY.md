# AEO & GEO Strategy — sahiltech.app

**Entity:** Sahil Mulla · **Brand:** SahilTech · **Official URL:** https://sahiltech.app  
**Last Updated:** 2026-12-19

> This strategy improves discoverability, accuracy, and extractability across Google Search (including AI Overviews / AI Mode), Bing, ChatGPT Search, Perplexity, Claude, Microsoft Copilot, and Gemini. Rankings and AI citations cannot be guaranteed; technical eligibility and authoritative content establish the strongest foundation.

---

## 1. Entity & Identity Graph

| Entity Node | `@id` | Canonical Type | Verified Relationships |
|---|---|---|---|
| **Sahil Mulla** | `https://sahiltech.app/#person` | `Person` | Founder of SahilTech; creator of Zeno Finance, General AI Agent, Retinal Lesion Detection study, Tapnrev |
| **SahilTech** | `https://sahiltech.app/#brand` | `Organization` | Practice led by Sahil Mulla covering AI automation, mobile apps, and custom software |
| **sahiltech.app** | `https://sahiltech.app/#website` | `WebSite` | Official website (`alternateName: Sahil Mulla`) |
| **Zeno Finance** | `https://zeno.sahiltech.app/#app` | `SoftwareApplication` | Android UPI expense tracker by Sahil Mulla (**explicitly distinct** from unrelated `zenofinance.app`) |
| **General AI Agent** | `https://sahiltech.app/projects/general-ai-agent#work` | `CreativeWork` | Multi-agent RAG document search (LangGraph + ChromaDB, GitHub `sahilmulla16/DEV-Hackathon`, SmartSSD 2026 paper) |
| **Retinal Lesion Detection** | `https://sahiltech.app/projects/diabetic-retinopathy#work` | `CreativeWork` | Academic YOLOv8 comparison on IDRiD dataset (**not clinically validated**) |
| **GitHub** | `https://github.com/sahilmulla16` | `sameAs` | Verified public code profile |
| **LinkedIn** | `https://www.linkedin.com/in/sahil-mulla-625364263/` | `sameAs` | Verified professional profile |

### Disambiguation Action
Live search checks confirmed an unrelated product named *Zeno Finance* exists on `zenofinance.app`. To prevent entity conflation in search engines and LLMs:
- Always introduce Zeno Finance as **"Zeno Finance (zeno.sahiltech.app), an Android UPI expense tracker by Sahil Mulla"** in titles, opening paragraphs, and third-party profiles.
- Ensure `zeno.sahiltech.app` links clearly back to `https://sahiltech.app/about` and `https://sahiltech.app/projects/zeno-finance` with matching JSON-LD `author.@id`.

---

## 2. Conversational Query Mapping (AEO)

Each target conversational query now maps to a **dedicated canonical URL** containing a self-contained **direct answer block** (`<div class="answer-box">`) immediately above the fold, followed by structured evidence, tables, limitations, and internal links.

| Conversational Query | Owning Page | Format / Extractable Block |
|---|---|---|
| Who is Sahil Mulla? | `/about` | Direct definition box + verified identity table |
| What does SahilTech do? | `/about`, `/services` | Direct summary + 3-pillar breakdown |
| What services does Sahil Mulla provide? | `/services` | Direct list + bottleneck-to-service routing table |
| Who develops custom AI agents in India? | `/services/ai-solutions` | Direct answer naming India/Mumbai + international scope + SmartSSD 2026 proof |
| How can businesses automate repetitive workflows using AI? | `/services/ai-solutions` | Step-by-step RAG + human-review explanation + rules-vs-AI comparison table |
| Who builds React Native mobile applications? | `/services/mobile-app-development` | Direct answer + React Native vs. Android OS-level capabilities |
| How can small businesses develop custom software? | `/services/custom-software-development` | Direct phased approach + concrete use cases |
| What is Zeno Finance? | `/projects/zeno-finance` | Direct definition + disambiguation note + feature/limitation breakdown |
| What is the General AI Agent project? | `/projects/general-ai-agent` | Direct summary + LangGraph/ChromaDB architecture + evaluation methodology |
| How does the diabetic retinopathy detection project work? | `/projects/diabetic-retinopathy` | Direct summary + IDRiD YOLOv8 metrics table + non-clinical disclaimer |

---

## 3. Keyword & Topical Cluster Map

| Primary Cluster | Search Intent | Target Page(s) |
|---|---|---|
| AI automation developer / AI workflow automation / AI solutions for businesses | Commercial / Transactional | `/services/ai-solutions` |
| Custom AI agent development | Commercial / Technical | `/services/ai-solutions`, `/projects/general-ai-agent`, `/rag-document-search.html` |
| Mobile application development / React Native developer | Commercial | `/services/mobile-app-development` |
| Custom software development / Software developer in Mumbai | Commercial (India + Global) | `/services/custom-software-development`, `/about`, `/contact` |
| AI-powered expense tracking / UPI expense tracker Android | Product / Informational | `/projects/zeno-finance`, `/upi-expense-tracker-android.html` |
| General AI agents / RAG document search evaluation | Informational / Research | `/projects/general-ai-agent`, `/rag-document-search.html` |
| Diabetic retinopathy YOLOv8 IDRiD research | Informational / Research | `/projects/diabetic-retinopathy`, `/retinal-lesion-detection.html`, `/yolov8-diabetic-retinopathy.html` |

---

## 4. GEO & AI Crawler Readiness

### Official Crawler Policy (`robots.txt`)
Per official vendor documentation, search discovery, user-directed retrieval, and model training are treated as **separate controls**:

| User-Agent | Purpose | Current Rule | Note |
|---|---|---|---|
| `*` (`Googlebot`, `Bingbot`, etc.) | Core Search indexing (Google AI Overviews / AI Mode, Bing / Copilot) | `Allow: /` | Required for search visibility |
| `OAI-SearchBot` | ChatGPT Search discovery | `Allow: /` | Distinct from training |
| `ChatGPT-User` | User-triggered live fetch in ChatGPT | `Allow: /` | User-directed retrieval |
| `Claude-SearchBot` / `Claude-User` | Claude search indexing & user retrieval | `Allow: /` | Distinct from training |
| `PerplexityBot` / `Perplexity-User` | Perplexity search indexing & user retrieval | `Allow: /` | Distinct from training |
| `GPTBot` / `ClaudeBot` | Model training crawlers | `Allow: /` | Optional opt-out: change to `Disallow: /` without affecting search indexing |
| `Google-Extended` | Certain Gemini training/grounding uses | `Allow: /` | Does not affect Google Search inclusion/ranking |

### Optional `/llms.txt`
An optional `/llms.txt` has been placed at the site root summarizing canonical URLs, services, projects, and verified external profiles. It is **not** a Google ranking factor and **not** a substitute for semantic HTML, crawlability, or `sitemap.xml`.

### Content Authority & Citation Guardrails
- **First-hand specificity:** Case studies explain real engineering tradeoffs (duplicate UPI vs. bank alerts, mask-to-bbox tracing, keeping policy "Exceptions" attached to rules) rather than generic marketing copy.
- **Verified metrics with methodology & limits:** Diabetic retinopathy metrics (`53.4% / 50.9% / 50.9%` Nano, `55.8% / 52.4% / 52.4%` Small, `58.3% / 54.4% / 52.9%` Medium, `99.5%` optic disc AP vs `27.1%` microaneurysm AP) include the exact IDRiD setup and a prominent non-clinical disclaimer.
- **Honest freshness:** `datePublished` / `dateModified` and `<lastmod>` reflect real content edits (`2026-12-19`). Update dates only after substantive content changes.
- **Server-rendered static HTML:** Every page serves full text directly in HTML without client-side rendering gates.

---

## 5. Monthly AI Visibility Monitoring Plan (DIY)

Run these 10 core prompts **3–5 times each** per platform (Google AI Overviews/Mode, ChatGPT Search, Perplexity, Copilot) and record citation rate (`n/5`) rather than single runs:

1. "Who is Sahil Mulla software developer?"
2. "What is SahilTech sahiltech.app?"
3. "What is Zeno Finance UPI expense tracker Android?"
4. "General AI Agent SmartSSD 2026 Sahil Mulla"
5. "YOLOv8 diabetic retinopathy IDRiD microaneurysm AP"
6. "Custom AI agent developer in India for workflow automation"
7. "How can small businesses automate support replies with RAG?"
8. "React Native and Android app developer in Mumbai"
9. "How to prevent duplicate notifications in a UPI expense tracker?"
10. "How to evaluate RAG retrieval separately from generation?"

Track:
- **Search Console:** Generative AI performance report (clicks, impressions, CTR by page/device/country) + standard query baseline.
- **Analytics / Referrals:** Referrals from `chatgpt.com`, `perplexity.ai`, `copilot.microsoft.com`, `claude.ai`, `gemini.google.com`, plus branded search volume (`sahiltech`, `sahil mulla`) and direct visits.
