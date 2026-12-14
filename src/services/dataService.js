import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  INITIAL_PROJECTS,
  INITIAL_WEBSITES,
  INITIAL_POSTERS,
} from '../data/initialCatalog';
import {
  generateOrderCode,
  validateOrderFile,
} from '../utils/validation';

const STORAGE_BUCKET = 'technest-media';

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase backend is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file and run supabase/schema.sql.'
    );
  }
}

export function slugify(text) {
  return (
    (text || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `item-${Date.now()}`
  );
}

// ----------------------------------------------------------------------------
// Public Catalog Reads
// ----------------------------------------------------------------------------
export async function fetchProjects() {
  if (!isSupabaseConfigured || !supabase) {
    return { data: INITIAL_PROJECTS, source: 'local-catalog', error: null };
  }

  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    return { data: INITIAL_PROJECTS, source: 'fallback-on-error', error: error.message };
  }

  return { data: data || [], source: 'supabase', error: null };
}

export async function fetchProjectBySlug(slug) {
  if (!isSupabaseConfigured || !supabase) {
    const found = INITIAL_PROJECTS.find((p) => p.slug === slug) || null;
    return { data: found, source: 'local-catalog', error: null };
  }

  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error) {
    const fallback = INITIAL_PROJECTS.find((p) => p.slug === slug) || null;
    return { data: fallback, source: 'fallback-on-error', error: error.message };
  }

  return { data, source: 'supabase', error: null };
}

export async function fetchWebsites() {
  if (!isSupabaseConfigured || !supabase) {
    return { data: INITIAL_WEBSITES, source: 'local-catalog', error: null };
  }

  const { data, error } = await supabase
    .from('websites')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return { data: INITIAL_WEBSITES, source: 'fallback-on-error', error: error.message };
  }

  return { data: data || [], source: 'supabase', error: null };
}

export async function fetchPosters() {
  if (!isSupabaseConfigured || !supabase) {
    return { data: INITIAL_POSTERS, source: 'local-catalog', error: null };
  }

  const { data, error } = await supabase
    .from('posters')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return { data: INITIAL_POSTERS, source: 'fallback-on-error', error: error.message };
  }

  return {
    data: data && data.length > 0 ? data : INITIAL_POSTERS,
    source: data && data.length > 0 ? 'supabase' : 'local-catalog',
    error: null,
  };
}

