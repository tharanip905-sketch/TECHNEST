-- ============================================================================
-- TECHNEST - Initial 13 Projects Seed (Run after schema.sql)
-- Note: Demo URLs, GitHub URLs, and thumbnails are intentionally left blank
-- until actual project links and screenshots are uploaded via Admin Dashboard.
-- ============================================================================

insert into public.projects (
  slug, title, short_description, full_description, category, status,
  technologies, thumbnail_url, demo_url, github_url, featured, sort_order
) values
(
  'ecommerce-website',
  'E-Commerce Website',
  'Modern digital storefront architecture with product discovery, cart management, and checkout workflow.',
  'A full-featured e-commerce web platform designed for clean product browsing, category filtering, responsive cart management, and structured order workflows. Screenshots and live repository links can be attached once published.',
  'Web Platforms',
  'Prototype',
  array['React', 'Tailwind CSS', 'Backend API (Configurable)'],
  '', '', '', true, 1
),
(
  'weather-iq',
  'Weather IQ – Live Weather Dashboard',
  'Real-time atmospheric monitoring interface with forecast timelines and location-based weather telemetry.',
  'Weather IQ is a live weather dashboard concept and prototype focused on clean meteorological telemetry, multi-day forecast visualization, and responsive city lookup.',
  'Dashboards & Data',
  'Prototype',
  array['React', 'Weather API Integration', 'Tailwind CSS'],
  '', '', '', true, 2
),
(
  'day-spark',
  'Day Spark',
  'Daily productivity and focus companion built to organize tasks, routines, and daily momentum.',
  'Day Spark helps users structure their day with clean task cards, priority focus blocks, and distraction-free daily planning.',
  'Productivity Apps',
  'Prototype',
  array['JavaScript / React', 'Modern UI'],
  '', '', '', false, 3
),
(
  'calculator-app',
  'Calculator App',
  'Precision interactive calculator utility with responsive keypad ergonomics and calculation history.',
  'A sleek, responsive calculator web utility engineered for fast keyboard and touch input, clear visual hierarchy, and reliable arithmetic operations.',
  'Utilities & Tools',
  'Completed',
  array['HTML', 'CSS', 'JavaScript'],
  '', '', '', false, 4
),
(
  'profile-card-app',
  'Profile Card App',
  'Interactive digital identity card component with clean social links and modern glassmorphic styling.',
  'A compact digital profile card showcase designed for personal branding, quick contact access, and responsive presentation across mobile and desktop screens.',
  'UI & Components',
  'Completed',
  array['HTML', 'CSS', 'JavaScript'],
  '', '', '', false, 5
),
(
  'quiz-app',
  'Quiz App',
  'Interactive knowledge assessment app with timed questions, instant feedback, and score tracking.',
  'An engaging quiz platform supporting multi-choice challenges, real-time score feedback, and clear result summaries for learners.',
  'Interactive Apps',
  'Prototype',
  array['JavaScript / React', 'State Management'],
  '', '', '', false, 6
),
(
  'portfolio-app',
  'Portfolio App',
  'Personal developer & creator portfolio template highlighting skills, projects, and contact pathways.',
  'A responsive portfolio web application tailored for creators and developers to present case studies, technical capabilities, and direct client contact.',
  'Web Platforms',
  'Prototype',
  array['React', 'Tailwind CSS', 'Framer Motion'],
  '', '', '', false, 7
),
(
  'surprise-wishes',
  'Surprise Wishes',
  'Interactive digital greeting experience for sharing personalized celebration messages and animations.',
  'Surprise Wishes turns special occasions into memorable interactive web cards with reveal animations and customizable greeting messages.',
  'Interactive Apps',
  'Prototype',
  array['HTML', 'CSS', 'JavaScript'],
  '', '', '', false, 8
),
(
  'agri-smartfarming',
  'Agri SmartFarming',
  'Smart agriculture concept platform exploring crop monitoring, resource insights, and farm guidance.',
  'Agri SmartFarming is a digital agriculture concept aimed at helping growers review field conditions, irrigation insights, and seasonal crop planning from a unified dashboard.',
  'AI & Smart Systems',
  'Concept',
  array['Concept Architecture (Stack Pending Confirmation)'],
  '', '', '', true, 9
),
(
  'scamshield-360',
  'ScamShield 360',
  'Digital safety and scam-awareness concept focused on threat verification and user protection workflows.',
  'ScamShield 360 explores structured link/message verification cues, scam pattern education, and proactive digital safety alerts for everyday users.',
  'Cybersecurity Concepts',
  'Concept',
  array['Concept Architecture (Stack Pending Confirmation)'],
  '', '', '', true, 10
),
(
  'ai-study-assistant',
  'AI Study Assistant',
  'Intelligent learning workspace concept designed for structured study plans, topic summaries, and Q&A.',
  'AI Study Assistant is an educational technology concept built around guided study workflows, organized revision notes, and adaptive learning support.',
  'AI & Smart Systems',
  'Concept',
  array['Concept Architecture (Stack Pending Confirmation)'],
  '', '', '', true, 11
),
(
  'pharmahub',
  'PharmaHub',
  'Digital pharmacy and healthcare inventory portal concept streamlining medicine lookup and availability.',
  'PharmaHub explores a clean digital healthcare interface for medicine catalog browsing, prescription workflow support, and pharmacy coordination.',
  'Web Platforms',
  'Concept',
  array['Concept Architecture (Stack Pending Confirmation)'],
  '', '', '', false, 12
),
(
  'kratos-26-doomsday-protocol',
  'KRATOS 26 – Doomsday Protocol',
  'Futuristic sci-fi mission interface and tactical protocol concept with high-contrast command visuals.',
  'KRATOS 26 – Doomsday Protocol is a creative futuristic web/interactive concept featuring command-center aesthetics, scenario briefings, and immersive visual storytelling.',
  'Interactive Apps',
  'Concept',
  array['Concept Architecture (Stack Pending Confirmation)'],
  '', '', '', true, 13
)
on conflict (slug) do nothing;
