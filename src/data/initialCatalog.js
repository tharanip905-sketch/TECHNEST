// TECHNEST Portfolio Catalog (24 Projects across 10 Categories)
// Genuine projects keep their honest stage (Completed / Prototype / Concept).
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
  'Agriculture Technology',
];

export const PROJECT_STATUSES = ['All', 'Completed', 'Prototype', 'Concept', 'Demo Project'];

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
  {
    id: 'proj-9',
    slug: 'agri-smartfarming',
    title: 'Agri SmartFarming',
    short_description:
      'Smart agriculture concept platform exploring crop monitoring, resource insights, and farm guidance.',
    full_description:
      'Agri SmartFarming is an early-stage digital agriculture concept aimed at helping growers review field conditions, irrigation insights, and seasonal crop planning from a unified dashboard.',
    category: 'Dashboard Applications',
    status: 'Concept',
    technologies: ['Concept Architecture'],
    thumbnail_url: '/images/projects/dashboard.svg',
    demo_url: '',
    github_url: '',
    featured: true,
    sort_order: 9,
  },
  {
    id: 'proj-10',
    slug: 'scamshield-360',
    title: 'ScamShield 360',
    short_description:
      'Digital safety and scam-awareness concept focused on threat verification and user protection workflows.',
    full_description:
      'ScamShield 360 explores structured link and message verification cues, scam pattern education, and proactive digital safety alerts.',
    category: 'Custom Software',
    status: 'Concept',
    technologies: ['Concept Architecture'],
    thumbnail_url: '/images/projects/software.svg',
    demo_url: '',
    github_url: '',
    featured: true,
    sort_order: 10,
  },
  {
    id: 'proj-11',
    slug: 'ai-study-assistant',
    title: 'AI Study Assistant',
    short_description:
      'Intelligent learning workspace concept designed for structured study plans, topic summaries, and Q&A.',
    full_description:
      'AI Study Assistant is an educational technology concept built around guided study workflows, organized revision notes, and adaptive learning support.',
    category: 'Education Websites',
    status: 'Concept',
    technologies: ['Concept Architecture'],
    thumbnail_url: '/images/projects/education.svg',
    demo_url: '',
    github_url: '',
    featured: true,
    sort_order: 11,
  },
  {
    id: 'proj-12',
    slug: 'pharmahub',
    title: 'PharmaHub',
    short_description:
      'Digital pharmacy and healthcare inventory portal concept streamlining medicine lookup and availability.',
    full_description:
      'PharmaHub explores a clean digital healthcare interface for medicine catalog browsing, prescription workflow support, and pharmacy coordination.',
    category: 'Hospital Websites',
    status: 'Concept',
    technologies: ['Concept Architecture'],
    thumbnail_url: '/images/projects/hospital.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 12,
  },
  {
    id: 'proj-13',
    slug: 'kratos-26-doomsday-protocol',
    title: 'KRATOS 26 – Doomsday Protocol',
    short_description:
      'Futuristic sci-fi mission interface and tactical protocol concept with high-contrast command visuals.',
    full_description:
      'KRATOS 26 – Doomsday Protocol is a creative futuristic web and interactive concept featuring command-center aesthetics, scenario briefings, and immersive visual storytelling.',
    category: 'Custom Software',
    status: 'Concept',
    technologies: ['Concept Architecture'],
    thumbnail_url: '/images/projects/software.svg',
    demo_url: '',
    github_url: '',
    featured: true,
    sort_order: 13,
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
      'Sample demo mobile application concept showcasing responsive mobile ergonomics, timer controls, and habit tracking.',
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
  // --- 8 Requested Custom Software Systems (Demo / Concept Showcases) ---
  {
    id: 'proj-25',
    slug: 'student-attendance-management-system',
    title: 'Student Attendance Management System',
    short_description:
      'A smart attendance management system for schools and colleges to manage student attendance, track daily records, monitor absentees and generate attendance reports.',
    full_description:
      'A smart attendance management system for schools and colleges to manage student attendance, track daily records, monitor absentees and generate attendance reports.',
    category: 'Custom Software',
    status: 'Demo Project',
    technologies: ['React', 'PostgreSQL', 'Reporting'],
    thumbnail_url: '/images/projects/software.svg',
    demo_url: '',
    github_url: '',
    featured: true,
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
      'A modern, responsive product pricing card interface featuring attractive pricing plans, product details, feature comparisons and mobile-friendly layouts.',
    category: 'Web Development',
    status: 'Demo Project',
    technologies: ['HTML', 'Tailwind CSS', 'Responsive UI'],
    thumbnail_url: '/images/projects/webdev.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 33,
  },
  {
    id: 'proj-34',
    slug: 'agri-linkage',
    title: 'Agri Linkage',
    short_description:
      'A digital agriculture platform concept designed to connect farmers, buyers and agricultural service providers, helping improve communication and access to agricultural opportunities.',
    full_description:
      'A digital agriculture platform concept designed to connect farmers, buyers and agricultural service providers, helping improve communication and access to agricultural opportunities.',
    category: 'Agriculture Technology',
    status: 'Concept',
    technologies: ['Concept Architecture'],
    thumbnail_url: '/images/projects/agriculture.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 34,
  },
  {
    id: 'proj-35',
    slug: 'bakery-billing-system',
    title: 'Bakery Billing System',
    short_description:
      'A bakery billing and management solution to manage product prices, customer bills, daily sales, orders and billing records efficiently.',
    full_description:
      'A bakery billing and management solution to manage product prices, customer bills, daily sales, orders and billing records efficiently.',
    category: 'Custom Software',
    status: 'Demo Project',
    technologies: ['React', 'Billing Ledger', 'PostgreSQL'],
    thumbnail_url: '/images/projects/software.svg',
    demo_url: '',
    github_url: '',
    featured: false,
    sort_order: 35,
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
  {
    id: 'web-4',
    title: 'PharmaHub Web Portal',
    description:
      'Concept healthcare web portal structured around clear medicine discovery and pharmacy coordination.',
    category: 'Healthcare Concept',
    status: 'Concept',
    technologies: ['Concept Architecture'],
    screenshot_url: '/images/projects/hospital.svg',
    demo_url: '',
    github_url: '',
  },
];

export const POSTER_CATEGORIES = [
  'All',
  'Brand Campaign',
  'Tech Event',
  'Product Launch',
  'Social Creative',
];

export const INITIAL_POSTERS = [
  {
    id: 'poster-1',
    title: 'Brand Launch Poster Slot',
    description:
      'Placeholder showcase slot for TECHNEST brand campaign artwork. Upload final high-resolution poster graphics via the Admin Dashboard.',
    category: 'Brand Campaign',
    image_url: '',
    downloadable: false,
    isPlaceholder: true,
  },
  {
    id: 'poster-2',
    title: 'Tech Event Keynote Poster Slot',
    description:
      'Placeholder showcase slot for futuristic event and summit posters. Upload final poster files via the Admin Dashboard.',
    category: 'Tech Event',
    image_url: '',
    downloadable: false,
    isPlaceholder: true,
  },
  {
    id: 'poster-3',
    title: 'Digital Product Showcase Slot',
    description:
      'Placeholder showcase slot for product announcement creatives and promotional visuals.',
    category: 'Product Launch',
    image_url: '',
    downloadable: false,
    isPlaceholder: true,
  },
];
