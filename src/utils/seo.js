const DEFAULT_META = {
  title: 'TECHNEST — INNOVATE NOW | Websites, Custom Software & Digital Solutions',
  description:
    'TECHNEST is a creative technology and digital development studio building futuristic websites, custom management software, e-commerce stores, UI/UX systems, and digital designs.',
  robots: 'index, follow',
};

const ROUTE_META_MAP = [
  {
    match: (path) => path === '/',
    title: 'TECHNEST — INNOVATE NOW | Websites, Custom Software & Digital Solutions',
    description:
      'TECHNEST builds futuristic responsive websites, custom management software, e-commerce platforms, UI/UX systems, and digital brand visuals.',
    robots: 'index, follow',
  },
  {
    match: (path) => path === '/about',
    title: 'About TECHNEST | Mission, Vision & Digital Engineering',
    description:
      'Learn about TECHNEST — our mission, vision, technology capabilities, and digital innovation principles.',
    robots: 'index, follow',
  },
  {
    match: (path) => path === '/projects' || path.startsWith('/projects/'),
    title: 'Projects Portfolio | TECHNEST',
    description:
      'Explore TECHNEST web platforms, custom management systems, dashboards, e-commerce storefronts, and technology concepts.',
    robots: 'index, follow',
  },
  {
    match: (path) => path === '/websites',
    title: 'Websites Showcase | TECHNEST',
    description:
      'Browse responsive web platforms, business portals, and interactive websites engineered by TECHNEST.',
    robots: 'index, follow',
  },
  {
    match: (path) => path === '/posters',
    title: 'Posters & Graphic Designs | TECHNEST',
    description:
      'View campaign posters, visual branding, and futuristic graphic designs crafted by TECHNEST.',
    robots: 'index, follow',
  },
  {
    match: (path) => path === '/services',
    title: 'Digital Services | Website, Software & AI Solutions — TECHNEST',
    description:
      'Explore TECHNEST IT services including Website Development, Software Development, AI Solutions, UI/UX Design, and Custom Business Applications.',
    robots: 'index, follow',
  },
  {
    match: (path) => path === '/ai-studio',
    title: 'AI Studio | Project Assistant, Website Planner & Estimator — TECHNEST',
    description:
      'Explore TECHNEST AI Project Assistant, AI Website Planner, AI Design Assistant, AI Project Estimator, and AI Client Support.',
    robots: 'index, follow',
  },
  {
    match: (path) => path === '/order-project',
    title: 'Order Your Project | TECHNEST',
    description:
      'Submit your project requirements through TECHNEST’s multi-step Project Order Form for websites, custom software, and digital solutions.',
    robots: 'index, follow',
  },
  {
    match: (path) => path === '/contact',
    title: 'Contact TECHNEST | Email & WhatsApp Business',
    description:
      'Connect with TECHNEST via official email, WhatsApp Business, Instagram, or LinkedIn to discuss your digital project.',
    robots: 'index, follow',
  },
  {
    match: (path) =>
      path.startsWith('/admin') ||
      path === '/dashboard' ||
      path === '/login' ||
      path === '/register',
    title: 'Account & Portal | TECHNEST',
    description: 'Protected TECHNEST portal.',
    robots: 'noindex, nofollow',
  },
];

export function getSeoMetaForPath(pathname = '/') {
  const cleanPath = String(pathname || '/').split('?')[0];
  const matched = ROUTE_META_MAP.find((entry) => entry.match(cleanPath));
  return matched || DEFAULT_META;
}
