-- ============================================================================
-- TECHNEST - INNOVATE NOW
-- Complete Supabase PostgreSQL Schema, RLS Policies & Storage Configuration
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Role-Based Admin Access Table
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create schema if not exists private;
grant usage on schema private to anon, authenticated;

-- Helper function to check admin role safely inside RLS policies (not exposed on public REST RPC)
create or replace function private.is_admin()
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select (select auth.uid()) is not null and exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
      and role = 'admin'
  );
$$;

drop policy if exists "Admin users can view own role record" on public.admin_users;
create policy "Admin users can view own role record"
  on public.admin_users
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- 2. Projects Table
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  short_description text not null,
  full_description text not null default '',
  category text not null,
  status text not null default 'Prototype' check (status in ('Completed', 'Prototype', 'Demo Project')),
  technologies text[] not null default '{}',
  thumbnail_url text not null default '',
  demo_url text not null default '',
  github_url text not null default '',
  featured boolean not null default false,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects enable row level security;

drop policy if exists "Public can view projects" on public.projects;
create policy "Public can view projects"
  on public.projects
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert projects" on public.projects;
create policy "Admins can insert projects"
  on public.projects
  for insert
  to authenticated
  with check (private.is_admin());

drop policy if exists "Admins can update projects" on public.projects;
create policy "Admins can update projects"
  on public.projects
  for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

drop policy if exists "Admins can delete projects" on public.projects;
create policy "Admins can delete projects"
  on public.projects
  for delete
  to authenticated
  using (private.is_admin());

-- ----------------------------------------------------------------------------
-- 3. Posters & Designs Table
-- ----------------------------------------------------------------------------
create table if not exists public.posters (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category text not null default 'Brand Campaign',
  image_url text not null default '',
  downloadable boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.posters enable row level security;

drop policy if exists "Public can view posters" on public.posters;
create policy "Public can view posters"
  on public.posters
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage posters" on public.posters;
drop policy if exists "Admins can insert posters" on public.posters;
create policy "Admins can insert posters"
  on public.posters
  for insert
  to authenticated
  with check (private.is_admin());

drop policy if exists "Admins can update posters" on public.posters;
create policy "Admins can update posters"
  on public.posters
  for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

drop policy if exists "Admins can delete posters" on public.posters;
create policy "Admins can delete posters"
  on public.posters
  for delete
  to authenticated
  using (private.is_admin());

-- ----------------------------------------------------------------------------
-- 5. Project Orders Table (Admin-Managed Internal Order Pipeline)
-- ----------------------------------------------------------------------------
create table if not exists public.project_orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique,
  submission_key text,
  customer_name text not null,
  whatsapp_number text not null,
  customer_email text not null,
  selected_project text not null,
  project_title text not null,
  project_description text not null,
  required_features text[] not null default '{}',
  preferred_tech text not null default '',
  reference_link text not null default '',
  uploaded_files jsonb not null default '[]'::jsonb,
  expected_budget text not null default '',
  preferred_completion_date text not null default '',
  additional_requirements text not null default '',
  order_status text not null default 'Order Received' check (
    order_status in (
      'Order Received',
      'Under Review',
      'Discussion Required',
      'Quotation Sent',
      'Payment Pending',
      'Project Confirmed',
      'In Progress',
      'Completed'
    )
  ),
  quotation_notes text not null default '',
  internal_notes text not null default '',
  admin_email_status text not null default 'pending' check (admin_email_status in ('pending', 'sent', 'failed', 'not_configured')),
  customer_email_status text not null default 'pending' check (customer_email_status in ('pending', 'sent', 'failed', 'not_configured')),
  email_error text not null default '',
  email_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.project_orders enable row level security;

-- Public visitors can create orders, strictly forced to initial 'Order Received' status
drop policy if exists "Public can submit project orders" on public.project_orders;
create policy "Public can submit project orders"
  on public.project_orders
  for insert
  to anon, authenticated
  with check (
    order_status = 'Order Received'
    and quotation_notes = ''
    and internal_notes = ''
    and admin_email_status = 'pending'
    and customer_email_status = 'pending'
    and email_error = ''
  );

-- Only authenticated admins can list, update, or delete all project orders
drop policy if exists "Admins can view project orders" on public.project_orders;
create policy "Admins can view project orders"
  on public.project_orders
  for select
  to authenticated
  using (private.is_admin());

drop policy if exists "Admins can update project orders" on public.project_orders;
create policy "Admins can update project orders"
  on public.project_orders
  for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

drop policy if exists "Admins can delete project orders" on public.project_orders;
create policy "Admins can delete project orders"
  on public.project_orders
  for delete
  to authenticated
  using (private.is_admin());

drop function if exists public.get_order_by_tracking_token(text);

-- ----------------------------------------------------------------------------
-- 6. Updated_at Trigger Helper
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

drop trigger if exists set_posters_updated_at on public.posters;
create trigger set_posters_updated_at
  before update on public.posters
  for each row execute function public.set_updated_at();

drop trigger if exists set_project_orders_updated_at on public.project_orders;
create trigger set_project_orders_updated_at
  before update on public.project_orders
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. Supabase Storage Bucket for Project Images, Screenshots & Posters
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('technest-media', 'technest-media', true)
on conflict (id) do nothing;

drop policy if exists "Public can read technest-media" on storage.objects;
create policy "Public can read technest-media"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'technest-media');

