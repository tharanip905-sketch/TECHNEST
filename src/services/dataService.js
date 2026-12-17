import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';
import { auth, db, functionsBaseUrl, isFirebaseConfigured, storage } from '../firebase';
import { INITIAL_POSTERS, INITIAL_PROJECTS } from '../data/initialCatalog';
import { generateOrderCode, validateOrderFile } from '../utils/validation';

function requireFirebase() {
  if (!isFirebaseConfigured || !db) {
    throw new Error(
      'Firebase backend is not configured yet. Please add your VITE_FIREBASE_* keys to .env and deploy firestore.rules.'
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

async function getFirebaseBearerHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  if (auth?.currentUser) {
    try {
      const token = await auth.currentUser.getIdToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // ignore if token unavailable
    }
  }
  return headers;
}

// ----------------------------------------------------------------------------
// Public Catalog Reads (Local Case Studies & Starter Catalog on Public Pages)
// ----------------------------------------------------------------------------
export async function fetchProjects() {
  return { data: INITIAL_PROJECTS, source: 'local-catalog', error: null };
}

export async function fetchProjectBySlug(slug) {
  const found = INITIAL_PROJECTS.find((p) => p.slug === slug) || null;
  return { data: found, source: 'local-catalog', error: null };
}

export async function fetchAdminProjects() {
  if (!isFirebaseConfigured || !db) {
    return { data: [], source: 'local-catalog', error: null };
  }

  try {
    const q = query(collection(db, 'projects'), orderBy('sort_order', 'asc'));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return { data: items, source: 'firestore', error: null };
  } catch (err) {
    return {
      data: [],
      source: 'firestore-unavailable',
      error: err instanceof Error ? err.message : 'Unable to load projects from Firestore.',
    };
  }
}

export async function fetchPosters() {
  if (!isFirebaseConfigured || !db) {
    return { data: INITIAL_POSTERS, source: 'local-catalog', error: null };
  }

  try {
    const q = query(collection(db, 'posters'), orderBy('created_at', 'desc'));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return {
      data: items.length > 0 ? items : INITIAL_POSTERS,
      source: items.length > 0 ? 'firestore' : 'local-catalog',
      error: null,
    };
  } catch (err) {
    return {
      data: INITIAL_POSTERS,
      source: 'fallback-on-error',
      error: err instanceof Error ? err.message : 'Unable to load posters from Firestore.',
    };
  }
}

// ----------------------------------------------------------------------------
// Project Order Attachments, Creation & Cloud Function Email Notifications
// ----------------------------------------------------------------------------
export async function uploadOrderAttachment(file, orderCode) {
  requireFirebase();
  if (!storage) {
    throw new Error('Firebase Storage is not initialized.');
  }
  const check = validateOrderFile(file);
  if (!check.valid) {
    throw new Error(check.error);
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const objectPath = `order-uploads/${orderCode}/${Date.now()}-${safeName}`;
  const targetRef = storageRef(storage, objectPath);

  await uploadBytes(targetRef, file, {
    contentType: file.type || 'application/octet-stream',
  });
  const url = await getDownloadURL(targetRef);

  return {
    name: file.name,
    size: file.size,
    type: file.type || 'application/octet-stream',
    url,
  };
}

async function triggerOrderEmailNotification(
  orderCode,
  { mode = 'initial', forceRetry = false, order = null } = {}
) {
  const payload = { orderCode, mode, forceRetry, ...(order ? { order } : {}) };

  // 1. Primary path: Vercel Serverless Function (/api/order-notification) using RESEND_API_KEY + Supabase
  try {
    const apiResp = await fetch('/api/order-notification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (apiResp.status !== 404) {
      const apiData = await apiResp.json().catch(() => ({}));
      if (!apiResp.ok) {
        return {
          adminEmailStatus: 'failed',
          customerEmailStatus: apiData?.customerEmailStatus || 'admin_only',
          reason: apiData?.reason || `Order notification service returned HTTP ${apiResp.status}.`,
        };
      }
      return {
        adminEmailStatus: apiData?.adminEmailStatus || 'pending',
        customerEmailStatus: apiData?.customerEmailStatus || 'admin_only',
        reason: apiData?.reason || '',
      };
    }
  } catch {
    // Fall through to Supabase Edge Function when running without Vercel /api
  }

  // 2. Fallback for local Vite dev (`npm run dev`): Supabase Edge Function
  const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('your-project-id')) {
    try {
      const resp = await fetch(`${supabaseUrl}/functions/v1/send-order-notification`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${supabaseAnonKey}`,
        },
        body: JSON.stringify({ orderCode, mode, forceRetry }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        return {
          adminEmailStatus: 'failed',
          customerEmailStatus: 'admin_only',
          reason: data?.reason || `Email service returned HTTP ${resp.status}.`,
        };
      }
      return {
        adminEmailStatus: data?.adminEmailStatus || 'pending',
        customerEmailStatus: data?.customerEmailStatus || 'admin_only',
        reason: data?.reason || '',
      };
    } catch (err) {
      return {
        adminEmailStatus: 'failed',
        customerEmailStatus: 'admin_only',
        reason: err instanceof Error ? err.message : 'Unable to reach order email service.',
      };
    }
  }

  return {
    adminEmailStatus: 'not_configured',
    customerEmailStatus: 'admin_only',
    reason: 'Order email notification endpoint is not reachable.',
  };
}

export async function submitContactMessage({
  name,
  email,
  phone,
  service,
  message,
  submissionKey = '',
}) {
  const submittedAt = new Date().toISOString();
  const payload = {
    mode: 'contact',
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    service: service.trim(),
    message: message.trim(),
    submissionKey,
    submittedAt,
  };

  // Primary backend: Vercel Serverless API (/api/contact) using server-side RESEND_API_KEY
  let apiResp = null;
  try {
    apiResp = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    apiResp = null;
  }

  if (apiResp && apiResp.status !== 404) {
    const apiData = await apiResp.json().catch(() => ({}));
    if (!apiResp.ok || !apiData?.saved) {
      throw new Error(apiData?.reason || 'Unable to submit your contact message right now.');
    }
    return {
      saved: true,
      submittedAt: apiData.submittedAt || submittedAt,
      duplicatePrevented: Boolean(apiData.duplicatePrevented),
      adminEmailStatus: apiData.adminEmailStatus || 'pending',
      emailReason: apiData.reason || '',
    };
  }

  // Fallback for local Vite dev (`npm run dev` without Vercel runtime): Supabase Edge Function
  const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

  if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('your-project-id')) {
    throw new Error(
      'Contact email service is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
    );
  }

  const resp = await fetch(`${supabaseUrl}/functions/v1/send-order-notification`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${supabaseAnonKey}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data?.saved) {
    throw new Error(data?.reason || 'Unable to submit your contact message right now.');
  }

  return {
    saved: true,
    submittedAt: data.submittedAt || submittedAt,
    duplicatePrevented: Boolean(data.duplicatePrevented),
    adminEmailStatus: data.adminEmailStatus || 'pending',
    emailReason: data.reason || '',
  };
}

export async function submitProjectOrder(formData, files = [], providedOrderCode = '') {
  requireFirebase();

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
    id: orderCode,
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
    created_at: submittedAt,
    updated_at: submittedAt,
  };

  try {
    // Public users may only `create` new `project_orders/{orderCode}` docs (cannot overwrite existing docs)
    await setDoc(doc(db, 'project_orders', orderCode), payload);
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error(
        `Order ${orderCode} could not be saved because Firestore rejected duplicate or unauthorized writes.`
      );
    }
    throw new Error(err?.message || 'Unable to save project order to Cloud Firestore.');
  }

  const emailResult = await triggerOrderEmailNotification(orderCode, {
    mode: 'initial',
    order: payload,
  });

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
  requireFirebase();
  if (!storage) {
    throw new Error('Firebase Storage is not initialized.');
  }

  if (!file) throw new Error('No file selected for upload.');
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files (PNG, JPG, WebP, SVG) are supported.');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Image size must be 10 MB or smaller.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
  const safeName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const targetRef = storageRef(storage, safeName);

  await uploadBytes(targetRef, file, { contentType: file.type });
  return getDownloadURL(targetRef);
}

// ----------------------------------------------------------------------------
// Admin CRUD: Projects (Cloud Firestore)
// ----------------------------------------------------------------------------
export async function createProject(project) {
  requireFirebase();
  const slug = project.slug
    ? slugify(project.slug)
    : `${slugify(project.title)}-${Date.now().toString().slice(-4)}`;
  const now = new Date().toISOString();

  const payload = {
    slug,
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
    created_at: now,
    updated_at: now,
  };

  await setDoc(doc(db, 'projects', slug), payload);
  return { id: slug, ...payload };
}

export async function updateProject(id, updates) {
  requireFirebase();
  const patch = {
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
    updated_at: new Date().toISOString(),
  };

  await updateDoc(doc(db, 'projects', id), patch);
  return { id, ...patch };
}

export async function deleteProject(id) {
  requireFirebase();
  await deleteDoc(doc(db, 'projects', id));
}

// ----------------------------------------------------------------------------
// Admin CRUD: Posters (Cloud Firestore)
// ----------------------------------------------------------------------------
export async function createPoster(poster) {
  requireFirebase();
  const now = new Date().toISOString();
  const payload = {
    title: poster.title.trim(),
    description: (poster.description || '').trim(),
    category: (poster.category || 'Brand Campaign').trim(),
    image_url: (poster.image_url || '').trim(),
    downloadable: Boolean(poster.downloadable),
    created_at: now,
    updated_at: now,
  };

  const docRef = await addDoc(collection(db, 'posters'), payload);
  return { id: docRef.id, ...payload };
}

export async function updatePoster(id, updates) {
  requireFirebase();
  const patch = {
    title: updates.title.trim(),
    description: (updates.description || '').trim(),
    category: (updates.category || 'Brand Campaign').trim(),
    image_url: (updates.image_url || '').trim(),
    downloadable: Boolean(updates.downloadable),
    updated_at: new Date().toISOString(),
  };

  await updateDoc(doc(db, 'posters', id), patch);
  return { id, ...patch };
}

export async function deletePoster(id) {
  requireFirebase();
  await deleteDoc(doc(db, 'posters', id));
}

// ----------------------------------------------------------------------------
// Admin CRUD: Project Orders (Cloud Firestore)
// ----------------------------------------------------------------------------
export async function fetchProjectOrders() {
  requireFirebase();
  const q = query(collection(db, 'project_orders'), orderBy('created_at', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function updateProjectOrder(id, { order_status, quotation_notes, internal_notes }) {
  requireFirebase();
  const patch = {
    order_status,
    quotation_notes: (quotation_notes || '').trim(),
    internal_notes: (internal_notes || '').trim(),
    updated_at: new Date().toISOString(),
  };

  await updateDoc(doc(db, 'project_orders', id), patch);
  fetch('/api/order-notification', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderCode: id, mode: 'sync_status', ...patch }),
  }).catch(() => {});
  return { id, ...patch };
}

export async function updateProjectOrderEmailMeta(
  id,
  { adminEmailStatus, customerEmailStatus, emailReason = '' }
) {
  requireFirebase();
  const patch = {
    ...(adminEmailStatus ? { admin_email_status: adminEmailStatus } : {}),
    ...(customerEmailStatus ? { customer_email_status: customerEmailStatus } : {}),
    email_error: String(emailReason || '').trim(),
    updated_at: new Date().toISOString(),
  };
  await updateDoc(doc(db, 'project_orders', id), patch).catch(() => {});
  return patch;
}

export async function sendOrderStatusUpdateEmail(orderCode, order = null) {
  requireFirebase();
  return triggerOrderEmailNotification(orderCode, { mode: 'status_update', forceRetry: true, order });
}

export async function retryInitialOrderEmails(orderCode, order = null) {
  requireFirebase();
  return triggerOrderEmailNotification(orderCode, { mode: 'initial', forceRetry: true, order });
}

export async function deleteProjectOrder(id) {
  requireFirebase();
  await deleteDoc(doc(db, 'project_orders', id));
}

// ----------------------------------------------------------------------------
// Admin Helper: Seed Starter Catalog & Content into Cloud Firestore
// ----------------------------------------------------------------------------
const DEFAULT_AI_TOOLS_CONFIG = [
  {
    id: 'ai-chat-assistant',
    name: 'AI Chat Assistant',
    category: 'Productivity',
    description: 'Conversational AI assistant for research, ideation, and IT guidance.',
    is_enabled: true,
    daily_limit: 40,
    sort_order: 1,
  },
  {
    id: 'ai-project-assistant',
    name: 'AI Project Assistant',
    category: 'Scoping',
    description: 'Convert client goals into structured technical requirements and stacks.',
    is_enabled: true,
    daily_limit: 40,
    sort_order: 2,
  },
  {
    id: 'ai-website-builder',
    name: 'AI Website Planner',
    category: 'Web Studio',
    description: 'Generate responsive sitemaps and section architectures.',
    is_enabled: true,
    daily_limit: 25,
    sort_order: 3,
  },
  {
    id: 'ai-design-assistant',
    name: 'AI Design Assistant',
    category: 'UI/UX',
    description: 'Recommend accessible enterprise design tokens and typography hierarchy.',
    is_enabled: true,
    daily_limit: 30,
    sort_order: 4,
  },
  {
    id: 'ai-project-planner',
    name: 'AI Project Estimator',
    category: 'Planning',
    description: 'Estimate phased sprint milestones and delivery drivers.',
    is_enabled: true,
    daily_limit: 30,
    sort_order: 5,
  },
];

const DEFAULT_SITE_CONTENT = [
  {
    key: 'home_hero_intro',
    title: 'Homepage Hero Intro',
    body: 'TECHNEST is a creative technology, AI productivity, and digital development studio crafting futuristic websites, full-stack applications, student AI tools, and high-impact brand visuals.',
  },
  {
    key: 'ai_hub_banner',
    title: 'AI Hub Banner Subtitle',
    body: 'Unified AI productivity workspace for students, creators, developers, and growing businesses — powered by secure Firebase Cloud Functions pipelines.',
  },
];

export async function seedInitialCatalogToFirestore() {
  requireFirebase();
  const now = new Date().toISOString();

  await Promise.all(
    INITIAL_PROJECTS.map(({ id, ...rest }) =>
      setDoc(
        doc(db, 'projects', rest.slug),
        {
          ...rest,
          created_at: now,
          updated_at: now,
        },
        { merge: true }
      )
    )
  );

  const postersSnap = await getDocs(query(collection(db, 'posters'), limit(1)));
  if (postersSnap.empty) {
    await Promise.all(
      INITIAL_POSTERS.map(({ id, isPlaceholder, ...rest }) =>
        setDoc(
          doc(db, 'posters', id),
          {
            ...rest,
            created_at: now,
            updated_at: now,
          },
          { merge: true }
        )
      )
    );
  }

  await Promise.all(
    DEFAULT_AI_TOOLS_CONFIG.map((tool) =>
      setDoc(doc(db, 'ai_tools_config', tool.id), { ...tool, updated_at: now }, { merge: true })
    )
  );

  await Promise.all(
    DEFAULT_SITE_CONTENT.map((entry) =>
      setDoc(doc(db, 'site_content', entry.key), { ...entry, updated_at: now }, { merge: true })
    )
  );
}
