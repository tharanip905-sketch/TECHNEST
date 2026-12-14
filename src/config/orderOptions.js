export const ORDER_STEPS = [
  { id: 1, title: 'Personal Details', shortLabel: 'Personal' },
  { id: 2, title: 'Service & Project Selection', shortLabel: 'Service' },
  { id: 3, title: 'Requirements, Design & Features', shortLabel: 'Requirements' },
  { id: 4, title: 'Budget, Timeline & Files', shortLabel: 'Budget & Files' },
  { id: 5, title: 'Final Review and Submission', shortLabel: 'Review' },
];

export const ORDER_DESIGN_PREFERENCES = [
  'Executive Dark Navy & Electric Blue (TECHNEST Style)',
  'Minimal Light Corporate UI',
  'Dual Light + Dark Theme Support',
  'Match Reference Website Style',
  'Custom Brand Guidelines (Files Attached)',
];

export const ORDER_PROJECT_OPTIONS = [
  'Website Development',
  'E-commerce Website',
  'Student Attendance Management System',
  'Bakery Billing System',
  'Agri Linkage',
  'Responsive Product Pricing Cards',
  'Custom Software',
  'Other Projects',
];

export const ORDER_STATUSES = [
  'Order Received',
  'Under Review',
  'Discussion Required',
  'Quotation Sent',
  'Payment Pending',
  'Project Confirmed',
  'In Progress',
  'Completed',
];

export const ORDER_FEATURE_OPTIONS = [
  'Responsive Mobile & Desktop Layout',
  'Admin Dashboard & Management',
  'User Authentication & Login',
  'Database & Cloud Storage',
  'WhatsApp & Email Notifications',
  'Payment / Billing & Invoice System',
  'Search & Category Filtering',
  'Reports & Analytics Export',
];

export const ORDER_BUDGET_OPTIONS = [
  'Starter Budget (Expectation Only)',
  'Standard Business Budget (Expectation Only)',
  'Advanced Full-Stack / Custom Software Budget (Expectation Only)',
  'Prefer to Discuss Budget First',
];

export function mapIncomingToOrderProject(incoming = '') {
  const s = (incoming || '').trim();
  if (!s) return '';
  if (ORDER_PROJECT_OPTIONS.includes(s)) return s;

  const lower = s.toLowerCase();
  if (lower.includes('e-commerce') || lower.includes('ecommerce')) {
    return 'E-commerce Website';
  }
  if (lower.includes('attendance')) {
    return 'Student Attendance Management System';
  }
  if (lower.includes('bakery')) {
    return 'Bakery Billing System';
  }
  if (lower.includes('agri')) {
    return 'Agri Linkage';
  }
  if (lower.includes('pricing')) {
    return 'Responsive Product Pricing Cards';
  }
  if (lower.includes('voice') || lower.includes('ai')) {
    return 'Custom Software';
  }
  if (
    lower.includes('website') ||
    lower.includes('portfolio') ||
    lower.includes('seo') ||
    lower.includes('hosting') ||
    lower.includes('domain') ||
    lower.includes('maintenance')
  ) {
    return 'Website Development';
  }
  if (
    lower.includes('software') ||
    lower.includes('management') ||
    lower.includes('billing') ||
    lower.includes('inventory') ||
    lower.includes('hospital') ||
    lower.includes('library') ||
    lower.includes('fee')
  ) {
    return 'Custom Software';
  }
  return 'Other Projects';
}
