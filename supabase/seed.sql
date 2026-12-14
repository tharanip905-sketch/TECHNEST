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
)
on conflict (slug) do nothing;
