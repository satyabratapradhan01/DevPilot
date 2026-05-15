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

export const PRICING_TIERS = [
  {
    name: 'Developer',
    price: '$0',
    description: 'Perfect for personal portfolios and experimental subdomains.',
    features: ['1 Site', 'Community Hosting', 'Full Code Access', 'Standard CDN'],
    cta: 'Build My Site',
  },
  {
    name: 'Professional',
    price: '$19',
    description: 'The preferred choice for freelancers and production-grade client sites.',
    features: ['Unlimited Sites', 'Custom Domains', 'White-labeling', 'Premium CDN', 'Priority Support'],
    cta: 'Start Pro',
    highlighted: true,
  },
  {
    name: 'Agency',
    price: 'Custom',
    description: 'Enterprise-grade site management and dedicated infrastructure.',
    features: ['SSO/SAML', 'Team Governance', 'Custom CI/CD Pipelines', '99.9% Sla', 'Account Manager'],
    cta: 'Contact Sales',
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
