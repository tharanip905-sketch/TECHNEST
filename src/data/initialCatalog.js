// TECHNEST Portfolio Catalog
// Genuine projects keep their honest stage (Completed / Prototype / Demo Project).
// Sample showcase items are explicitly classified and badged as "Demo Project".
// No client testimonials, fake stats, or unverified external URLs are fabricated.

export const PROJECT_CATEGORIES = [
  'All',
  'Business Websites',
  'E-commerce Websites',
  'Portfolio Websites',
  'Education Websites',
  'Hospital Websites',
  'Restaurant Websites',
  'Real Estate Websites',
  'Mobile Applications',
  'Dashboard Applications',
  'Custom Software',
  'Web Development',
];

export const PROJECT_STATUSES = ['All', 'Completed', 'Prototype', 'Demo Project'];

export const INITIAL_PROJECTS = [
  {
    id: 'proj-1',
    slug: 'ecommerce-website',
    title: 'E-Commerce Website',
    short_description:
      'Modern digital storefront architecture with product discovery, cart management, and checkout workflow.',
    full_description:
      'A full-featured e-commerce web platform designed for clean product browsing, category filtering, responsive cart management, and structured order workflows.',
    category: 'E-commerce Websites',
    status: 'Prototype',
    technologies: ['React', 'Tailwind CSS', 'Backend API (Configurable)'],
    thumbnail_url: '/images/projects/ecommerce.svg',
    demo_url: '',
    github_url: '',
    featured: true,
    sort_order: 1,
  },
  {
    id: 'proj-2',
    slug: 'weather-iq',
    title: 'Weather IQ – Live Weather Dashboard',
    short_description:
      'Real-time atmospheric monitoring interface with forecast timelines and location-based weather telemetry.',
    full_description:
      'Weather IQ is a live weather dashboard prototype focused on clean meteorological telemetry, multi-day forecast visualization, and responsive city lookup.',
    category: 'Dashboard Applications',
    status: 'Prototype',
    technologies: ['React', 'Weather API Integration', 'Tailwind CSS'],
    thumbnail_url: '/images/projects/dashboard.svg',
    demo_url: '',
    github_url: '',
    featured: true,
    sort_order: 2,
  },
  {
    id: 'proj-3',
    slug: 'day-spark',
    title: 'Day Spark',
    short_description:
      'Daily productivity and focus companion built to organize tasks, routines, and daily momentum.',
    full_description:
      'Day Spark helps users structure their day with clean task cards, priority focus blocks, and distraction-free daily planning.',
    category: 'Mobile Applications',
    status: 'Prototype',
    technologies: ['JavaScript / React', 'Responsive UI'],
    thumbnail_url: '/images/projects/mobile.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 3,
  },
  {
    id: 'proj-4',
    slug: 'calculator-app',
    title: 'Calculator App',
    short_description:
      'Precision interactive calculator utility with responsive keypad ergonomics and clear arithmetic feedback.',
    full_description:
      'A responsive calculator web utility engineered for fast keyboard and touch input, clear visual hierarchy, and reliable arithmetic operations across mobile and desktop viewports.',
    category: 'Custom Software',
    status: 'Completed',
    technologies: ['HTML', 'CSS', 'JavaScript'],
    thumbnail_url: '/images/projects/software.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 4,
  },
  {
    id: 'proj-5',
    slug: 'profile-card-app',
    title: 'Profile Card App',
    short_description:
      'Interactive digital identity card component with clean social links and modern glassmorphic styling.',
    full_description:
      'A compact digital profile card showcase designed for personal branding, quick contact access, and responsive presentation across mobile and desktop screens.',
    category: 'Portfolio Websites',
    status: 'Completed',
    technologies: ['HTML', 'CSS', 'JavaScript'],
    thumbnail_url: '/images/projects/portfolio.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 5,
  },
  {
    id: 'proj-6',
    slug: 'quiz-app',
    title: 'Quiz App',
    short_description:
      'Interactive knowledge assessment app with timed questions, instant feedback, and score tracking.',
    full_description:
      'An engaging quiz application supporting multi-choice challenges, real-time score feedback, and clear result summaries for learners.',
    category: 'Education Websites',
    status: 'Prototype',
    technologies: ['JavaScript / React', 'State Management'],
    thumbnail_url: '/images/projects/education.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 6,
  },
  {
    id: 'proj-7',
    slug: 'portfolio-app',
    title: 'Portfolio App',
    short_description:
      'Personal developer & creator portfolio platform highlighting skills, projects, and contact pathways.',
    full_description:
      'A responsive portfolio web application tailored for creators and developers to present case studies, technical capabilities, and direct client contact.',
    category: 'Portfolio Websites',
    status: 'Prototype',
    technologies: ['React', 'Tailwind CSS', 'Framer Motion'],
    thumbnail_url: '/images/projects/portfolio.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 7,
  },
  {
    id: 'proj-8',
    slug: 'surprise-wishes',
    title: 'Surprise Wishes',
    short_description:
      'Interactive digital greeting experience for sharing personalized celebration messages and animations.',
    full_description:
      'Surprise Wishes turns special occasions into memorable interactive web cards with reveal animations and customizable greeting messages.',
    category: 'Mobile Applications',
    status: 'Prototype',
    technologies: ['HTML', 'CSS', 'JavaScript'],
    thumbnail_url: '/images/projects/mobile.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 8,
  },
  // --- Clearly Labelled Demo Showcase Projects Across All Categories ---
  {
    id: 'proj-14',
    slug: 'apex-corporate-consulting-demo',
    title: 'Apex Corporate Consulting (Demo Project)',
    short_description:
      'Demo corporate business website template with service pillars, leadership overview, and consultation booking.',
    full_description:
      'Sample demo showcase illustrating a clean, trustworthy corporate business website layout with multi-section storytelling, responsive grids, and lead capture forms.',
    category: 'Business Websites',
    status: 'Demo Project',
    technologies: ['React', 'Tailwind CSS', 'Responsive UI'],
    thumbnail_url: '/images/projects/business.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 14,
  },
  {
    id: 'proj-15',
    slug: 'nexacloud-agency-demo',
    title: 'NexaCloud Digital Agency (Demo Project)',
    short_description:
      'Demo B2B technology business website showcasing cloud solutions, case study structure, and enquiry funnel.',
    full_description:
      'Sample demo showcase built for service agencies and IT consultancies featuring clean dark UI architecture, service comparison grids, and mobile-first navigation.',
    category: 'Business Websites',
    status: 'Demo Project',
    technologies: ['React', 'Vite', 'Framer Motion'],
    thumbnail_url: '/images/projects/business.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 15,
  },
  {
    id: 'proj-16',
    slug: 'voltgear-electronics-store-demo',
    title: 'VoltGear Electronics Store (Demo Project)',
    short_description:
      'Demo e-commerce storefront with gadget specs comparison, category filtering, and streamlined cart UX.',
    full_description:
      'Sample demo e-commerce website highlighting multi-category electronics filtering, variant selection, and responsive mobile product cards.',
    category: 'E-commerce Websites',
    status: 'Demo Project',
    technologies: ['React', 'Tailwind CSS', 'Supabase'],
    thumbnail_url: '/images/projects/ecommerce.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 16,
  },
  {
    id: 'proj-17',
    slug: 'studio-lumina-portfolio-demo',
    title: 'Studio Lumina Creative Portfolio (Demo Project)',
    short_description:
      'Demo visual portfolio layout tailored for designers, photographers, and creative directors.',
    full_description:
      'Sample demo portfolio website featuring lightbox gallery grids, clean bio sections, and instant enquiry pathways.',
    category: 'Portfolio Websites',
    status: 'Demo Project',
    technologies: ['React', 'Tailwind CSS', 'Framer Motion'],
    thumbnail_url: '/images/projects/portfolio.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 17,
  },
  {
    id: 'proj-18',
    slug: 'edusphere-learning-portal-demo',
    title: 'EduSphere Learning Portal (Demo Project)',
    short_description:
      'Demo academy and course catalog website with syllabus previews, batch schedules, and admission enquiry.',
    full_description:
      'Sample demo education website designed for coaching institutes, colleges, and online course providers.',
    category: 'Education Websites',
    status: 'Demo Project',
    technologies: ['React', 'Tailwind CSS', 'PostgreSQL'],
    thumbnail_url: '/images/projects/education.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 18,
  },
  {
    id: 'proj-19',
    slug: 'medicare-plus-hospital-demo',
    title: 'MediCare Plus Hospital Portal (Demo Project)',
    short_description:
      'Demo hospital & clinic website with department directory, doctor profiles, and appointment request form.',
    full_description:
      'Sample demo healthcare website structured for multi-specialty clinics and hospitals needing accessible appointment booking and department navigation.',
    category: 'Hospital Websites',
    status: 'Demo Project',
    technologies: ['React', 'Tailwind CSS', 'Supabase'],
    thumbnail_url: '/images/projects/hospital.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 19,
  },
  {
    id: 'proj-20',
    slug: 'saffron-spice-restaurant-demo',
    title: 'Saffron Spice Dining & Reservations (Demo Project)',
    short_description:
      'Demo restaurant showcase featuring digital menu categories, chef specials, and table reservation enquiry.',
    full_description:
      'Sample demo restaurant website built for fine dining and hospitality venues with mobile-friendly menus and instant WhatsApp table booking.',
    category: 'Restaurant Websites',
    status: 'Demo Project',
    technologies: ['React', 'Tailwind CSS', 'WhatsApp Integration'],
    thumbnail_url: '/images/projects/restaurant.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 20,
  },
  {
    id: 'proj-21',
    slug: 'urban-brew-cafe-demo',
    title: 'Urban Brew Cafe Ordering (Demo Project)',
    short_description:
      'Demo cafe & bakery storefront displaying drink menus, combo offers, and takeaway pre-order workflow.',
    full_description:
      'Sample demo hospitality website tailored for cafes, bakeries, and cloud kitchens looking for fast mobile ordering.',
    category: 'Restaurant Websites',
    status: 'Demo Project',
    technologies: ['HTML', 'Tailwind CSS', 'JavaScript'],
    thumbnail_url: '/images/projects/restaurant.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 21,
  },
  {
    id: 'proj-22',
    slug: 'skyline-realty-finder-demo',
    title: 'Skyline Realty Property Finder (Demo Project)',
    short_description:
      'Demo real estate listing portal with location filters, property galleries, and site-visit enquiry.',
    full_description:
      'Sample demo real estate website designed for builders and property agencies featuring residential/commercial filtering and instant agent enquiry.',
    category: 'Real Estate Websites',
    status: 'Demo Project',
    technologies: ['React', 'Tailwind CSS', 'Search & Filtering'],
    thumbnail_url: '/images/projects/realestate.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 22,
  },
  {
    id: 'proj-23',
    slug: 'pulsefit-mobile-app-demo',
    title: 'PulseFit Workout Companion (Demo Project)',
    short_description:
      'Demo cross-platform mobile fitness app UI with routine timers, workout logs, and streak tracking.',
    full_description:
      'Sample demo mobile application showcasing responsive mobile ergonomics, timer controls, and habit tracking.',
    category: 'Mobile Applications',
    status: 'Demo Project',
    technologies: ['React Native / PWA', 'Tailwind CSS'],
    thumbnail_url: '/images/projects/mobile.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 23,
  },
  {
    id: 'proj-24',
    slug: 'fintrack-analytics-dashboard-demo',
    title: 'FinTrack Analytics Command (Demo Project)',
    short_description:
      'Demo executive dashboard interface displaying KPI cards, revenue breakdowns, and exportable tables.',
    full_description:
      'Sample demo dashboard application demonstrating clean dark-mode data hierarchy, status filtering, and operational reporting.',
    category: 'Dashboard Applications',
    status: 'Demo Project',
    technologies: ['React', 'Tailwind CSS', 'REST / SQL'],
    thumbnail_url: '/images/projects/dashboard.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 24,
  },
  // --- 8 Requested Custom Software Systems (Demo Showcases) ---
  {
    id: 'proj-25',
    slug: 'student-attendance-management-system',
    title: 'Student Attendance Management System',
    short_description:
      'A smart attendance management system for schools and colleges to manage student attendance, track daily records, monitor absentees and generate attendance reports.',
    full_description:
      'Designed as a centralized academic operations platform for departments, faculty, and administrators to mark session attendance, flag low-attendance thresholds early, track absentee trends, and export structured reports without spreadsheet errors.',
    category: 'Custom Software',
    status: 'Demo Project',
    technologies: ['React', 'PostgreSQL', 'Role-Based Auth', 'Automated Reporting'],
    thumbnail_url: '/images/projects/software.svg',
    demo_url: '',
    github_url: '',
    featured: true,
    isCaseStudy: true,
    previewKind: 'attendance',
    architectureSummary:
      'Modular React dashboard connected to relational PostgreSQL tables for batches, daily sessions, absentee alerts, and exportable academic reports.',
    features: [
      'One-click daily present/absent marking by class and subject',
      'Absentee monitoring and percentage threshold visibility',
      'Staff and student role views with attendance summaries',
      'Printable and exportable monthly attendance ledgers',
    ],
    sort_order: 25,
  },
  {
    id: 'proj-26',
    slug: 'student-management-system',
    title: 'Student Management System',
    short_description:
      'A centralized platform to manage student profiles, academic details, class information and student records.',
    full_description:
      'A centralized platform to manage student profiles, academic details, class information and student records.',
    category: 'Custom Software',
    status: 'Demo Project',
    technologies: ['React', 'PostgreSQL', 'Role-Based Access'],
    thumbnail_url: '/images/projects/software.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 26,
  },
  {
    id: 'proj-27',
    slug: 'employee-management-system',
    title: 'Employee Management System',
    short_description:
      'An employee management solution to organize employee profiles, departments, attendance and workplace records.',
    full_description:
      'An employee management solution to organize employee profiles, departments, attendance and workplace records.',
    category: 'Custom Software',
    status: 'Demo Project',
    technologies: ['React', 'Supabase', 'Admin Dashboard'],
    thumbnail_url: '/images/projects/software.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 27,
  },
  {
    id: 'proj-28',
    slug: 'inventory-management-system',
    title: 'Inventory Management System',
    short_description:
      'A digital inventory solution to manage products, stock levels, purchases and sales records.',
    full_description:
      'A digital inventory solution to manage products, stock levels, purchases and sales records.',
    category: 'Custom Software',
    status: 'Demo Project',
    technologies: ['React', 'PostgreSQL', 'Stock Alerts'],
    thumbnail_url: '/images/projects/software.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 28,
  },
  {
    id: 'proj-29',
    slug: 'billing-management-system',
    title: 'Billing Management System',
    short_description:
      'A billing solution to generate invoices, manage customer records and track payment information.',
    full_description:
      'A billing solution to generate invoices, manage customer records and track payment information.',
    category: 'Custom Software',
    status: 'Demo Project',
    technologies: ['React', 'Invoice Engine', 'PostgreSQL'],
    thumbnail_url: '/images/projects/software.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 29,
  },
  {
    id: 'proj-30',
    slug: 'hospital-management-system',
    title: 'Hospital Management System',
    short_description:
      'A centralized system to organize patient records, appointments, doctor information and hospital operations.',
    full_description:
      'A centralized system to organize patient records, appointments, doctor information and hospital operations.',
    category: 'Custom Software',
    status: 'Demo Project',
    technologies: ['React', 'PostgreSQL', 'Scheduling'],
    thumbnail_url: '/images/projects/hospital.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 30,
  },
  {
    id: 'proj-31',
    slug: 'library-management-system',
    title: 'Library Management System',
    short_description:
      'A library platform to manage books, student memberships, borrowing records and return dates.',
    full_description:
      'A library platform to manage books, student memberships, borrowing records and return dates.',
    category: 'Custom Software',
    status: 'Demo Project',
    technologies: ['React', 'Catalog Search', 'PostgreSQL'],
    thumbnail_url: '/images/projects/education.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 31,
  },
  {
    id: 'proj-32',
    slug: 'fee-management-system',
    title: 'Fee Management System',
    short_description:
      'A fee management platform to track student fees, payment history, pending balances and receipts.',
    full_description:
      'A fee management platform to track student fees, payment history, pending balances and receipts.',
    category: 'Custom Software',
    status: 'Demo Project',
    technologies: ['React', 'Receipt Ledger', 'PostgreSQL'],
    thumbnail_url: '/images/projects/software.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 32,
  },
  {
    id: 'proj-33',
    slug: 'responsive-product-pricing-cards',
    title: 'Responsive Product Pricing Cards',
    short_description:
      'A modern, responsive product pricing card interface featuring attractive pricing plans, product details, feature comparisons and mobile-friendly layouts.',
    full_description:
      'Engineered to make SaaS, product, and digital service plans effortless to compare across smartphones, tablets, and wide desktop viewports with clear hierarchy, accessible contrast, and conversion-focused action states.',
    category: 'Web Development',
    status: 'Demo Project',
    technologies: ['HTML', 'Tailwind CSS', 'React', 'Responsive UI'],
    thumbnail_url: '/images/projects/webdev.svg',
    demo_url: '',
    github_url: '',
    featured: true,
    isCaseStudy: true,
    previewKind: 'pricing',
    architectureSummary:
      'Fluid CSS Grid card system with semantic comparison lists, highlighted recommended plan framing, and accessible keyboard focus states.',
    features: [
      'Multi-tier plan comparison grid adapting cleanly across breakpoints',
      'Clear feature inclusion matrix with concise visual hierarchy',
      'High-contrast dark and light theme surface calibration',
      'Lightweight zero-bloat CSS transitions and focus states',
    ],
    sort_order: 33,
  },
  {
    id: 'proj-35',
    slug: 'bakery-billing-system',
    title: 'Bakery Billing System',
    short_description:
      'A bakery billing and management solution to manage product prices, customer bills, daily sales, orders and billing records efficiently.',
    full_description:
      'Built for fast counter checkout and daily bakery operations—combining quick item pricing, instant cart/invoice totals, custom cake or advance order logging, and structured daily sales summaries.',
    category: 'Custom Software',
    status: 'Demo Project',
    technologies: ['React', 'Tailwind CSS', 'Billing Ledger', 'PostgreSQL'],
    thumbnail_url: '/images/projects/software.svg',
    demo_url: '',
    github_url: '',
    featured: true,
    isCaseStudy: true,
    previewKind: 'bakery',
    architectureSummary:
      'Fast counter POS interface paired with persistent daily ledger tables, item price management, and printable bill generation.',
    features: [
      'Fast item catalog lookup with unit price and quantity controls',
      'Instant bill subtotal, tax calculation, and invoice generation',
      'Custom cake & advance customer order tracking ledger',
      'Daily sales totals and historical billing record filtering',
    ],
    sort_order: 35,
  },
  {
    id: 'proj-36',
    slug: 'ai-voice-assistant',
    title: 'AI Voice Assistant',
    short_description:
      'A multilingual AI assistant supporting English, Tamil, and Tanglish with Web Speech voice recognition, text chat fallback, and secure server-side LLM routing.',
    full_description:
      'Built directly into the TECHNEST platform to guide visitors through services, answer technical scoping questions, and convert conversational intent into structured project requirements via a server-side Supabase Edge Function gateway.',
    category: 'AI & Smart Systems',
    status: 'Prototype',
    technologies: ['React', 'Web Speech API', 'Supabase Edge Functions', 'Gemini / OpenAI Gateway'],
    thumbnail_url: '/images/projects/dashboard.svg',
    demo_url: '',
    github_url: '',
    featured: true,
    isCaseStudy: true,
    previewKind: 'voice',
    architectureSummary:
      'Client Web Speech STT/TTS bridge communicating over HTTPS with a rate-limited Deno Edge Function (`ai-gateway`) that keeps all LLM keys strictly server-side.',
    features: [
      'Supports English, Tamil, and Tanglish conversational input',
      'Real-time voice input with instant speech interruption & text fallback',
      'Server-side LLM gateway with per-minute rate limiting and usage logging',
      'Honest credential checks and direct handoff to Project Requirement Form',
    ],
    sort_order: 36,
  },
];

