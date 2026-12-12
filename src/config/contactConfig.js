// Centralized Official Contact & Brand Configuration for TECHNEST
// Update this single file to modify official emails, WhatsApp Business numbers,
// social media profiles, or default enquiry messages across the entire website.

export const OFFICIAL_CONTACT = {
  brand: 'TECHNEST',
  tagline: 'INNOVATE NOW',
  concept: 'Creative Technology, Digital Innovation and Web Development.',

  emailSubject: 'TECHNEST – New Project Order',
  primaryEmail: 'technestdigitals1625@gmail.com',
  emails: [
    {
      id: 'email-1',
      address: 'technestdigitals1625@gmail.com',
      label: 'technestdigitals1625@gmail.com',
    },
  ],

  whatsappNumbers: [
    {
      id: 'wa-1',
      display: '+91 8270430051',
      digits: '918270430051',
      shortLabel: 'WhatsApp 1',
    },
    {
      id: 'wa-2',
      display: '+91 6382626967',
      digits: '916382626967',
      shortLabel: 'WhatsApp 2',
    },
  ],

  defaultWhatsAppMessage:
    "Hello TECHNEST! I visited your website and I'm interested in your services. I would like to discuss my requirements.",

  socials: {
    instagram: {
      id: 'instagram',
      label: 'Instagram',
      handle: '@technest_digital',
      url: 'https://www.instagram.com/technest_digital?knvt=cjQxNm9vMTM3ZXFw',
    },
    linkedin: [
      {
        id: 'linkedin-1',
        label: 'LinkedIn — Tharani P',
        shortLabel: 'Tharani P',
        url: 'https://www.linkedin.com/in/tharani-p-18b204421?utm_source=share_via&utm_content=profile&utm_medium=member_android',
      },
      {
        id: 'linkedin-2',
        label: 'LinkedIn — Thiruvalluvar V',
        shortLabel: 'Thiruvalluvar V',
        url: 'https://www.linkedin.com/in/thiruvalluvar-v-2670843ab?utm_source=share_via&utm_content=profile&utm_medium=member_android',
      },
    ],
  },
};

export function buildMailtoHref(address, subject = OFFICIAL_CONTACT.emailSubject) {
  return `mailto:${address}?subject=${encodeURIComponent(subject)}`;
}

export function buildWhatsAppMessage({ projectName = '', serviceName = '' } = {}) {
  const cleanProject = (projectName || '').trim();
  const cleanService = (serviceName || '').trim();

  if (cleanProject) {
    return `Hello TECHNEST! I visited your website and I'm interested in the project "${cleanProject}". I would like to discuss my requirements.`;
  }

  if (cleanService) {
    return `Hello TECHNEST! I visited your website and I'm interested in your "${cleanService}" service. I would like to discuss my requirements.`;
  }

  return OFFICIAL_CONTACT.defaultWhatsAppMessage;
}

export function buildWhatsAppHref(digits, options = {}) {
  const message = buildWhatsAppMessage(options);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
