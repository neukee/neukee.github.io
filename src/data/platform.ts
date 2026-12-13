// The one list of what Neukee is and how far each part has got. Every page reads from here,
// so a label can only ever be changed in one place.
export type Status = 'v0.1.0' | 'Early access';
export type LayerId = 'scan' | 'verify' | 'watch' | 'fleet' | 'prove';

export interface Capability { name: string; problem: string; detail: string; status: Status }
export interface Layer {
  id: LayerId;
  name: string;
  status: Status;
  problem: string;
  summary: string;
  capabilities: Capability[];
}

export const POSITIONING = 'Evidence for every upgrade, before it reaches production.';
export const PROMISE = 'Neukee gives repeatable, sourced, local-first evidence about what may break in a real upgrade and whether observed behavior changed.';

export const STATUS_MEANING: Record<Status, string> = {
  'v0.1.0': 'Being built for the first release. In final development; it ships when it passes the quality gate. No date.',
  'Early access': 'Planned. You can request early access.',
};

// A row takes its layer's status unless it says otherwise.
type Row = [name: string, problem: string, detail: string, status?: Status];

const layer = (id: LayerId, name: string, status: Status, problem: string, summary: string, rows: Row[]): Layer => ({
  id, name, status, problem, summary,
  capabilities: rows.map(([rowName, rowProblem, detail, own = status]) => ({ name: rowName, problem: rowProblem, detail, status: own })),
});

export const LAYERS: Layer[] = [
  layer('scan', 'Scan', 'v0.1.0',
    'You can’t plan an upgrade you can’t see.',
    'Static analysis of your repository against the versions you are moving to.', [
      ['Runtime drift', 'One application quietly declares several Node.js versions.',
        'Reads .nvmrc, .node-version, engines, volta, Dockerfiles and GitHub Actions, then reports sources that disagree and versions past end-of-life.'],
      ['Native addons', 'A dependency compiles native code and fails on the new runtime.',
        'Reads npm and pnpm lockfiles for packages that build native code when they are installed.'],
      ['Next.js 16 rules', 'A removed or async API breaks a route after the version bump.',
        'Async cookies(), headers() and draftMode(); sync params and searchParams; middleware to proxy; custom webpack; removed config keys; next lint; parallel route default files; segment config under cacheComponents.'],
      ['Monorepo resolution', 'Each package in a monorepo can be on a different runtime.',
        'Resolves declarations package by package.'],
      ['Findings you can check', 'A warning without a source is just an opinion.',
        'Every finding says why it fired, the file, line and column, the next step and a link to the official source.'],
      ['Four report formats', 'Evidence has to fit the tools you already use.',
        'Terminal, Markdown, JSON with a versioned schema, and SARIF.'],
    ]),
  layer('verify', 'Verify every PR', 'v0.1.0',
    'One clean scan doesn’t stop the next pull request from undoing it.',
    'The same evidence on every pull request, inside your own CI.', [
      ['CI workflow', 'Checks that depend on someone remembering get skipped.',
        'A GitHub Actions workflow you copy into your repository runs the scan on every pull request.'],
      ['Code scanning upload', 'Findings get lost in build logs.',
        'Uploads SARIF to GitHub code scanning.'],
      ['Exit codes and fail levels', 'Teams disagree on what should block a merge.',
        'Choose with --fail-on which findings fail the job.'],
      ['Least privilege', 'A CI token with more rights than it needs is a liability.',
        'Permissions are granted only for the features you turn on.'],
      ['Packaged GitHub Action', 'Copied workflow files drift between repositories.',
        'One step in place of the copied workflow, with a job summary.', 'Early access'],
      ['One summary comment', 'Bot comments pile up and stop being read.',
        'One pull request comment, updated in place.', 'Early access'],
      ['Baselines', 'Old findings bury the new one.',
        'Accept known findings and fail only on new ones.', 'Early access'],
    ]),
  layer('watch', 'Watch continuously', 'Early access',
    'Upgrades keep arriving after the migration ends.',
    'Planned: independent checks on automated upgrades, and warnings before support runs out.', [
      ['Independent upgrade verification', 'The author of a change can’t be its own evidence.',
        'Verification of Dependabot, Renovate and AI-agent upgrade pull requests.'],
      ['Drift and end-of-life alerts', 'Support ends on a date nobody has in their calendar.',
        'Alerts before a runtime or dependency reaches end of life.'],
      ['More package managers and runtimes', 'Your repositories don’t all use one toolchain.',
        'Yarn, Bun, and code rules for Node.js 24 and 26.'],
      ['Deployment config', 'The platform can pick a different runtime than your laptop.',
        'Vercel, Netlify, Serverless and AWS SAM configuration.'],
      ['More frameworks and languages', 'Node.js and Next.js are only part of the stack.',
        'React, Vite, Express and Prisma, with other languages later.'],
    ]),
  layer('fleet', 'Fleet and Teams', 'Early access',
    'Leaders need one answer, not forty repository logs.',
    'Planned: upgrade readiness, policy and audit evidence across an organization.', [
      ['Fleet report', 'Nobody knows which repositories block the upgrade.',
        'One upgrade-readiness report across every repository.'],
      ['Organization policy', 'Every repository sets its own bar.',
        'Required targets, and which findings block merges.'],
      ['Audit evidence', 'Proving what was checked, and when, takes days.',
        'Dated, signed reports and historical comparison.'],
      ['Private catalogs', 'Internal libraries break too.',
        'Rule catalogs of your own.'],
      ['Self-hosted and offline', 'Source can’t leave your network.',
        'Runs on your infrastructure; nothing leaves the network.'],
    ]),
  layer('prove', 'Prove behavior', 'Early access',
    'Static checks pass and the application still behaves differently.',
    'Planned: your own tests on the old and new versions, with each difference classified.', [
      ['Old and new, side by side', 'A green build says nothing about changed behavior.',
        'Runs your tests on the old and new runtime and dependencies, in isolation.'],
      ['Classified differences', 'A raw diff leaves the judgement to whoever is on call.',
        'Each difference is expected, action required, unexpected or insufficient coverage.'],
      ['On your infrastructure', 'Behavior testing shouldn’t cost you your source.',
        'Code and tests stay where they are.'],
    ]),
];

