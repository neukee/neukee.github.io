// Checks over the built site. Run `npm run build` first, then `npm test`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist', import.meta.url));

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]);
}

assert.ok(existsSync(dist), 'dist/ is missing: run `npm run build` first');
const files = walk(dist);
const pages = new Map(files.filter((f) => f.endsWith('.html') && !/[\\/]google[0-9a-f]+\.html$/.test(f)).map((f) => [
  '/' + relative(dist, f).replace(/index\.html$/, ''),
  readFileSync(f, 'utf8'),
]));
const css = files.filter((f) => f.endsWith('.css')).map((f) => readFileSync(f, 'utf8')).join('\n');
const home = pages.get('/');
const textOf = (html) => html.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

test('homepage headline states the value proposition', () => {
  const h1 = home.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  assert.ok(h1, 'no h1');
  assert.equal(textOf(h1[1]), 'Evidence for every upgrade, before it reaches production.');
});

test('calls go to the given number, shown as text', () => {
  for (const path of ['/', '/contact/']) {
    assert.ok(pages.get(path).includes('href="tel:+919342055854"'), `${path} has no tel link`);
    assert.ok(textOf(pages.get(path)).includes('+91 93420 55854'), `${path} does not show the number`);
  }
});

// The five layers and their status, straight from the positioning brief.
const layers = [['scan', 'v0.1.0'], ['verify', 'v0.1.0'], ['watch', 'Early access'], ['fleet', 'Early access'], ['prove', 'Early access']];
const block = (html, attribute) => html.match(new RegExp(`<section[^>]*${attribute}[\\s\\S]*?</section>`))?.[0];

// Pull request extras the scanner's plan does not ship at launch.
const later = ['Packaged GitHub Action', 'One summary comment', 'Baselines'];

test('every capability on /platform/ carries its layer status, except the three that come later', () => {
  for (const [id, status] of layers) {
    const section = block(pages.get('/platform/') ?? '', `id="${id}"`);
    assert.ok(section, `no section for ${id}`);
    const items = [...section.matchAll(/<li[\s\S]*?<\/li>/g)].map(([item]) => ({
      name: textOf(item.match(/<h3[^>]*>([\s\S]*?)<span class="status-pill"/)[1]),
      label: item.match(/data-status="([^"]+)"/)?.[1],
    }));
    assert.ok(items.length > 1, `${id}: capabilities are not labelled`);
    for (const { name, label } of items) assert.equal(label, later.includes(name) ? 'Early access' : status, `${id}: ${name}`);
    if (id !== 'verify') continue;
    for (const name of [...later, 'CI workflow']) assert.ok(items.some((item) => item.name === name), `verify lacks ${name}`);
    assert.match(textOf(section), /Request early access/, 'no way to ask for the later items');
  }
});

test('the homepage does not present the later pull request extras as part of v0.1.0', () => {
  const verify = block(home, 'data-layer="verify"');
  const planned = verify.match(/<p class="later"[\s\S]*?<\/p>/)?.[0];
  assert.ok(planned, 'no line for what comes later');
  assert.match(planned, /data-status="Early access"/);
  assert.match(textOf(planned), /Request early access/);
  assert.doesNotMatch(textOf(verify.replace(planned, '')), /summary comment|baseline|packaged/i);
  assert.doesNotMatch(textOf(home), /A summary comment/);
});

test('planned layers show no working output and only ask for early access', () => {
  for (const [id] of layers.filter(([, status]) => status === 'Early access')) {
    for (const path of ['/platform/', '/']) {
      const section = block(pages.get(path) ?? '', `data-layer="${id}"`);
      assert.ok(section, `${path} has no block for ${id}`);
      assert.doesNotMatch(section, /✓|<pre|<code|type="checkbox"/, `${path} ${id} looks like it works`);
      assert.match(textOf(section), /Request early access/, `${path} ${id} has no request link`);
    }
  }
});

