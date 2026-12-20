import type { Area } from './skills'

/**
 * PROJECTS — one object per project, shown in this order everywhere.
 *
 * - `slug`: the URL, e.g. /work/clearpath-onboarding. Keep it unique and lowercase.
 * - `area`: category used to filter projects on /work (see `skillAreas` in skills.ts).
 * - `image`: a screenshot file name in public/images/projects/, e.g. 'clearpath.png'.
 *   Leave it undefined to show a placeholder tile.
 * - `video`: a short looping clip in public/videos/projects/, e.g. 'clearpath.mp4' (MP4/WebM,
 *   muted, under ~10 s). It plays on the project's own page; cards keep the still `image`.
 * - `tools`: skill names from skills.ts that this project used.
 * - `featured`: the first `featuredCount` projects (in profile.ts) appear on Home.
 *
 * PLACEHOLDERS: every project, date, role, and number below is fictional.
 */
export type Project = {
  slug: string
  area: Area
  title: string
  summary: string
  year: string
  /** When it shipped, 'YYYY-MM'. Places the project on the Experience timeline. */
  date: string
  role: string
  tags: string[]
  tools: string[]
  image?: string
  imageAlt?: string
  video?: string
  /** ON STANDBY: Live demo / GitHub buttons. Not shown yet — will be wired up once real projects are added. */
  links?: { demo?: string; github?: string }
  metrics: { value: string; label: string }[]
  xyz: { accomplished: string; measuredBy: string; byDoing: string }
  caseStudy: { problem: string; actions: string[]; outcome: string }
  faq: { question: string; answer: string }[]
}

