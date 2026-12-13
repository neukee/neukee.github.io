import type { APIRoute } from 'astro';
import { isUnverified } from '../content-status.mjs';
import { GUARANTEES, LAYERS, NOT_NEUKEE, POSITIONING, STATUS_MEANING } from '../data/platform';
import { CONTACT_EMAIL, PROFILES } from '../site';

// A plain-text map of the site for AI assistants (llmstxt.org). Generated so the
// links follow the configured site URL and the status labels follow src/data/platform.ts;
// pages under technical review are left out.
const pages = [
  ['/', 'Home', 'The platform, its status and an illustrated example on an invented repository.'],
  ['/platform/', 'Platform', 'Every capability with its status label.'],
  ['/teams/', 'Teams', 'Fleet report, organization policy, audit evidence and early access.'],
  ['/security/', 'Security', 'Security boundaries: no network, no project execution, hostile-input handling.'],
  ['/trust/', 'Trust', 'What holds today and what every release has to pass.'],
  ['/faq/', 'FAQ', 'Direct answers about availability, scope, privacy and limits.'],
  ['/guides/', 'Upgrade guides', 'Node.js and Next.js upgrade guides.'],
  ['/guides/nextjs-15-to-16-upgrade-guide/', 'Next.js 16 upgrade guide', 'Every breaking change from Next.js 15 to 16, checked against the official guide, with a search to find each one in your code.'],
  ['/guides/node-22-to-26-breaking-changes/', 'Node.js 22 to 26 breaking changes', 'Every removal and new deprecation from Node.js 23 to 26, TLS security level 2, native module ABI, require(esm) and Corepack, checked against the official changelogs, with a search for each.'],
  ['/guides/node-22-eol-migration-checklist/', 'Node.js 22 end-of-life checklist', 'Node.js 22 reaches end of life on April 30, 2027: official support dates for 22, 24 and 26, target choice, audit and rollout.'],
  ['/guides/verify-ai-agent-prs-in-ci/', 'Verifying AI agent and Dependabot pull requests in CI', 'Baseline-versus-candidate behavior checks and safe GitHub Actions settings for untrusted pull requests.'],
  ['/blog/', 'Field Notes', 'Short essays on upgrade evidence.'],
  ['/blog/production-node-version-is-not-nvmrc/', 'Why production does not run the Node.js version in .nvmrc', 'Vercel, Heroku and DigitalOcean App Platform select Node.js from package.json engines.node; how version sources drift and how to check them.'],
  ['/blog/node-24-to-26-upgrade/', 'Upgrading Node.js 24 to 26 LTS', 'What changes between Node.js 24 and 26: removed APIs, Corepack no longer bundled, localStorage, native module ABI 147, module.register, with dates and searches.'],
  ['/blog/runtime-drift-is-a-deployment-problem/', 'Runtime drift is a deployment problem', 'Why one service can run several Node.js versions across version files, CI, Docker images and hosting, and how to find them.'],
  ['/blog/lockfiles-are-evidence-not-guarantees/', 'A lockfile is evidence, not a guarantee', 'What npm and pnpm lockfiles tell you about native modules and platform risk before an upgrade, and what they cannot.'],
  ['/blog/behavioral-diffs-for-automated-prs/', 'Automated pull requests need behavioral evidence', 'Reviewing dependency-bot and AI-agent pull requests with isolated baseline-versus-candidate comparisons.'],
  ['/about/', 'About', 'The mission and the platform vision.'],
  ['/contact/', 'Contact', 'Early access, upgrade audits and security reports.'],
] as const;

export const GET: APIRoute = ({ site }) => {
  const link = (path: string) => new URL(path, site).toString();
  const listed = pages.filter(([path]) => !isUnverified(path));
  const body = [
    '# Neukee',
    '',
    `> ${POSITIONING} Neukee is a local-first upgrade verification platform for Node.js and Next.js, in development.`,
    '',
    'Status: pre-release. Nothing is published on npm yet. The source repository is the authority on what is built: ' + PROFILES.github,
    '',
    '## Status labels',
    '',
    'Every capability carries one of two labels.',
    '',
    ...Object.entries(STATUS_MEANING).map(([status, meaning]) => `- ${status}: ${meaning}`),
    '',
    '## The platform',
    '',
    ...LAYERS.map((layer) => `- ${layer.name} (${layer.status}): ${layer.summary}`),
    '',
    '## What holds today for the scanner',
    '',
    ...GUARANTEES.map(([term, detail]) => `- ${term}: ${detail}`),
    '',
    '## What Neukee is not',
    '',
    ...NOT_NEUKEE.map(([term, detail]) => `- ${term}. ${detail}`),
    '',
    '## Pages',
    '',
    ...listed.map(([path, title, summary]) => `- [${title}](${link(path)}): ${summary}`),
    '',
    '## Contact',
    '',
    `- Email: ${CONTACT_EMAIL}`,
    `- GitHub: ${PROFILES.github}`,
    `- LinkedIn: ${PROFILES.linkedin}`,
    `- X: ${PROFILES.x}`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