test('nothing unreleased is presented as runnable or shipped', () => {
  for (const [path, html] of pages) {
    assert.doesNotMatch(html, /npx\s+(--offline\s+)?neukee|December 8, 2026|chk_09a1|BEHAVIOR_DIFF/, path);
    assert.doesNotMatch(html, /<form[^>]*\s(action|method)=/i, `${path} has a form that posts`);
  }
  for (const [path, html] of pages) assert.doesNotMatch(textOf(html), /Neukee (verifies|scans|detects|watches|proves|monitors)\b/, `${path} says it works today`);
  assert.match(textOf(home), /invented/i);
  assert.match(textOf(home), /in development/i);
});

test('every page offers early access from the header, to the contact page', () => {
  for (const [path, html] of pages) {
    const header = html.match(/<header class="site-head"[\s\S]*?<\/header>/)?.[0] ?? '';
    assert.match(header, /href="\/contact\/[^"]*"[^>]*>[\s\S]*?Request early access/, path);
  }
});

test('teams page shows no prices, and structured data claims no offers or reviews', () => {
  assert.ok(pages.has('/teams/'), 'no /teams/ page');
  assert.doesNotMatch(textOf(pages.get('/teams/')), /[$€£₹]\s?\d|per (month|seat|user)|pricing/i);
  for (const [path, html] of pages) assert.doesNotMatch(html, /"(offers|aggregateRating|review)"/, path);
});

test('no third-party font requests, placeholder booking link or dark-only image blending', () => {
  for (const [path, html] of pages) {
    assert.doesNotMatch(html, /fonts\.(googleapis|gstatic)\.com/, `${path} requests Google Fonts`);
    assert.doesNotMatch(html, /cal\.com/, `${path} links to cal.com`);
    assert.doesNotMatch(html, /mix-blend-screen/, `${path} relies on a dark background`);
  }
  assert.doesNotMatch(css, /url\(["']?https?:/, 'a stylesheet loads a remote file');
});

test('every internal link and anchor resolves', () => {
  const broken = [];
  for (const [path, html] of pages) {
    for (const [, href] of html.matchAll(/\shref="((?:\/|#)[^"]*)"/g)) {
      const [target, hash] = href.split('#');
      const clean = (target.split('?')[0] || path);
      const page = pages.get(clean) ?? pages.get(clean.replace(/\/?$/, '/'));
      if (!page && !existsSync(join(dist, clean))) broken.push(`${path} -> ${href}`);
      else if (hash && page && !page.includes(`id="${hash}"`)) broken.push(`${path} -> ${href}`);
    }
  }
  assert.deepEqual([...new Set(broken)], []);
});

test('llms.txt describes the platform and its two status labels', () => {
  const llms = readFileSync(join(dist, 'llms.txt'), 'utf8');
  assert.match(llms, /Evidence for every upgrade/);
  assert.match(llms, /early access/i);
  assert.match(llms, /v0\.1\.0/);
  assert.doesNotMatch(llms, /npx\s+(--offline\s+)?neukee/);
});

test('anchors that were already public still land on the homepage', () => {
  for (const id of ['checks', 'how-it-works', 'process', 'upgrade-audit', 'ci-engine', 'fleet-audit']) {
    assert.ok(home.includes(`id="${id}"`), `/#${id} goes nowhere`);
  }
});

test('the upgrade audit offer is still on the contact page, with no launch date', () => {
  const audit = block(pages.get('/contact/'), 'id="upgrade-audit"');
  assert.ok(audit, 'no audit section');
  assert.match(textOf(audit), /after version 0\.1\.0 ships\./);
});

test('the audit form sends nothing when scripts are off', () => {
  const audit = block(pages.get('/contact/'), 'id="upgrade-audit"');
  assert.match(audit, /<button[^>]*type="submit"[^>]*\sdisabled/, 'its fields would end up in the page address');
});
