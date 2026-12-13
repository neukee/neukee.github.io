// One invented repository, used by the hero and by the scroll sample. Nothing here is real scan
// output: it illustrates what a v0.1.0 scan is being built to report.
export type Tone = 'runtime' | 'lockfile' | 'framework';

export interface Node { label: string; flagged?: boolean; branch?: boolean }
export interface CodeLine { n: number; text: string; mark?: 'add' | 'remove' | 'hot' }
export interface Finding {
  id: Tone;
  title: string;
  summary: string;
  code: string;
  severity: 'action required' | 'warning';
  file: string;
  message: string;
  fix: string;
  source: { label: string; href: string };
  nodes: Node[];
  lines: CodeLine[];
}

export const FINDINGS: Finding[] = [
  {
    id: 'runtime',
    title: 'Runtime',
    summary: 'Dockerfile on Node 20, .nvmrc on 24',
    code: 'runtime/sources-disagree',
    severity: 'warning',
    file: 'Dockerfile',
    message: '.nvmrc targets Node 24, but the image is built from node:20-alpine.',
    fix: 'Make every pin agree on one major version.',
    source: { label: 'npm: engines', href: 'https://docs.npmjs.com/cli/v10/configuring-npm/package-json#engines' },
    nodes: [{ label: '.nvmrc' }, { label: 'engines', branch: true }, { label: 'ci.yml' }, { label: 'Dockerfile', flagged: true }],
    lines: [
      { n: 1, text: 'FROM node:20-alpine', mark: 'remove' },
      { n: 1, text: 'FROM node:24-alpine', mark: 'add' },
      { n: 2, text: 'WORKDIR /app' },
      { n: 3, text: 'COPY package.json pnpm-lock.yaml ./' },
      { n: 4, text: 'RUN corepack enable && pnpm install --frozen-lockfile' },
      { n: 5, text: 'COPY . .' },
      { n: 6, text: 'RUN pnpm build' },
    ],
  },
  {
    id: 'lockfile',
    title: 'Native addon',
    summary: 'canvas@2.11.2 builds native code',
    code: 'native/install-script',
    severity: 'warning',
    file: 'pnpm-lock.yaml',
    message: 'canvas@2.11.2 compiles native code at install time. Its build has to work on the new Node.js ABI.',
    fix: 'Check for a prebuilt binary, or rebuild for the target version.',
    source: { label: 'Node.js: Node-API and ABI', href: 'https://nodejs.org/api/n-api.html' },
    nodes: [{ label: 'pnpm-lock.yaml' }, { label: 'react peers', branch: true }, { label: 'canvas@2.11.2', flagged: true }],
    lines: [
      { n: 812, text: 'canvas@2.11.2:', mark: 'hot' },
      { n: 813, text: '  resolution: {integrity: sha512-…}' },
      { n: 814, text: "  engines: {node: '>=6'}" },
      { n: 815, text: '  requiresBuild: true', mark: 'hot' },
      { n: 816, text: '  dependencies:' },
      { n: 817, text: "    '@mapbox/node-pre-gyp': 1.0.11" },
      { n: 818, text: '    nan: 2.18.0' },
    ],
  },
  {
    id: 'framework',
    title: 'Next.js 16',
    summary: 'cookies() is read synchronously',
    code: 'next16/sync-request-apis',
    severity: 'action required',
    file: 'src/app/dashboard/page.tsx',
    message: 'cookies() is read synchronously. Next.js 16 only allows the async form.',
    fix: 'Await cookies() and make the component async.',
    source: { label: 'Next.js 16 upgrade guide', href: 'https://nextjs.org/docs/app/guides/upgrading/version-16#async-request-apis-breaking-change' },
    nodes: [{ label: 'next.config' }, { label: 'layout.tsx', branch: true }, { label: 'page.tsx', flagged: true }],
    lines: [
      { n: 11, text: "import { cookies } from 'next/headers';" },
      { n: 12, text: '' },
      { n: 13, text: 'export default function Page() {', mark: 'remove' },
      { n: 13, text: 'export default async function Page() {', mark: 'add' },
      { n: 14, text: "  const session = cookies().get('session');", mark: 'remove' },
      { n: 14, text: "  const session = (await cookies()).get('session');", mark: 'add' },
      { n: 15, text: '  return <Overview user={session?.value} />;' },
      { n: 16, text: '}' },
    ],
  },
];
