#!/usr/bin/env node
// Zero-dependency SEO, schema, link, accessibility, and asset audit for sahiltech.app
// Usage: node scripts/audit.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const origin = 'https://sahiltech.app';
const errors = [];
const warnings = [];

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'scripts') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function routeExists(href) {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean || clean.startsWith('http') || clean.startsWith('mailto:') || clean.startsWith('tel:')) return true;
  const rel = clean.replace(/^\//, '');
  if (!rel) return fs.existsSync(path.join(root, 'index.html'));
  return (
    fs.existsSync(path.join(root, rel)) ||
    fs.existsSync(path.join(root, rel, 'index.html')) ||
    fs.existsSync(path.join(root, rel + '.html'))
  );
}

const htmlFiles = walkHtml(root).sort();
const titles = new Map();
const descs = new Map();
const indexableCanonicals = new Set();

for (const file of htmlFiles) {
  const rel = path.relative(root, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  const isNoindex = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);

  // Old domain regression check
  if (html.includes('sahilmulla.dev')) {
    errors.push(`[${rel}] Contains stale domain reference: sahilmulla.dev`);
  }

  // Title & description
  const titleMatch = html.match(/<title>(.*?)<\/title>/s);
  const title = titleMatch ? titleMatch[1].trim() : '';
  if (!title) errors.push(`[${rel}] Missing <title>`);
  else {
    if (titles.has(title)) errors.push(`[${rel}] Duplicate <title> with ${titles.get(title)}: "${title}"`);
    titles.set(title, rel);
  }

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const desc = descMatch ? descMatch[1].trim() : '';
  if (!isNoindex) {
    if (!desc) errors.push(`[${rel}] Missing meta description`);
    else if (descs.has(desc)) errors.push(`[${rel}] Duplicate meta description with ${descs.get(desc)}`);
    else descs.set(desc, rel);
  }

  // Canonical
  const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  if (!isNoindex) {
    if (!canonMatch) errors.push(`[${rel}] Missing canonical link`);
    else {
      const canon = canonMatch[1];
      if (!canon.startsWith(origin)) errors.push(`[${rel}] Canonical does not use ${origin}: ${canon}`);
      indexableCanonicals.add(canon);
    }
  }

  // Single h1 & lang & skip link
  if (!/<html\s+lang="en"/i.test(html)) errors.push(`[${rel}] Missing <html lang="en">`);
  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
  if (h1Count !== 1) warnings.push(`[${rel}] Expected 1 <h1>, found ${h1Count}`);
  if (!html.includes('skip-link')) warnings.push(`[${rel}] Missing skip-to-content link`);

  // JSON-LD validation
  const jsonLdBlocks = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  if (!isNoindex && jsonLdBlocks.length === 0) warnings.push(`[${rel}] Missing JSON-LD structured data`);
  for (const [, raw] of jsonLdBlocks) {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed['@context']?.includes('schema.org')) errors.push(`[${rel}] JSON-LD missing schema.org @context`);
    } catch (e) {
      errors.push(`[${rel}] Invalid JSON-LD: ${e.message}`);
    }
  }

  // Images: alt + width + height + referenced file exists
  for (const m of html.matchAll(/<img\s+([^>]+)>/gi)) {
    const attrs = m[1];
    if (!/\balt="/i.test(attrs)) errors.push(`[${rel}] <img> missing alt attribute: ${attrs.slice(0, 60)}`);
    if (!/\bwidth="/i.test(attrs) || !/\bheight="/i.test(attrs)) {
      warnings.push(`[${rel}] <img> missing width/height: ${attrs.slice(0, 60)}`);
    }
    const srcM = attrs.match(/\bsrc="([^"]+)"/i);
    if (srcM && srcM[1].startsWith('/')) {
      const p = path.join(root, srcM[1].slice(1));
      if (!fs.existsSync(p)) errors.push(`[${rel}] Missing image file: ${srcM[1]}`);
      else if (fs.statSync(p).size > 500 * 1024) {
        warnings.push(`[${rel}] Large referenced image (>500KB): ${srcM[1]} (${Math.round(fs.statSync(p).size / 1024)}KB)`);
      }
    }
  }

  // Internal href checks
  for (const m of html.matchAll(/\bhref="([^"]+)"/gi)) {
    const href = m[1];
    if (href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('#') || href.startsWith('tel:')) continue;
    if (!routeExists(href)) errors.push(`[${rel}] Broken internal link: ${href}`);
  }
}

// Validate robots.txt
const robotsPath = path.join(root, 'robots.txt');
if (!fs.existsSync(robotsPath)) errors.push('[robots.txt] Missing');
else {
  const robots = fs.readFileSync(robotsPath, 'utf8');
  if (robots.includes('sahilmulla.dev')) errors.push('[robots.txt] Contains stale domain sahilmulla.dev');
  if (!robots.includes(`Sitemap: ${origin}/sitemap.xml`)) errors.push('[robots.txt] Missing canonical Sitemap line');
}

// Validate sitemap.xml
const sitemapPath = path.join(root, 'sitemap.xml');
if (!fs.existsSync(sitemapPath)) errors.push('[sitemap.xml] Missing');
else {
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  if (xml.includes('sahilmulla.dev')) errors.push('[sitemap.xml] Contains stale domain sahilmulla.dev');
  const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  for (const loc of locs) {
    if (!loc.startsWith(origin)) errors.push(`[sitemap.xml] Non-canonical origin: ${loc}`);
    const rel = loc.slice(origin.length) || '/';
    if (!routeExists(rel)) errors.push(`[sitemap.xml] URL does not resolve locally: ${loc}`);
  }
  for (const canon of indexableCanonicals) {
    if (!locs.includes(canon)) warnings.push(`[sitemap.xml] Indexable canonical missing from sitemap: ${canon}`);
  }
}

// Validate vercel.json
const vercelPath = path.join(root, 'vercel.json');
if (!fs.existsSync(vercelPath)) warnings.push('[vercel.json] Missing');
else {
  try {
    JSON.parse(fs.readFileSync(vercelPath, 'utf8'));
  } catch (e) {
    errors.push(`[vercel.json] Invalid JSON: ${e.message}`);
  }
}

console.log(`Audited ${htmlFiles.length} HTML pages, ${indexableCanonicals.size} indexable canonicals.`);
if (warnings.length) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const w of warnings) console.log('  ⚠', w);
}
if (errors.length) {
  console.error(`\nErrors (${errors.length}):`);
  for (const e of errors) console.error('  ✗', e);
  process.exit(1);
}
console.log('\n✓ All SEO, schema, link, image, and config checks passed.');
