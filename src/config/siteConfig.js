import { OFFICIAL_CONTACT } from './contactConfig';

export const BRAND_CONFIG = {
  name: OFFICIAL_CONTACT.brand,
  tagline: OFFICIAL_CONTACT.tagline,
  concept: OFFICIAL_CONTACT.concept,
  introHeadline: 'WELCOME TO TECHNEST',
  introSubheadline: 'INNOVATE NOW. CREATE THE FUTURE.',
  heroHeadline: 'Engineering Digital Systems That Scale.',
  // Official uploaded logo stored unmodified in /public/images/technest-logo.jpg
  logoPath: '/images/technest-logo.jpg',
};

export const CORE_SERVICES_HIGHLIGHT = [
  {
    id: 'core-website-dev',
    serviceTitle: 'Website Development',
    title: 'Website Development',
    eyebrow: 'Web Engineering',
    illustration: 'web-platform',
    summary:
      'High-speed corporate, startup, and product websites engineered with semantic React architecture, responsive grids, and search-ready structure.',
    capabilities: ['SEO-Ready Structure', 'Multi-Device Ergonomics', 'Clean Component Systems'],
  },
  {
    id: 'core-software-dev',
    serviceTitle: 'Custom Software Development',
    title: 'Software Development',
    eyebrow: 'Systems Architecture',
    illustration: 'software-erp',
    summary:
      'Structured operational software including attendance, billing, inventory, and institutional management portals backed by relational schemas.',
    capabilities: ['Role-Based Access', 'PostgreSQL Data Modeling', 'Reporting & Exports'],
  },
  {
    id: 'core-ai-solutions',
    serviceTitle: 'AI Integration Services',
    title: 'AI Solutions',
    eyebrow: 'Applied AI',
    illustration: 'ai-pipeline',
    summary:
      'Server-side LLM assistants, multilingual voice interfaces, and automated project estimation workflows with strict API key isolation.',
    capabilities: ['Voice & Chat Pipelines', 'Serverless Edge Gateways', 'Usage & Rate Controls'],
  },
  {
    id: 'core-ui-ux',
    serviceTitle: 'UI/UX Design',
    title: 'UI/UX Design',
    eyebrow: 'Product Design',
    illustration: 'design-system',
    summary:
      'Structured wireframes, enterprise design systems, interactive prototypes, and accessible user flows crafted for visual clarity.',
    capabilities: ['Component Tokens', 'Interactive Prototypes', 'WCAG Contrast Standards'],
  },
  {
    id: 'core-business-apps',
    serviceTitle: 'Custom Software Development',
    title: 'Custom Business Applications',
    eyebrow: 'Workflow Automation',
    illustration: 'business-crm',
    summary:
      'Tailored internal tools, POS billing systems, and multi-step client intake workflows designed around exact business rules.',
    capabilities: ['Custom Order Workflows', 'Automated Notifications', 'Admin Operations Hub'],
  },
  {
    id: 'core-responsive-web',
    serviceTitle: 'Website Development',
    title: 'Responsive Web Applications',
    eyebrow: 'Cross-Device UI',
    illustration: 'responsive-grid',
    summary:
      'Single-page web applications calibrated seamlessly across mobile phones, tablets, laptops, and high-DPI desktop monitors.',
    capabilities: ['Touch-First Controls', 'Code-Split Performance', 'Graceful Error Recovery'],
  },
];

export { OFFICIAL_CONTACT };

