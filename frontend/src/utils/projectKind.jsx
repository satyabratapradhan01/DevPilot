import {
  AppWindow,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ChartLine,
  ChefHat,
  CloudSun,
  Dumbbell,
  Gamepad2,
  GraduationCap,
  HeartPulse,
  LayoutDashboard,
  ListChecks,
  MessagesSquare,
  Music,
  Newspaper,
  NotebookPen,
  Plane,
  Rocket,
  Server,
  ShoppingBag,
  SquareKanban,
  Wallet,
} from 'lucide-react';

/**
 * Guesses what kind of app a project is from its title and prompt, so the
 * dashboard can show a fitting icon and color instead of a generic dot.
 * First match wins, so specific kinds come before broad ones.
 */
const KINDS = [
  { id: 'kanban', label: 'Task board', icon: SquareKanban, tint: '#2B5BFF', bg: '#E9EEFF', re: /kanban|trello|task board|sprint|scrum/ },
  { id: 'api', label: 'API', icon: Server, tint: '#17784F', bg: '#E3F5EC', re: /\b(api|rest|express|endpoint|backend|server|webhook|graphql|crud)\b/ },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, tint: '#6D4AFF', bg: '#EEE9FF', re: /dashboard|admin|analytics|metrics|kpi|status page|monitor/ },
  { id: 'landing', label: 'Website', icon: Rocket, tint: '#E3202D', bg: '#FFE9EA', re: /landing|homepage|website|saas|startup|marketing|agency/ },
  { id: 'recipe', label: 'Food', icon: ChefHat, tint: '#C2410C', bg: '#FFF0E5', re: /recipe|food|restaurant|menu|cafe|coffee|bakery|meal/ },
  { id: 'travel', label: 'Travel', icon: Plane, tint: '#0284C7', bg: '#E0F2FE', re: /travel|trip|flight|hotel|itinerary|tour/ },
  { id: 'finance', label: 'Finance', icon: Wallet, tint: '#0E7C66', bg: '#E1F4EF', re: /expense|budget|finance|invoice|wallet|bank|payment|stock|crypto|money/ },
  { id: 'shop', label: 'Store', icon: ShoppingBag, tint: '#C2410C', bg: '#FFEDE3', re: /\bshop\b|online store|storefront|e-?commerce|\bcart\b|marketplace|checkout/ },
  { id: 'chat', label: 'Chat', icon: MessagesSquare, tint: '#0369A1', bg: '#E0F2FE', re: /chat|messag|inbox|forum|comment|social/ },
  { id: 'notes', label: 'Notes', icon: NotebookPen, tint: '#A16207', bg: '#FEF6DC', re: /note|notion|journal|diary|wiki|markdown|docs?\b/ },
  { id: 'todo', label: 'To-do', icon: ListChecks, tint: '#2563EB', bg: '#E6EFFE', re: /todo|to-do|habit|checklist|planner|tracker|reminder/ },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays, tint: '#B42318', bg: '#FDECEC', re: /calendar|booking|schedul|appointment|reservation|event/ },
  { id: 'fitness', label: 'Fitness', icon: Dumbbell, tint: '#BE123C', bg: '#FFE4EA', re: /fitness|workout|gym|exercise|yoga/ },
  { id: 'health', label: 'Health', icon: HeartPulse, tint: '#DB2777', bg: '#FDE7F2', re: /health|medical|clinic|doctor|patient/ },
  { id: 'weather', label: 'Weather', icon: CloudSun, tint: '#0891B2', bg: '#E0F7FB', re: /weather|forecast|climate/ },
  { id: 'music', label: 'Music', icon: Music, tint: '#7C3AED', bg: '#F1E8FF', re: /music|playlist|spotify|podcast|audio|song/ },
  { id: 'game', label: 'Game', icon: Gamepad2, tint: '#9333EA', bg: '#F3E8FF', re: /game|snake|tetris|puzzle|quiz|chess|tic.?tac/ },
  { id: 'learn', label: 'Learning', icon: GraduationCap, tint: '#1D4ED8', bg: '#E5EDFF', re: /course|learn|lms|school|student|flashcard|study/ },
  { id: 'blog', label: 'Blog', icon: Newspaper, tint: '#44403C', bg: '#EFEDE7', re: /blog|news|article|magazine|newsletter/ },
  { id: 'portfolio', label: 'Portfolio', icon: BriefcaseBusiness, tint: '#334155', bg: '#EAEEF3', re: /portfolio|resume|cv\b|personal site|case stud/ },
  { id: 'books', label: 'Library', icon: BookOpen, tint: '#92400E', bg: '#FCEFDC', re: /book|library|reading/ },
  { id: 'realestate', label: 'Real estate', icon: Building2, tint: '#475569', bg: '#EDF0F4', re: /real estate|property|rent|apartment|housing/ },
  { id: 'chart', label: 'Charts', icon: ChartLine, tint: '#6D4AFF', bg: '#EEE9FF', re: /chart|graph|visuali[sz]/ },
];

const FALLBACK = { id: 'app', label: 'Web app', icon: AppWindow, tint: '#16130F', bg: '#EFEDE7' };

export function projectKind(project) {
  const text = `${project?.title ?? ''} ${project?.prompt ?? ''}`.toLowerCase();
  return KINDS.find((k) => k.re.test(text)) ?? FALLBACK;
}

export function ProjectGlyph({ project, size = 'md' }) {
  const kind = projectKind(project);
  const Icon = kind.icon;
  const box = { sm: 'w-6 h-6 rounded-[7px]', md: 'w-9 h-9 rounded-[10px]', lg: 'w-14 h-14 rounded-2xl' }[size];
  const ic = { sm: 'w-3.5 h-3.5', md: 'w-[18px] h-[18px]', lg: 'w-7 h-7' }[size];
  return (
    <span className={`${box} grid place-items-center shrink-0`} style={{ background: kind.bg, color: kind.tint }} aria-hidden>
      <Icon className={ic} strokeWidth={2} />
    </span>
  );
}
