// Shared by /faq/ and the homepage, so the two can not drift apart.
export const faqs = [
  {
    question: 'Is Neukee available today?',
    answer: 'Not yet. Version 0.1.0, the repository scanner and its pull request checks, is in development and ships when it passes the quality gate. Everything beyond it is planned and open to early access.',
  },
  {
    question: 'What does Neukee check before an upgrade?',
    answer: 'Version 0.1.0 is being built to check Node.js runtime drift (.nvmrc, .node-version, engines, Volta, Dockerfiles and GitHub Actions), dependencies that build native code at install time (npm and pnpm lockfiles), and Next.js 16 changes. Every finding carries the file and line, the next step and the official source. Files it cannot parse are reported as diagnostics rather than skipped silently.',
  },
  {
    question: 'Does a scan upload my source code?',
    answer: 'No. The scanner makes no network calls and reads your files where they are. This website is hosted separately; see the Privacy page for site and email details.',
  },
  {
    question: 'Does Neukee install dependencies or run lifecycle scripts?',
    answer: 'No. It never runs the scanned project’s code, scripts or package manager. If your own CI runs a build or tests, isolate that untrusted-code job and restrict its credentials and network access.',
  },
  {
    question: 'Which migration targets are covered?',
    answer: 'Version 0.1.0 is built for Node.js runtime moves and Next.js 16. Code rules for Node.js 24 and 26, and other frameworks, are planned and open to early access.',
  },
  {
    question: 'Can Neukee prove an upgrade is safe?',
    answer: 'No tool can. A static scan shows what may break, with sources. Teams still need their own tests, a staged rollout, monitoring and a rollback plan.',
  },
  {
    question: 'How will behavior comparison work?',
    answer: 'It is planned, in early access: your own tests run on the old and new versions in isolation, on your infrastructure, and each difference is classified as expected, action required, unexpected or insufficient coverage.',
  },
  {
    question: 'Is the upgrade audit free?',
    answer: 'The 15-minute readiness call is free. Founding upgrade audits are a paid, written report that starts after version 0.1.0 ships; scope and price are confirmed by email before any work. Sending the form only opens an email draft in your own mail app.',
  },
  {
    question: 'What happens when I submit the upgrade audit form?',
    answer: 'This is a static website. The form checks its fields in your browser and opens a prefilled email draft addressed to venuuu.nyc@proton.me. Nothing is stored or sent until you review the draft and send it yourself.',
  },
  {
    question: 'How do I request early access?',
    answer: 'Use the contact page. It opens an email draft in your own client; nothing is sent until you send it, and there is no account.',
  },
  {
    question: 'Where should I report a security issue?',
    answer: 'Email venuuu.nyc@proton.me with “Security report” in the subject. Please do not include credentials, customer records, or production secrets. We will acknowledge receipt as soon as reasonably possible; the site does not promise a specific response-time SLA.',
  },
];