drop policy if exists "Admins can upload technest-media" on storage.objects;
create policy "Admins can upload technest-media"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'technest-media' and private.is_admin());

drop policy if exists "Public can upload order attachments" on storage.objects;
create policy "Public can upload order attachments"
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'technest-media'
    and name like 'order-uploads/%'
  );

drop policy if exists "Users can upload own files to technest-media" on storage.objects;
create policy "Users can upload own files to technest-media"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'technest-media'
    and name like ('user-uploads/' || (select auth.uid())::text || '/%')
  );

drop policy if exists "Admins can update technest-media" on storage.objects;
create policy "Admins can update technest-media"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'technest-media' and private.is_admin());

drop policy if exists "Admins can delete technest-media" on storage.objects;
create policy "Admins can delete technest-media"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'technest-media' and private.is_admin());

-- ============================================================================
-- 8. User Profiles (Student & Client Accounts)
-- ============================================================================
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  phone text not null default '',
  academic_level text not null default 'Undergraduate',
  theme_preference text not null default 'dark' check (theme_preference in ('dark', 'light')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_profiles enable row level security;

drop policy if exists "Users can view own profile or admin" on public.user_profiles;
create policy "Users can view own profile or admin"
  on public.user_profiles
  for select
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin());

drop policy if exists "Users can insert own profile" on public.user_profiles;
create policy "Users can insert own profile"
  on public.user_profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own profile or admin" on public.user_profiles;
create policy "Users can update own profile or admin"
  on public.user_profiles
  for update
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin())
  with check ((select auth.uid()) = user_id or private.is_admin());

drop trigger if exists set_user_profiles_updated_at on public.user_profiles;
create trigger set_user_profiles_updated_at
  before update on public.user_profiles
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 9. AI Chat & Voice Assistant History
-- ============================================================================
create table if not exists public.ai_chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  channel text not null default 'voice-assistant',
  language text not null default 'English',
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

alter table public.ai_chat_messages enable row level security;

drop policy if exists "Users can view own chat messages or admin" on public.ai_chat_messages;
create policy "Users can view own chat messages or admin"
  on public.ai_chat_messages
  for select
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin());

drop policy if exists "Users can insert own chat messages" on public.ai_chat_messages;
create policy "Users can insert own chat messages"
  on public.ai_chat_messages
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own chat messages or admin" on public.ai_chat_messages;
create policy "Users can delete own chat messages or admin"
  on public.ai_chat_messages
  for delete
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin());

-- ============================================================================
-- 10. AI Tool Runs, Saved Documents & Generated Reports
-- ============================================================================
create table if not exists public.ai_tool_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tool_id text not null,
  tool_name text not null,
  title text not null,
  prompt_summary text not null default '',
  output_content text not null default '',
  output_image_url text not null default '',
  created_at timestamptz not null default now()
);

alter table public.ai_tool_runs enable row level security;

drop policy if exists "Users can view own tool runs or admin" on public.ai_tool_runs;
create policy "Users can view own tool runs or admin"
  on public.ai_tool_runs
  for select
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin());

