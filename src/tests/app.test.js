import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import ProjectOrderSuccessCard from '../components/ProjectOrderSuccessCard';
import { INITIAL_PROJECTS, INITIAL_WEBSITES, INITIAL_POSTERS } from '../data/initialCatalog';
import { SERVICES_LIST, BRAND_CONFIG } from '../config/siteConfig';
import {
  OFFICIAL_CONTACT,
  buildMailtoHref,
  buildWhatsAppHref,
  buildWhatsAppMessage,
} from '../config/contactConfig';
import {
  ORDER_STEPS,
  ORDER_PROJECT_OPTIONS,
  ORDER_STATUSES,
  mapIncomingToOrderProject,
} from '../config/orderOptions';
import { filterProjects, filterPosters } from '../utils/filtering';
import { getSeoMetaForPath } from '../utils/seo';
import {
  validateOrderStep,
  validateOrderForm,
  validateOrderFile,
  generateOrderCode,
  isValidMobileNumber,
  isValidOptionalHttpUrl,
} from '../utils/validation';

describe('TECHNEST Platform & Project Order Suite', () => {
  it('includes 30 non-concept catalog projects including all 8 custom software systems and 4 featured case studies', () => {
    expect(INITIAL_PROJECTS).toHaveLength(30);

    const requiredSystemsAndCaseStudies = [
      'Student Attendance Management System',
      'Student Management System',
      'Employee Management System',
      'Inventory Management System',
      'Billing Management System',
      'Hospital Management System',
      'Library Management System',
      'Fee Management System',
      'Responsive Product Pricing Cards',
      'Bakery Billing System',
      'AI Voice Assistant',
    ];
    const titles = INITIAL_PROJECTS.map((p) => p.title);
    for (const name of requiredSystemsAndCaseStudies) {
      expect(titles).toContain(name);
    }

    const featuredCaseStudies = INITIAL_PROJECTS.filter((p) => p.isCaseStudy);
    expect(featuredCaseStudies).toHaveLength(4);

    for (const project of INITIAL_PROJECTS) {
      expect(['Completed', 'Prototype', 'Demo Project']).toContain(project.status);
      expect(project.demo_url).toBe('');
      expect(project.github_url).toBe('');
    }

    expect(INITIAL_WEBSITES).toHaveLength(3);
    for (const site of INITIAL_WEBSITES) {
      expect(['Completed', 'Prototype', 'Demo Project']).toContain(site.status);
    }
  });

  it('includes all 15 required digital services', () => {
    expect(SERVICES_LIST).toHaveLength(15);
    expect(SERVICES_LIST.map((s) => s.title)).toContain('AI Integration Services');
    expect(SERVICES_LIST.map((s) => s.title)).toContain('Domain Registration');
    expect(SERVICES_LIST.map((s) => s.title)).toContain('Web Hosting');
  });

  it('uses the unmodified official logo path', () => {
    expect(BRAND_CONFIG.logoPath).toBe('/images/technest-logo.jpg');
  });

  it('filters projects and posters accurately', () => {
    const bakery = filterProjects(INITIAL_PROJECTS, { search: 'Bakery Billing System' });
    expect(bakery).toHaveLength(1);
    expect(bakery[0].title).toBe('Bakery Billing System');

    const samplePosters = [
      { title: 'Brand Launch', description: 'Neon poster', category: 'Brand Campaign' },
      { title: 'Summit 2026', description: 'Event art', category: 'Tech Event' },
    ];
    expect(filterPosters(samplePosters, { category: 'Tech Event' })).toHaveLength(1);
    expect(filterPosters(samplePosters, { search: 'neon' })).toHaveLength(1);
  });

  it('validates 5-step Project Order form, 7 project options, 8 internal statuses, files, and order codes', () => {
    expect(ORDER_STEPS).toHaveLength(5);
    expect(ORDER_PROJECT_OPTIONS).toEqual([
      'Website Development',
      'E-commerce Website',
      'Student Attendance Management System',
      'Bakery Billing System',
      'Responsive Product Pricing Cards',
      'Custom Software',
      'Other Projects',
    ]);
    expect(ORDER_STATUSES).toEqual([
      'Order Received',
      'Under Review',
      'Discussion Required',
      'Quotation Sent',
      'Payment Pending',
      'Project Confirmed',
      'In Progress',
      'Completed',
    ]);

    expect(mapIncomingToOrderProject('Bakery Billing System')).toBe('Bakery Billing System');
    expect(mapIncomingToOrderProject('E-commerce Development')).toBe('E-commerce Website');

    expect(isValidMobileNumber('+91 9876543210')).toBe(true);
    expect(isValidMobileNumber('98765')).toBe(false);

    expect(isValidOptionalHttpUrl('')).toBe(true);
    expect(isValidOptionalHttpUrl('https://drive.google.com/file/d/abc123/view')).toBe(true);
    expect(isValidOptionalHttpUrl('javascript:alert(1)')).toBe(false);

    expect(validateOrderFile({ name: 'spec.pdf', size: 1024 }).valid).toBe(true);
    expect(validateOrderFile({ name: 'bad.exe', size: 1024 }).valid).toBe(false);
    expect(validateOrderFile({ name: 'huge.zip', size: 20 * 1024 * 1024 }).valid).toBe(false);

    const step1Invalid = validateOrderStep(1, {
      customer_name: '',
      whatsapp_number: '123',
      customer_email: 'not-email',
    });
    expect(step1Invalid.isValid).toBe(false);
    expect(step1Invalid.errors.customer_name).toBeTruthy();
    expect(step1Invalid.errors.whatsapp_number).toBeTruthy();
    expect(step1Invalid.errors.customer_email).toBeTruthy();

    const validFull = validateOrderForm({
      customer_name: 'Alex Morgan',
      whatsapp_number: '+91 9876543210',
      customer_email: 'alex@example.com',
      selected_project: 'Bakery Billing System',
      project_title: 'SweetCrust POS',
      project_description: 'Need daily bakery billing, GST invoices, and sales tracking.',
      reference_link: 'https://example.com',
      expected_budget: 'Standard Business Budget (Expectation Only)',
    });
    expect(validFull.isValid).toBe(true);

    const code = generateOrderCode(new Date('2026-12-12T10:00:00Z'));
    expect(code).toMatch(/^TN-ORD-20261212-[A-Z0-9]{4}$/);
  });

  it('configures exact official email technestdigitals1625@gmail.com, WhatsApp numbers, Instagram, and LinkedIn links', () => {
    expect(OFFICIAL_CONTACT.primaryEmail).toBe('technestdigitals1625@gmail.com');
    expect(OFFICIAL_CONTACT.emails.map((e) => e.address)).toEqual([
      'technestdigitals1625@gmail.com',
    ]);

    const mailto1 = buildMailtoHref(OFFICIAL_CONTACT.emails[0].address);
    expect(mailto1).toContain('mailto:technestdigitals1625@gmail.com?subject=');
    expect(decodeURIComponent(mailto1.split('subject=')[1])).toBe('TECHNEST – New Project Order');

    expect(OFFICIAL_CONTACT.whatsappNumbers.map((w) => w.digits)).toEqual([
      '918270430051',
      '916382626967',
    ]);

    const defaultMsg = buildWhatsAppMessage();
    expect(defaultMsg).toContain('Hello TECHNEST!');

    const projectHref = buildWhatsAppHref('918270430051', {
      projectName: 'Bakery Billing System',
    });
    expect(decodeURIComponent(projectHref)).toContain('Bakery Billing System');

    expect(OFFICIAL_CONTACT.socials.instagram.url).toBe(
      'https://www.instagram.com/technest_digital?knvt=cjQxNm9vMTM3ZXFw'
    );
    expect(OFFICIAL_CONTACT.socials.linkedin).toHaveLength(2);
  });

  it('renders ProjectOrderSuccessCard with required Thank You text, Order Received badge, and Back to Home link', () => {
    const html = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(ProjectOrderSuccessCard, {
          receipt: {
            orderCode: 'TN-ORD-20261212-AB12',
            selectedProject: 'Bakery Billing System',
            projectTitle: 'SweetCrust Billing',
            customerEmail: 'alex@example.com',
            submittedAt: '2026-12-12T07:15:00.000Z',
            adminEmailStatus: 'sent',
            customerEmailStatus: 'sent',
          },
          onReset: () => {},
        })
      )
    );

    expect(html).toContain('Order Received');
    expect(html).toContain('Thank You for Choosing TECHNEST! 💙');
    expect(html).toContain('Your project order has been received successfully.');
    expect(html).toContain('Your order confirmation has been queued for your email.');
    expect(html).toContain('Back to Home');
    expect(html).toContain('TN-ORD-20261212-AB12');
  });

  it('marks public routes indexable and keeps admin/account routes noindex', () => {
    expect(getSeoMetaForPath('/').robots).toBe('index, follow');
    expect(getSeoMetaForPath('/projects').robots).toBe('index, follow');
    expect(getSeoMetaForPath('/services').robots).toBe('index, follow');
    expect(getSeoMetaForPath('/ai-studio').robots).toBe('index, follow');
    expect(getSeoMetaForPath('/order-project').robots).toBe('index, follow');
    expect(getSeoMetaForPath('/admin/login').robots).toBe('noindex, nofollow');
    expect(getSeoMetaForPath('/admin/dashboard').robots).toBe('noindex, nofollow');
    expect(getSeoMetaForPath('/dashboard').robots).toBe('noindex, nofollow');
    expect(getSeoMetaForPath('/login').robots).toBe('noindex, nofollow');
  });

  it('includes all 10 uploaded project posters in INITIAL_POSTERS with valid image paths', () => {
    expect(INITIAL_POSTERS).toHaveLength(10);
    for (const poster of INITIAL_POSTERS) {
      expect(poster.image_url).toMatch(/^\/images\/posters\/[a-z0-9-]+\.jpg$/);
      expect(poster.downloadable).toBe(true);
    }
  });
});