// ----------------------------------------------------------------------------
// Project Order Attachments, Creation, Tracking & Notifications
// ----------------------------------------------------------------------------
export async function uploadOrderAttachment(file, orderCode) {
  requireSupabase();
  const check = validateOrderFile(file);
  if (!check.valid) {
    throw new Error(check.error);
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const objectPath = `order-uploads/${orderCode}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(objectPath, file, { cacheControl: '3600', upsert: false });

  if (uploadError) {
    throw new Error(`Failed to upload "${file.name}": ${uploadError.message}`);
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(objectPath);
  return {
    name: file.name,
    size: file.size,
    type: file.type || 'application/octet-stream',
    url: data.publicUrl,
  };
}

async function triggerOrderEmailNotification(
  orderCode,
  { mode = 'initial', forceRetry = false } = {}
) {
  if (!supabase) {
    return {
      adminEmailStatus: 'not_configured',
      customerEmailStatus: 'not_configured',
      reason: 'Supabase client is not configured.',
    };
  }

  try {
    const { data, error } = await supabase.functions.invoke('send-order-notification', {
      body: { orderCode, mode, forceRetry },
    });

    if (error) {
      return {
        adminEmailStatus: 'failed',
        customerEmailStatus: 'failed',
        reason: error.message || 'Email notification service is unreachable or not deployed yet.',
      };
    }

    return {
      adminEmailStatus: data?.adminEmailStatus || 'pending',
      customerEmailStatus: data?.customerEmailStatus || 'pending',
      reason: data?.reason || '',
    };
  } catch (err) {
    return {
      adminEmailStatus: 'failed',
      customerEmailStatus: 'failed',
      reason: err instanceof Error ? err.message : 'Unable to reach email notification service.',
    };
  }
}

export async function submitProjectOrder(formData, files = [], providedOrderCode = '') {
  requireSupabase();

  const orderCode = providedOrderCode || generateOrderCode();
  const submittedAt = new Date().toISOString();

  const uploadedFiles = [];
  for (const file of files) {
    if (file instanceof File) {
      const uploaded = await uploadOrderAttachment(file, orderCode);
      uploadedFiles.push(uploaded);
    }
  }

  const payload = {
    order_code: orderCode,
    customer_name: formData.customer_name.trim(),
    whatsapp_number: formData.whatsapp_number.trim(),
    customer_email: formData.customer_email.trim(),
    selected_project: formData.selected_project.trim(),
    project_title: formData.project_title.trim(),
    project_description: formData.project_description.trim(),
    required_features: Array.isArray(formData.required_features)
      ? formData.required_features
      : [],
    preferred_tech: (formData.preferred_tech || '').trim(),
    reference_link: (formData.reference_link || '').trim(),
    uploaded_files: uploadedFiles,
    expected_budget: (formData.expected_budget || '').trim(),
    preferred_completion_date: (formData.preferred_completion_date || '').trim(),
    additional_requirements: (formData.additional_requirements || '').trim(),
    order_status: 'Order Received',
    quotation_notes: '',
    internal_notes: '',
    admin_email_status: 'pending',
    customer_email_status: 'pending',
    email_error: '',
  };

  // Insert without .select() because public visitors cannot list project_orders
  const { error } = await supabase.from('project_orders').insert([payload]);

  if (error) {
    if (error.code === '23505') {
      throw new Error(
        `This project order (${orderCode}) was already submitted. Please start a new order if needed.`
      );
    }
    throw new Error(error.message || 'Unable to save project order to the database.');
  }

  // Trigger backend email notification; keep saved order even if email fails
  const emailResult = await triggerOrderEmailNotification(orderCode, { mode: 'initial' });

  return {
    orderCode,
    submittedAt,
    uploadedFiles,
    adminEmailStatus: emailResult.adminEmailStatus,
    customerEmailStatus: emailResult.customerEmailStatus,
    emailReason: emailResult.reason,
  };
}

// ----------------------------------------------------------------------------
// Admin Storage Upload
// ----------------------------------------------------------------------------
export async function uploadMediaFile(file, folder = 'uploads') {
  requireSupabase();

  if (!file) throw new Error('No file selected for upload.');
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files (PNG, JPG, WebP, SVG) are supported.');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Image size must be 10 MB or smaller.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
  const safeName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(safeName, file, { cacheControl: '3600', upsert: false });

  if (uploadError) throw new Error(uploadError.message);

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(safeName);
  return data.publicUrl;
}

// ----------------------------------------------------------------------------
// Admin CRUD: Projects
// ----------------------------------------------------------------------------
export async function createProject(project) {
  requireSupabase();
  const payload = {
    slug: project.slug
      ? slugify(project.slug)
      : `${slugify(project.title)}-${Date.now().toString().slice(-4)}`,
    title: project.title.trim(),
    short_description: project.short_description.trim(),
    full_description: (project.full_description || '').trim(),
    category: project.category.trim(),
    status: project.status,
    technologies: Array.isArray(project.technologies) ? project.technologies : [],
    thumbnail_url: (project.thumbnail_url || '').trim(),
    demo_url: (project.demo_url || '').trim(),
    github_url: (project.github_url || '').trim(),
    featured: Boolean(project.featured),
    sort_order: Number(project.sort_order) || 100,
  };

  const { data, error } = await supabase.from('projects').insert([payload]).select().single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateProject(id, updates) {
  requireSupabase();
  const { data, error } = await supabase
    .from('projects')
    .update({
      title: updates.title.trim(),
      short_description: updates.short_description.trim(),
      full_description: (updates.full_description || '').trim(),
      category: updates.category.trim(),
      status: updates.status,
      technologies: Array.isArray(updates.technologies) ? updates.technologies : [],
      thumbnail_url: (updates.thumbnail_url || '').trim(),
      demo_url: (updates.demo_url || '').trim(),
      github_url: (updates.github_url || '').trim(),
      featured: Boolean(updates.featured),
      sort_order: Number(updates.sort_order) || 100,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function deleteProject(id) {
  requireSupabase();
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ----------------------------------------------------------------------------
// Admin CRUD: Websites
// ----------------------------------------------------------------------------
export async function createWebsite(website) {
  requireSupabase();
  const payload = {
    title: website.title.trim(),
    description: website.description.trim(),
    category: (website.category || 'Web Application').trim(),
    status: website.status || 'Prototype',
    technologies: Array.isArray(website.technologies) ? website.technologies : [],
    screenshot_url: (website.screenshot_url || '').trim(),
    demo_url: (website.demo_url || '').trim(),
    github_url: (website.github_url || '').trim(),
  };

  const { data, error } = await supabase.from('websites').insert([payload]).select().single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateWebsite(id, updates) {
  requireSupabase();
  const { data, error } = await supabase
    .from('websites')
    .update({
      title: updates.title.trim(),
      description: updates.description.trim(),
      category: (updates.category || 'Web Application').trim(),
      status: updates.status || 'Prototype',
      technologies: Array.isArray(updates.technologies) ? updates.technologies : [],
      screenshot_url: (updates.screenshot_url || '').trim(),
      demo_url: (updates.demo_url || '').trim(),
      github_url: (updates.github_url || '').trim(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function deleteWebsite(id) {
  requireSupabase();
  const { error } = await supabase.from('websites').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ----------------------------------------------------------------------------
// Admin CRUD: Posters
// ----------------------------------------------------------------------------
export async function createPoster(poster) {
  requireSupabase();
  const payload = {
    title: poster.title.trim(),
    description: (poster.description || '').trim(),
    category: (poster.category || 'Brand Campaign').trim(),
    image_url: (poster.image_url || '').trim(),
    downloadable: Boolean(poster.downloadable),
  };

  const { data, error } = await supabase.from('posters').insert([payload]).select().single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updatePoster(id, updates) {
  requireSupabase();
  const { data, error } = await supabase
    .from('posters')
    .update({
      title: updates.title.trim(),
      description: (updates.description || '').trim(),
      category: (updates.category || 'Brand Campaign').trim(),
      image_url: (updates.image_url || '').trim(),
      downloadable: Boolean(updates.downloadable),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function deletePoster(id) {
  requireSupabase();
  const { error } = await supabase.from('posters').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ----------------------------------------------------------------------------
// Admin CRUD: Project Orders
// ----------------------------------------------------------------------------
export async function fetchProjectOrders() {
  requireSupabase();
  const { data, error } = await supabase
    .from('project_orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
}

export async function updateProjectOrder(id, { order_status, quotation_notes, internal_notes }) {
  requireSupabase();
  const { data, error } = await supabase
    .from('project_orders')
    .update({
      order_status,
      quotation_notes: (quotation_notes || '').trim(),
      internal_notes: (internal_notes || '').trim(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function sendOrderStatusUpdateEmail(orderCode) {
  requireSupabase();
  return triggerOrderEmailNotification(orderCode, { mode: 'status_update', forceRetry: true });
}

export async function retryInitialOrderEmails(orderCode) {
  requireSupabase();
  return triggerOrderEmailNotification(orderCode, { mode: 'initial', forceRetry: true });
}

export async function deleteProjectOrder(id) {
  requireSupabase();
  const { error } = await supabase.from('project_orders').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ----------------------------------------------------------------------------
// Admin Helper: Seed Starter Catalog
// ----------------------------------------------------------------------------
export async function seedInitialCatalogToSupabase() {
  requireSupabase();

  const projectRows = INITIAL_PROJECTS.map(({ id, ...rest }) => rest);
  const { error: projErr } = await supabase
    .from('projects')
    .upsert(projectRows, { onConflict: 'slug' });
  if (projErr) throw new Error(projErr.message);

  const { data: existingWebsites } = await supabase.from('websites').select('id').limit(1);
  if (!existingWebsites || existingWebsites.length === 0) {
    const websiteRows = INITIAL_WEBSITES.map(({ id, ...rest }) => rest);
    const { error: webErr } = await supabase.from('websites').insert(websiteRows);
    if (webErr) throw new Error(webErr.message);
  }
}