drop policy if exists "Users can insert own tool runs" on public.ai_tool_runs;
create policy "Users can insert own tool runs"
  on public.ai_tool_runs
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own tool runs or admin" on public.ai_tool_runs;
create policy "Users can delete own tool runs or admin"
  on public.ai_tool_runs
  for delete
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin());

-- ============================================================================
-- 12. User Uploaded Files & Download History
-- ============================================================================
create table if not exists public.user_files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  file_size integer not null default 0,
  mime_type text not null default '',
  storage_path text not null default '',
  public_url text not null default '',
  source_context text not null default 'ai-tools',
  created_at timestamptz not null default now()
);

alter table public.user_files enable row level security;

drop policy if exists "Users can view own files or admin" on public.user_files;
create policy "Users can view own files or admin"
  on public.user_files
  for select
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin());

drop policy if exists "Users can insert own files" on public.user_files;
create policy "Users can insert own files"
  on public.user_files
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own files or admin" on public.user_files;
create policy "Users can delete own files or admin"
  on public.user_files
  for delete
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin());

create table if not exists public.download_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_title text not null,
  export_format text not null check (export_format in ('PDF', 'DOCX', 'TXT', 'PNG', 'HTML')),
  source_section text not null default 'AI Studio',
  created_at timestamptz not null default now()
);

alter table public.download_history enable row level security;

drop policy if exists "Users can view own downloads or admin" on public.download_history;
create policy "Users can view own downloads or admin"
  on public.download_history
  for select
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin());

drop policy if exists "Users can insert own downloads" on public.download_history;
create policy "Users can insert own downloads"
  on public.download_history
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- ============================================================================
-- 13. AI Tools Configuration (Admin Managed)
-- ============================================================================
create table if not exists public.ai_tools_config (
  id text primary key,
  name text not null,
  category text not null,
  description text not null,
  is_enabled boolean not null default true,
  daily_limit integer not null default 30,
  sort_order integer not null default 10,
  updated_at timestamptz not null default now()
);

alter table public.ai_tools_config enable row level security;

drop policy if exists "Public can read ai_tools_config" on public.ai_tools_config;
create policy "Public can read ai_tools_config"
  on public.ai_tools_config
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage ai_tools_config" on public.ai_tools_config;
drop policy if exists "Admins can insert ai_tools_config" on public.ai_tools_config;
create policy "Admins can insert ai_tools_config"
  on public.ai_tools_config
  for insert
  to authenticated
  with check (private.is_admin());

drop policy if exists "Admins can update ai_tools_config" on public.ai_tools_config;
create policy "Admins can update ai_tools_config"
  on public.ai_tools_config
  for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

drop policy if exists "Admins can delete ai_tools_config" on public.ai_tools_config;
create policy "Admins can delete ai_tools_config"
  on public.ai_tools_config
  for delete
  to authenticated
  using (private.is_admin());

insert into public.ai_tools_config (id, name, category, description, is_enabled, daily_limit, sort_order) values
('ai-chat-assistant', 'AI Chat Assistant', 'Productivity', 'Conversational AI assistant for research, ideation, and IT guidance.', true, 40, 1),
('ai-coding-assistant', 'AI Coding Assistant', 'Engineering', 'Generate, refactor, debug, and explain code across multiple languages.', true, 40, 2),
('ai-website-builder', 'AI Website Builder', 'Web Studio', 'Generate responsive HTML/Tailwind/React page blueprints and copy.', true, 25, 3),
('ai-image-generator', 'AI Image Generator', 'Creative', 'Generate concept visuals and marketing graphics via backend AI image APIs.', true, 15, 4),
('ai-resume-builder', 'AI Resume Builder', 'Career', 'Craft ATS-friendly resumes, summaries, and skill bullet points.', true, 25, 5),
('ai-pdf-analyzer', 'AI PDF Analyzer', 'Documents', 'Extract and analyze PDF and DOCX documents for insights and summaries.', true, 30, 6),
('ai-business-idea-generator', 'AI Business Idea Generator', 'Strategy', 'Generate startup ideas, value propositions, and MVP validation plans.', true, 30, 7),
('ai-project-planner', 'AI Project Planner', 'Management', 'Break down projects into milestones, sprint tasks, and risk registers.', true, 30, 8),
('ai-content-writer', 'AI Content Writer', 'Marketing', 'Write blog posts, landing page copy, product descriptions, and social posts.', true, 40, 9),
('ai-ppt-assistant', 'AI PPT Assistant', 'Presentations', 'Create slide-by-slide presentation outlines, talking points, and visual cues.', true, 30, 10)
on conflict (id) do nothing;

