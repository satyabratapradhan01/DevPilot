export const NAV_ITEMS = [
  { label: 'Features', href: '#features' },
  { label: 'Product', href: '#product' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Changelog', href: '#' },
];

export const FEATURES = [
  {
    title: 'React-First Engine',
    description: 'Every site is built with highly optimized React components that you can export and own.',
    icon: 'Code2',
    category: 'Architecture',
  },
  {
    title: 'Git-Sync Flow',
    description: 'Automatically push changes to GitHub or GitLab. Your website is just another part of your repo.',
    icon: 'Github',
    category: 'Deployment',
  },
  {
    title: 'Atomic UI Primitives',
    description: 'Assemble layouts from a library of pre-architected, accessible Tailwind components.',
    icon: 'Layers',
    category: 'Design',
  },
  {
    title: 'Type-Safe Content',
    description: 'Integrated Headless CMS with full TypeScript support for your dynamic data structures.',
    icon: 'Database',
    category: 'Data',
  },
  {
    title: 'Edge Performance',
    description: 'Global CDN distribution with 100/100 Lighthouse scores guaranteed out of the box.',
    icon: 'Zap',
    category: 'Performance',
  },
  {
    title: 'Collaborative Coding',
    description: 'Pair program in real-time on layouts and logic with your entire engineering team.',
    icon: 'Users',
    category: 'Workflow',
  },
];

// ---------------------------------------------------------------------------
// Pricing (placeholder numbers: edit freely). Prices are in INR per month;
// `yearly` is the per-month price when billed yearly. Icon keys map to
// Phosphor icons in components/Pricing.jsx.
// ---------------------------------------------------------------------------
export const FREE_PLAN = {
  name: 'Free',
  tagline: 'Try DevPilot on your first projects.',
  sub: 'Need more? Upgrade any time, no lock-in.',
  cta: 'Start free',
  includes: [
    { icon: 'sparkle', strong: '30', text: 'generations / 30 days' },
    { icon: 'folder', strong: '3', text: 'active projects' },
    { icon: 'stack', strong: 'React + Node', text: 'templates' },
    { icon: 'play', text: 'Live in-browser preview' },
    { icon: 'code', text: 'Monaco code editor' },
    { icon: 'chat', text: 'Community support' },
  ],
};

export const PAID_PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    icon: 'plane',
    tagline: 'For students and solo makers.',
    monthly: 499,
    yearly: 399,
    cta: 'Get Starter',
    plusTitle: 'Everything in Free, plus:',
    features: [
      { icon: 'sparkle', strong: '300', text: 'generations / 30 days' },
      { icon: 'folder', strong: '15', text: 'active projects' },
      { icon: 'infinity', text: 'Auto-continuation for long outputs' },
      { icon: 'chat', text: 'Follow-up chat with full history' },
      { icon: 'lock', text: 'Private projects' },
      { icon: 'headset', text: 'Email support' },
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    icon: 'bolt',
    tagline: 'For freelancers shipping client work.',
    monthly: 1499,
    yearly: 1199,
    cta: 'Get Pro',
    highlighted: true,
    plusTitle: 'Everything in Starter, plus:',
    features: [
      { icon: 'sparkle', strong: '1,500', text: 'generations / 30 days' },
      { icon: 'folder', strong: 'Unlimited', text: 'projects' },
      { icon: 'rocket', text: 'Priority generation queue' },
      { icon: 'brain', text: 'Longer context for follow-ups' },
      { icon: 'swap', text: 'Automatic model fallback' },
      { icon: 'headset', text: 'Priority support · reply within 4 hours' },
    ],
  },
  {
    id: 'business',
    name: 'Business',
    icon: 'crown',
    tagline: 'For agencies and small teams.',
    monthly: 3999,
    yearly: 3199,
    cta: 'Get Business',
    plusTitle: 'Everything in Pro, plus:',
    features: [
      { icon: 'sparkle', strong: '5,000', text: 'generations / 30 days' },
      { icon: 'users', strong: '10', text: 'team seats' },
      { icon: 'stack', text: 'Shared team workspaces' },
      { icon: 'chart', text: 'Usage analytics' },
      { icon: 'shield', text: 'Roles and permissions' },
    ],
  },
];

export const ENTERPRISE_PLAN = {
  name: 'Enterprise',
  tagline: 'Rolling DevPilot out across a company or campus?',
  cta: 'Talk to sales',
  includes: [
    { icon: 'sliders', strong: 'Custom', text: 'generation limits' },
    { icon: 'users', strong: 'Unlimited', text: 'team seats' },
    { icon: 'stack', text: 'Many workspaces under one account' },
    { icon: 'layers', text: 'Everything in Business' },
    { icon: 'headset', text: 'Dedicated support' },
    { icon: 'receipt', text: 'A price quoted for your volume' },
  ],
  note: 'Enterprise gets custom limits, SSO, unlimited seats and a price quoted for your volume.',
};

// Comparison table: values per column [Free, Starter, Pro, Business, Enterprise].
// true = included, false = not included, string = shown as text.
export const PLAN_COMPARISON = [
  {
    group: 'Limits',
    rows: [
      { label: 'Generations / 30 days', values: ['30', '300', '1,500', '5,000', 'Custom'] },
      { label: 'Active projects', values: ['3', '15', 'Unlimited', 'Unlimited', 'Custom'] },
      { label: 'Team seats', values: ['1', '1', '1', '10', 'Unlimited'] },
      { label: 'Workspaces', values: ['1', '1', '3', '10', 'Custom'] },
    ],
  },
  {
    group: 'Features',
    rows: [
      { label: 'React and Node templates', values: [true, true, true, true, true] },
      { label: 'Live in-browser preview', values: [true, true, true, true, true] },
      { label: 'Monaco code editor', values: [true, true, true, true, true] },
      { label: 'Auto-continuation', values: [false, true, true, true, true] },
      { label: 'Private projects', values: [false, true, true, true, true] },
      { label: 'Priority generation queue', values: [false, false, true, true, true] },
      { label: 'Shared team workspaces', values: [false, false, false, true, true] },
      { label: 'Roles and permissions', values: [false, false, false, true, true] },
      { label: 'SSO', values: [false, false, false, false, true] },
    ],
  },
  {
    group: 'Support',
    rows: [
      { label: 'Support', values: ['Community', 'Email', 'Priority', 'Priority', 'Dedicated'] },
    ],
  },
];

export const TESTIMONIALS = [
  {
    name: 'Sarah Chen',
    role: 'Lead Frontend Engineer',
    company: 'Linear',
    content: "DevPilot completely changed our development velocity. We went from Figma to production-ready React code in a single afternoon.",
    avatar: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=100&h=100&fit=crop',
  },
  {
    name: 'Marcus Thorne',
    role: 'CTO',
    company: 'Vercel',
    content: "The clean code output is what sold us. It's not just a site builder; it's a code-first engineering tool that understands how developers think.",
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
  },
  {
    name: 'Elena Rodriguez',
    role: 'Fullstack Designer',
    company: 'Stripe',
    content: "I've tried every 'low-code' tool out there. DevPilot is the first one that actual engineers don't hate using. It's brilliant.",
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
  }
];

export const STATS = [
  { label: 'Sites Built', value: '12', suffix: 'k+' },
  { label: 'Uptime', value: '99.99', suffix: '%' },
  { label: 'Build Time', value: '140', suffix: 'ms' },
  { label: 'Countries', value: '85', suffix: '+' },
];