export const projects: Project[] = [
  {
    slug: 'clearpath-onboarding',
    area: 'frontend',
    // image: 'clearpath-onboarding.png',
    title: 'Clearpath Onboarding',
    summary: 'Raised signup completion by 36% by replacing a sprawling setup flow with three clear steps.',
    year: '2025',
    date: '2025-03',
    role: 'Full-stack contributor',
    tags: ['Onboarding', 'TypeScript'],
    tools: ['TypeScript', 'React', 'PostgreSQL'],
    metrics: [{ value: '+36%', label: 'Signup completion' }, { value: '−20%', label: 'Time to first value' }],
    xyz: {
      accomplished: 'Improved onboarding',
      measuredBy: '36% higher signup completion',
      byDoing: 'replacing seven setup screens with three essential steps',
    },
    caseStudy: {
      problem: 'New users faced seven setup screens before they could try the product. Most could not tell which choices mattered or whether they could change them later.',
      actions: [
        'Mapped the first session and interviewed people who left during setup.',
        'Moved optional configuration out of signup and tested a three-step prototype.',
        'Defined completion and time-to-first-value metrics with the team before release.',
      ],
      outcome: 'In the fictional release, signup completion increased by 36% and time to first value fell by 20%.',
    },
    faq: [
      { question: 'What was the main engineering trade-off?', answer: 'Keeping the setup state on the server took more work up front but made it possible to save progress across devices.' },
      { question: 'What would come next?', answer: 'Test the new flow with keyboard-only users and check completion against the same baseline.' },
    ],
  },
  {
    slug: 'signal-dashboard',
    area: 'frontend',
    // image: 'signal-dashboard.png',
    title: 'Signal Dashboard',
    summary: 'Cut weekly reporting time by 42% by bringing operational alerts and sources into one view.',
    year: '2024',
    date: '2024-11',
    role: 'Frontend contributor',
    tags: ['Dashboards', 'Data visualization'],
    tools: ['TypeScript', 'React', 'SQL'],
    metrics: [{ value: '−42%', label: 'Reporting time' }, { value: '+18%', label: 'Issues caught early' }],
    xyz: {
      accomplished: 'Made weekly reporting faster',
      measuredBy: 'a 42% reduction in reporting time',
      byDoing: 'consolidating alerts and their sources in one dashboard',
    },
    caseStudy: {
      problem: 'Operations teams pieced together status reports from multiple exports and spreadsheets, often overlooking changes between reporting cycles.',
      actions: [
        'Shadowed reporting sessions to learn which metrics actually drove decisions.',
        'Grouped signals by urgency and showed the underlying source next to each one.',
        'Tested the prototype against the existing reporting workflow.',
      ],
      outcome: 'In the fictional pilot, weekly reporting took 42% less time and teams caught 18% more issues early.',
    },
    faq: [
      { question: 'Where did the data come from?', answer: 'The prototype combined three sample exports. It kept source labels and timestamps beside every alert so operators could verify it.' },
      { question: 'Why not build real-time streaming?', answer: 'A scheduled refresh covered the reporting workflow. Live updates would have added complexity without helping the pilot answer its main question.' },
    ],
  },
  {
    slug: 'index-library',
    area: 'backend',
    // image: 'index-library.png',
    title: 'Index Library',
    summary: 'Improved first-search success by 28% with clearer categories and a more useful results page.',
    year: '2024',
    date: '2024-05',
    role: 'Search prototype developer',
    tags: ['Search', 'Information architecture'],
    tools: ['Python', 'FastAPI', 'PostgreSQL'],
    metrics: [{ value: '+28%', label: 'First-search success' }, { value: '−31%', label: 'Repeat searches' }],
    xyz: {
      accomplished: 'Made library resources easier to find',
      measuredBy: 'a 28% increase in first-search success',
      byDoing: 'using clearer categories and adding useful details to search results',
    },
    caseStudy: {
      problem: 'A resource library used internal team names as categories, so visitors often searched more than once for an item they knew existed.',
      actions: [
        'Used common search queries to draft a vocabulary for card sorting.',
        'Validated labels with a tree test and surfaced useful details on result cards.',
        'Compared first-search success against the existing library.',
      ],
      outcome: 'In the fictional usability study, first-search success rose by 28% and repeat searches fell by 31%.',
    },
    faq: [
      { question: 'Did this need AI-powered search?', answer: 'No. The main issue was inconsistent labels. A controlled vocabulary and keyword search made a useful baseline.' },
      { question: 'How was success measured?', answer: 'Participants tried to find a known item without changing their first query. The numbers are illustrative, not from a real study.' },
    ],
  },
  {
    slug: 'relay-handoffs',
    area: 'backend',
    // image: 'relay-handoffs.png',
    title: 'Relay Handoffs',
    summary: 'Reduced missed handoffs by 24% by showing who owned each request and what needed to happen next.',
    year: '2023',
    date: '2023-10',
    role: 'Full-stack contributor',
    tags: ['Workflow', 'State modeling'],
    tools: ['Python', 'FastAPI', 'PostgreSQL', 'Docker'],
    metrics: [{ value: '−24%', label: 'Missed handoffs' }, { value: '−16%', label: 'Resolution time' }],
    xyz: {
      accomplished: 'Improved request handoffs',
      measuredBy: '24% fewer missed handoffs',
      byDoing: 'showing a named owner and next action for every pending request',
    },
    caseStudy: {
      problem: 'Requests passed between support and operations in chat threads, leaving the next action and its owner unclear.',
      actions: [
        'Collected examples of stalled handoffs and identified common gaps.',
        'Prototyped a dedicated next-action field with an explicit owner.',
        'Piloted the workflow with two teams and reviewed unresolved requests each week.',
      ],
      outcome: 'In the fictional pilot, missed handoffs fell by 24% and average resolution time dropped by 16%.',
    },
    faq: [
      { question: 'How did you model ownership?', answer: 'Each pending request had one owner and one next action. Reassignment created a new event without losing the history.' },
      { question: 'What was intentionally out of scope?', answer: 'Notifications stayed in the existing channel. The prototype only tested whether clearer ownership reduced missed handoffs.' },
    ],
  },
  {
    slug: 'common-components',
    area: 'frontend',
    // image: 'common-components.png',
    title: 'Common Components',
    summary: 'Halved the time needed to prototype recurring screens by making reliable patterns easier to find.',
    year: '2023',
    date: '2023-04',
    role: 'Frontend contributor',
    tags: ['Components', 'Documentation'],
    tools: ['TypeScript', 'React'],
    metrics: [{ value: '−50%', label: 'Prototyping time' }, { value: '+32%', label: 'Component reuse' }],
    xyz: {
      accomplished: 'Made recurring screens faster to prototype',
      measuredBy: 'a 50% reduction in prototyping time',
      byDoing: 'cataloging and documenting reusable interface patterns',
    },
    caseStudy: {
      problem: 'Several teams maintained slightly different versions of the same screens, making prototyping slow and product behavior inconsistent.',
      actions: [
        'Audited recurring screens and prioritized patterns by usage.',
        'Documented the default, error, and empty states for the first set of components.',
        'Asked teams to prototype a familiar flow with the new library and recorded their feedback.',
      ],
      outcome: 'In the fictional comparison, teams prototyped recurring screens in half the time and component reuse rose by 32%.',
    },
    faq: [
      { question: 'What made a pattern worth sharing?', answer: 'It had to recur in at least two workflows and have similar behavior, not just a similar appearance.' },
      { question: 'How did you handle accessibility?', answer: 'The sample library specified keyboard behavior and focus styles alongside its visible states.' },
    ],
  },
]