export const INITIAL_WEBSITES = [
  {
    id: 'web-1',
    title: 'E-Commerce Website',
    description:
      'Responsive storefront experience designed for product browsing, category filtering, and streamlined customer ordering.',
    category: 'E-Commerce Platform',
    status: 'Prototype',
    technologies: ['React', 'Tailwind CSS', 'Configurable Backend'],
    screenshot_url: '/images/projects/ecommerce.svg',
    demo_url: '',
    github_url: '',
  },
  {
    id: 'web-2',
    title: 'Weather IQ – Live Weather Dashboard',
    description:
      'Live meteorological web interface with clean forecast cards, atmospheric indicators, and city search.',
    category: 'Web Dashboard',
    status: 'Prototype',
    technologies: ['React', 'Tailwind CSS', 'Weather API'],
    screenshot_url: '/images/projects/dashboard.svg',
    demo_url: '',
    github_url: '',
  },
  {
    id: 'web-3',
    title: 'Portfolio App',
    description:
      'Sleek dark-themed personal and studio web template engineered to showcase case studies and direct enquiries.',
    category: 'Portfolio Website',
    status: 'Prototype',
    technologies: ['React', 'Framer Motion', 'Tailwind CSS'],
    screenshot_url: '/images/projects/portfolio.svg',
    demo_url: '',
    github_url: '',
  },
];

