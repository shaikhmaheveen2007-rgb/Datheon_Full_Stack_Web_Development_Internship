/**
 * ============================================================================
 * MAHEVEEN SHAIKH — CENTRALIZED CONTACT & ASSET CONFIGURATION
 * ============================================================================
 * Edit ONLY this file whenever you want to update your contact details,
 * social links, resume file, portrait photograph, or contact form backend.
 *
 * Rules built into the website:
 * - Leave any optional field as "" (empty string) or [] (empty array) to hide
 *   it automatically across the entire website (Contact section & Footer).
 * - Adding a value here automatically renders clickable links everywhere.
 * - Paths for portrait and resume are relative to the `public/` folder.
 * ============================================================================
 */

export const contactConfig = {
  // Primary Email Address (used in Contact card, Copy Email button, Footer, & mailto fallback)
  email: 'shaikhmaheveen2007@gmail.com',

  // Optional Phone Number (e.g., '+91 98XXXXXXXX'). Leave "" to keep hidden.
  phone: '',

  // LinkedIn Profile URL (leave "" to hide)
  linkedin: 'https://www.linkedin.com/in/maheveen-shaikh-3456a8331',

  // GitHub Profile URL (e.g., 'https://github.com/your-username'). Leave "" to hide.
  github: '',

  // Optional Instagram Profile URL. Leave "" to hide.
  instagram: '',

  // Optional City / Location (e.g., 'Mumbai, India'). Leave "" to hide.
  location: '',

  // Optional Additional Professional Links (Behance, Dribbble, X, CodePen, etc.)
  // Example: [{ label: 'Portfolio Blog', url: 'https://example.com' }]
  otherLinks: [],

  // Portrait Photograph (replace file in public/images/ or update path below)
  portrait: {
    path: 'images/maheveen-portrait.png',
    alt: 'Maheveen Shaikh — Computer Engineering Student and Aspiring Full Stack Developer',
  },

  // Resume PDF Configuration (replace file in public/resume/ or update path below)
  resume: {
    path: 'resume/Maheveen_Shaikh_Resume.pdf',
    downloadFileName: 'Maheveen_Shaikh_Resume.pdf',
    // Set to false only if you temporarily remove the PDF file
    available: true,
  },

  // Contact Form Integration
  // To receive messages directly without opening the visitor's email client:
  // 1. Create a free form endpoint on Formspree (https://formspree.io) or Web3Forms (https://web3forms.com).
  // 2. Paste your endpoint URL below (e.g., 'https://formspree.io/f/yourFormId').
  // While empty, clicking "Send Message" opens a pre-filled email draft via mailto:.
  contactForm: {
    endpoint: '',
    subjectPrefix: 'Portfolio Inquiry — ',
  },
};

/**
 * Helper to resolve public asset paths safely across Vercel, Netlify, and GitHub Pages.
 */
export function resolveAssetUrl(relativePath) {
  if (!relativePath) return '';
  if (/^https?:\/\//i.test(relativePath)) return relativePath;
  const base = import.meta.env.BASE_URL || './';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${cleanBase}${cleanPath}`;
}

/**
 * Returns active social & professional links filtered to non-empty entries only.
 */
export function getActiveSocialLinks() {
  const links = [];

  if (contactConfig.linkedin?.trim()) {
    links.push({
      id: 'linkedin',
      label: 'LinkedIn',
      url: contactConfig.linkedin.trim(),
      handle: contactConfig.linkedin
        .trim()
        .replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//i, 'in/')
        .replace(/\/$/, ''),
    });
  }

  if (contactConfig.github?.trim()) {
    links.push({
      id: 'github',
      label: 'GitHub',
      url: contactConfig.github.trim(),
      handle: contactConfig.github
        .trim()
        .replace(/^https?:\/\/(www\.)?github\.com\//i, '@')
        .replace(/\/$/, ''),
    });
  }

  if (contactConfig.instagram?.trim()) {
    links.push({
      id: 'instagram',
      label: 'Instagram',
      url: contactConfig.instagram.trim(),
      handle: contactConfig.instagram
        .trim()
        .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '@')
        .replace(/\/$/, ''),
    });
  }

  if (Array.isArray(contactConfig.otherLinks)) {
    contactConfig.otherLinks.forEach((item, index) => {
      if (item?.label?.trim() && item?.url?.trim()) {
        links.push({
          id: `other-${index}`,
          label: item.label.trim(),
          url: item.url.trim(),
          handle: item.url.trim().replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''),
        });
      }
    });
  }

  return links;
}