-- ============================================================================
-- 14. Editable Website Content (Admin Managed)
-- ============================================================================
create table if not exists public.site_content (
  key text primary key,
  title text not null,
  body text not null,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

drop policy if exists "Public can read site_content" on public.site_content;
create policy "Public can read site_content"
  on public.site_content
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage site_content" on public.site_content;
drop policy if exists "Admins can insert site_content" on public.site_content;
create policy "Admins can insert site_content"
  on public.site_content
  for insert
  to authenticated
  with check (private.is_admin());

drop policy if exists "Admins can update site_content" on public.site_content;
create policy "Admins can update site_content"
  on public.site_content
  for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

drop policy if exists "Admins can delete site_content" on public.site_content;
create policy "Admins can delete site_content"
  on public.site_content
  for delete
  to authenticated
  using (private.is_admin());

insert into public.site_content (key, title, body) values
('home_hero_intro', 'Homepage Hero Intro', 'TECHNEST is a creative technology, AI productivity, and digital development studio crafting futuristic websites, full-stack applications, student AI tools, and high-impact brand visuals.'),
('ai_hub_banner', 'AI Hub Banner Subtitle', 'Unified AI productivity workspace for students, creators, developers, and growing businesses — powered by secure backend LLM pipelines.')
on conflict (key) do nothing;

-- ============================================================================
-- 15. AI Usage & Cost Logs (Rate Limiting + Admin Analytics)
-- ============================================================================
create table if not exists public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  actor_key text not null,
  endpoint text not null,
  tool_id text not null default '',
  model text not null default '',
  prompt_tokens integer not null default 0,
  completion_tokens integer not null default 0,
  estimated_cost_usd numeric(10, 6) not null default 0,
  status text not null default 'ok',
  created_at timestamptz not null default now()
);

alter table public.ai_usage_logs enable row level security;

drop policy if exists "Admins can view ai_usage_logs" on public.ai_usage_logs;
create policy "Admins can view ai_usage_logs"
  on public.ai_usage_logs
  for select
  to authenticated
  using (private.is_admin() or (select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- 16. Performance Indexes (Foreign Keys, Filtering & Rate-Limiting)
-- ----------------------------------------------------------------------------
create index if not exists idx_projects_sort_order on public.projects (sort_order asc, created_at desc);
create index if not exists idx_project_orders_created_at on public.project_orders (created_at desc);
create index if not exists idx_ai_chat_messages_user_id on public.ai_chat_messages (user_id, created_at desc);
create index if not exists idx_ai_tool_runs_user_id on public.ai_tool_runs (user_id, created_at desc);
create index if not exists idx_user_files_user_id on public.user_files (user_id, created_at desc);
create index if not exists idx_download_history_user_id on public.download_history (user_id, created_at desc);
create index if not exists idx_ai_usage_logs_user_id on public.ai_usage_logs (user_id);
create index if not exists idx_ai_usage_logs_actor_created on public.ai_usage_logs (actor_key, created_at desc);

-- ----------------------------------------------------------------------------
-- 17. Explicit Data API Role Grants (RLS enforces row-level authorization)
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;
grant select on public.admin_users to authenticated;
grant select on public.projects, public.posters, public.ai_tools_config, public.site_content to anon;
grant select, insert, update, delete on public.projects, public.posters, public.ai_tools_config, public.site_content to authenticated;
grant insert on public.project_orders to anon;
grant select, insert, update, delete on public.project_orders to authenticated, service_role;
grant select, insert, update on public.user_profiles to authenticated;
grant select, insert, delete on public.ai_chat_messages, public.ai_tool_runs, public.user_files to authenticated;
grant select, insert on public.download_history to authenticated;
grant select on public.ai_usage_logs to authenticated;