export const SERVICES_LIST = [
  {
    id: 'website-development',
    iconName: 'Globe',
    title: 'Website Development',
    shortTag: 'Web Architecture',
    description:
      'Custom responsive business, portfolio, and corporate websites built for speed, clarity, and mobile usability.',
    deliverables: ['Responsive Mobile & Desktop UI', 'Clean SEO-friendly code', 'Fast page loading'],
    details:
      'We engineer modern responsive websites using React, Tailwind CSS, and clean semantic architecture—tailored for startups, educators, clinics, restaurants, and enterprises.',
  },
  {
    id: 'ecommerce-development',
    iconName: 'ShoppingCart',
    title: 'E-commerce Development',
    shortTag: 'Online Storefronts',
    description:
      'Scalable online stores with product catalogs, category filters, shopping carts, and enquiry or checkout flows.',
    deliverables: ['Product catalog & filters', 'Cart & order workflow', 'Admin inventory management'],
    details:
      'Launch a modern digital storefront designed for smooth product discovery, mobile shopping, and integrated WhatsApp or backend order tracking.',
  },
  {
    id: 'mobile-app-development',
    iconName: 'Smartphone',
    title: 'Mobile App Development',
    shortTag: 'Android & iOS',
    description:
      'Cross-platform mobile apps and progressive web applications engineered for smooth touch ergonomics.',
    deliverables: ['Android / iOS ready builds', 'Offline & push-ready flows', 'Modern mobile UI'],
    details:
      'From productivity companions to customer portals, we design and build mobile applications optimized for Android and iPhone screens.',
  },
  {
    id: 'custom-software-development',
    iconName: 'Cpu',
    title: 'Custom Software Development',
    shortTag: 'Tailored Systems',
    description:
      'Bespoke web software, executive dashboards, and workflow automation built around your exact operations.',
    deliverables: ['Role-based access control', 'Database & API design', 'Analytics & reporting'],
    details:
      'When off-the-shelf tools do not fit, we architect full-stack custom software with secure authentication, structured databases, and admin dashboards.',
  },
  {
    id: 'ui-ux-design',
    iconName: 'Layout',
    title: 'UI/UX Design',
    shortTag: 'Experience Design',
    description:
      'Intuitive wireframes, interactive prototypes, and futuristic dark or light design systems crafted for clarity.',
    deliverables: ['User flows & wireframes', 'Component design system', 'Interactive prototypes'],
    details:
      'Every interface is structured around clear visual hierarchy, accessible typography, and smooth user journeys across every screen size.',
  },
  {
    id: 'graphic-design',
    iconName: 'Image',
    title: 'Graphic Design',
    shortTag: 'Visual Assets',
    description:
      'High-impact digital posters, event banners, promotional flyers, and marketing visuals aligned with your brand.',
    deliverables: ['Event & launch posters', 'Social creative packs', 'High-resolution exports'],
    details:
      'Stand out online and offline with custom posters, product launch banners, and campaign creatives designed to match your brand identity.',
  },
  {
    id: 'logo-design-branding',
    iconName: 'Sparkles',
    title: 'Logo Design & Branding',
    shortTag: 'Brand Identity',
    description:
      'Distinctive brand identities, colour palettes, typography guidelines, and cohesive visual brand kits.',
    deliverables: ['Brand identity guidelines', 'Color & typography system', 'Social & web brand kit'],
    details:
      'We help new ventures and growing brands establish a memorable, consistent visual identity across websites, social media, and print.',
  },
  {
    id: 'seo-optimization',
    iconName: 'Search',
    title: 'SEO Optimization',
    shortTag: 'Search Visibility',
    description:
      'Technical SEO, metadata structuring, semantic headings, and Core Web Vitals optimization for higher visibility.',
    deliverables: ['On-page metadata & schema', 'Performance tuning', 'Mobile indexing readiness'],
    details:
      'Improve organic discoverability with clean URL structures, fast rendering, accessible alt attributes, and search-engine-ready page architecture.',
  },
  {
    id: 'social-media-marketing',
    iconName: 'Share2',
    title: 'Social Media Marketing',
    shortTag: 'Audience Growth',
    description:
      'Consistent visual campaigns, reel & post creatives, and growth strategies tailored for Instagram and LinkedIn.',
    deliverables: ['Content calendar & creatives', 'Campaign visual design', 'Engagement optimization'],
    details:
      'Build authentic brand presence on Instagram, LinkedIn, and social platforms with targeted creatives and clear messaging.',
  },
  {
    id: 'digital-marketing',
    iconName: 'TrendingUp',
    title: 'Digital Marketing',
    shortTag: 'Lead Generation',
    description:
      'Conversion-focused landing pages, funnel optimization, and measurable digital growth campaigns.',
    deliverables: ['Campaign landing pages', 'Conversion tracking setup', 'Lead capture funnels'],
    details:
      'Turn website visitors into real customer enquiries with structured landing pages, WhatsApp CTAs, and analytics-backed digital marketing.',
  },
  {
    id: 'content-creation',
    iconName: 'PenTool',
    title: 'Content Creation',
    shortTag: 'Brand Storytelling',
    description:
      'Clear website copy, product descriptions, brand narratives, and promotional content written to convert.',
    deliverables: ['Website & landing copy', 'Product & service descriptions', 'Social & campaign copy'],
    details:
      'Communicate your value clearly with crisp, engaging copy crafted for websites, portfolios, product pages, and digital campaigns.',
  },
  {
    id: 'domain-registration',
    iconName: 'AtSign',
    title: 'Domain Registration',
    shortTag: 'Web Addressing',
    description:
      'Guidance and setup for securing your official brand domain name, DNS configuration, and SSL readiness.',
    deliverables: ['Domain selection guidance', 'DNS & nameserver setup', 'Custom email routing setup'],
    details:
      'We assist with choosing, registering, and connecting your `.com`, `.in`, or custom domain cleanly to your web platform and email.',
  },
  {
    id: 'web-hosting',
    iconName: 'Server',
    title: 'Web Hosting',
    shortTag: 'Cloud Deployment',
    description:
      'Reliable cloud deployment, SSL/HTTPS setup, CDN configuration, and scalable hosting architecture.',
    deliverables: ['HTTPS / SSL setup', 'Edge CDN deployment', 'Environment configuration'],
    details:
      'Deploy fast, secure web apps on modern cloud platforms with automated builds, custom domain SSL, and reliable uptime.',
  },
  {
    id: 'website-maintenance',
    iconName: 'Wrench',
    title: 'Website Maintenance',
    shortTag: 'Ongoing Support',
    description:
      'Regular content updates, security patches, performance checks, and feature enhancements for live sites.',
    deliverables: ['Security & dependency updates', 'Content & banner updates', 'Backup & health checks'],
    details:
      'Keep your website fast, secure, and up to date with ongoing maintenance, troubleshooting, and incremental feature updates.',
  },
  {
    id: 'ai-integration-services',
    iconName: 'Bot',
    title: 'AI Integration Services',
    shortTag: 'Intelligent Automation',
    description:
      'Secure backend LLM integration, multilingual voice assistants, smart search, and automated customer workflows.',
    deliverables: ['Secure server-side AI APIs', 'Voice & chat assistants', 'Automated enquiry workflows'],
    details:
      'Integrate practical AI capabilities—like multilingual voice assistants and smart enquiry routing—into your website with secure API key handling and rate limits.',
  },
];