export const byId = Object.fromEntries(LAYERS.map((item) => [item.id, item])) as Record<LayerId, Layer>;

export const interestLink = (id: LayerId) => `/contact/?interest=${id}#early-access`;

// True today: each of these is enforced by a test or by review in the scanner repository.
export const GUARANTEES = [
  ['No network', 'The scanner makes no fetch, socket or DNS calls. Its tests run with all three blocked.'],
  ['Read-only', 'It never runs the scanned project’s code, scripts or package manager.'],
  ['Nothing extra in reports', 'Repository-relative paths only, and no file contents beyond the line that locates a finding.'],
  ['Deterministic', 'The same repository produces the same output.'],
  ['Sourced rules', 'Every rule links its official source and ships with a fixture that must fire and one that must not.'],
] as const;

export const QUALITY_GATE = [
  'Precision and recall measured on real upgrade pull requests and published, misses included.',
  'Zero crashes or hangs on the validation set and on hostile inputs.',
  'Source parsing isolated, with time and memory limits.',
  'Every catalog entry traced to an official source.',
  'No absolute paths, secrets or file contents in reports.',
  'A clean install on Node.js 22, 24 and 26.',
];

export const NOT_NEUKEE = [
  ['Not an AI auto-fixer', 'It reports what may break. You, or your tools, make the change.'],
  ['Not a codemod service', 'It points at codemods where they exist and checks the result.'],
  ['Not a hosted scanner', 'Your source is never sent to us.'],
  ['Not a general vulnerability scanner', 'It answers one question: what does this upgrade break?'],
] as const;

export const COMPLEMENTS = 'Neukee is being built to work beside Dependabot, Renovate, codemods and coding agents, not to replace them: they propose the change, and Neukee gives you evidence about it.';