export const POSTER_CATEGORIES = [
  'All',
  'Project Showcase',
  'Product Launch',
  'Brand Campaign',
  'Tech Event',
  'Social Creative',
];

export const INITIAL_POSTERS = [
  {
    id: 'poster-1',
    title: 'Live Weather Dashboard',
    description:
      'Real-time weather companion showcase poster featuring live temperature metrics, 5-day forecast cards, smart city search, and responsive dark glass UI.',
    category: 'Project Showcase',
    image_url: '/images/posters/weather-dashboard.jpg',
    downloadable: true,
    isPlaceholder: false,
  },
  {
    id: 'poster-2',
    title: 'Agri SmartFarming',
    description:
      'Smart agriculture poster highlighting crop disease detection, real-time weather alerts, crop management, farmer marketplace, and React + Tailwind stack.',
    category: 'Project Showcase',
    image_url: '/images/posters/agri-smartfarming.jpg',
    downloadable: true,
    isPlaceholder: false,
  },
  {
    id: 'poster-3',
    title: 'QuizMaster',
    description:
      'Interactive quiz platform poster highlighting multiple-choice challenges, instant feedback, progress indicators, score tracking, and 3D celebration effects.',
    category: 'Product Launch',
    image_url: '/images/posters/quizmaster.jpg',
    downloadable: true,
    isPlaceholder: false,
  },
  {
    id: 'poster-4',
    title: 'Quiz & Shopping All-in-One Web Project',
    description:
      'Dual-feature web showcase poster combining an interactive quiz flow with a dynamic product catalog, cart addition, price calculation, and modal checkout.',
    category: 'Product Launch',
    image_url: '/images/posters/quiz-shopping-web.jpg',
    downloadable: true,
    isPlaceholder: false,
  },
  {
    id: 'poster-5',
    title: 'MediTask — Smart To-Do App',
    description:
      'Productivity web app poster presenting task management, deadlines, secure login & registration, and full-stack React, Node.js, and MongoDB architecture.',
    category: 'Product Launch',
    image_url: '/images/posters/meditask.jpg',
    downloadable: true,
    isPlaceholder: false,
  },
  {
    id: 'poster-6',
    title: 'Tiply — Smart Tip Calculator',
    description:
      'Dark-themed bill-splitting and tip calculation poster showcasing custom percentages, per-person breakdown, and responsive React + Vite + Tailwind UI.',
    category: 'Social Creative',
    image_url: '/images/posters/tiply-tip-calculator.jpg',
    downloadable: true,
    isPlaceholder: false,
  },
  {
    id: 'poster-7',
    title: 'Profile Card App',
    description:
      'Mobile UI poster highlighting a Flutter digital profile card with dark & light modes, interactive social links, and smooth animations.',
    category: 'Brand Campaign',
    image_url: '/images/posters/profile-card-app.jpg',
    downloadable: true,
    isPlaceholder: false,
  },
  {
    id: 'poster-8',
    title: 'SecureBus AI',
    description:
      'Smart public transport assistant poster showcasing live bus tracking, crowd indicators, digital QR ticketing, trip planner, tap-to-pay, and offline schedules.',
    category: 'Tech Event',
    image_url: '/images/posters/securebus-ai.jpg',
    downloadable: true,
    isPlaceholder: false,
  },
  {
    id: 'poster-9',
    title: 'Agri Lingae — Smart Market Link',
    description:
      'Farmer-focused agri-tech poster spotlighting voice assistant support, AI price prediction, market recommendations, and transport optimization.',
    category: 'Brand Campaign',
    image_url: '/images/posters/agri-lingae.jpg',
    downloadable: true,
    isPlaceholder: false,
  },
  {
    id: 'poster-10',
    title: 'SSAMS — Smart Student Attendance Management',
    description:
      'Connected campus attendance system poster featuring staff & student dashboards, AI attendance assistant, live attendance metrics, and automated parent SMS alerts.',
    category: 'Tech Event',
    image_url: '/images/posters/ssams-attendance.jpg',
    downloadable: true,
    isPlaceholder: false,
  },
];
