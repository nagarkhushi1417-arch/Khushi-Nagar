// Verbatim synchronized validation rules matching firebase-blueprint.json & firestore.rules

export const BLUEPRINT_PATTERNS = {
  EMAIL: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
  PHONE: /^[+0-9\s()-]{7,30}$/,
  SLUG: /^[a-z0-9-]+$/,
  ID: /^[a-zA-Z0-9_-]+$/,
  HTTP_URL: /^https?:\/\/.+/,
} as const;

export const BLUEPRINT_LIMITS = {
  SERVICE: {
    TITLE_MIN: 2,
    TITLE_MAX: 120,
    SLUG_MIN: 2,
    SLUG_MAX: 80,
    SUMMARY_MIN: 10,
    SUMMARY_MAX: 320,
    DESC_MIN: 20,
    DESC_MAX: 2000,
    METRIC_MIN: 4,
    METRIC_MAX: 100,
    BENEFITS_MIN: 1,
    BENEFITS_MAX: 6,
    BENEFIT_ITEM_MIN: 2,
    BENEFIT_ITEM_MAX: 160,
    INCLUDED_MAX: 8,
    TARGET_MAX: 320,
    IMAGE_MAX: 500,
  },
  PORTFOLIO: {
    TITLE_MIN: 2,
    TITLE_MAX: 120,
    CLIENT_MIN: 2,
    CLIENT_MAX: 100,
    METRIC_MIN: 4,
    METRIC_MAX: 100,
    DESC_MIN: 20,
    DESC_MAX: 1500,
    CASE_SECTION_MAX: 1200,
    IMAGE_MAX: 500,
  },
  TESTIMONIAL: {
    NAME_MIN: 2,
    NAME_MAX: 100,
    ROLE_MIN: 2,
    ROLE_MAX: 100,
    BUSINESS_MIN: 2,
    BUSINESS_MAX: 120,
    QUOTE_MIN: 15,
    QUOTE_MAX: 800,
    OUTCOME_MIN: 4,
    OUTCOME_MAX: 120,
  },
  ENQUIRY: {
    NAME_MIN: 2,
    NAME_MAX: 100,
    EMAIL_MIN: 5,
    EMAIL_MAX: 160,
    PHONE_MIN: 7,
    PHONE_MAX: 30,
    SERVICE_MIN: 2,
    SERVICE_MAX: 100,
    MESSAGE_MIN: 10,
    MESSAGE_MAX: 2000,
    NOTES_MAX: 1000,
  },
  BLOG: {
    TITLE_MIN: 5,
    TITLE_MAX: 140,
    SLUG_MIN: 3,
    SLUG_MAX: 100,
    EXCERPT_MIN: 15,
    EXCERPT_MAX: 360,
    CONTENT_MIN: 50,
    CONTENT_MAX: 8000,
    AUTHOR_MIN: 2,
    AUTHOR_MAX: 100,
  },
  CONSULTATION: {
    NAME_MIN: 2,
    NAME_MAX: 100,
    EMAIL_MIN: 5,
    EMAIL_MAX: 160,
    PHONE_MIN: 7,
    PHONE_MAX: 30,
    COMPANY_MAX: 120,
    SERVICE_MIN: 2,
    SERVICE_MAX: 100,
    DATE_MIN: 8,
    DATE_MAX: 20,
    SLOT_MIN: 3,
    SLOT_MAX: 50,
    NOTES_MAX: 1000,
  },
  AUDIT: {
    NAME_MIN: 2,
    NAME_MAX: 100,
    EMAIL_MIN: 5,
    EMAIL_MAX: 160,
    URL_MIN: 8,
    URL_MAX: 300,
    GOAL_MIN: 4,
    GOAL_MAX: 200,
    NOTES_MAX: 1000,
  },
} as const;

export function sanitizeSafeImageUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/images/') || trimmed.startsWith('/uploads/')) {
    return trimmed.slice(0, 500);
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed.slice(0, 500);
    }
  } catch {
    return '';
  }
  return '';
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, BLUEPRINT_LIMITS.BLOG.SLUG_MAX);
}

export function validateEnquiryForm(values: {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const phone = values.phone.trim();
  const service = values.service.trim();
  const message = values.message.trim();

  if (name.length < BLUEPRINT_LIMITS.ENQUIRY.NAME_MIN || name.length > BLUEPRINT_LIMITS.ENQUIRY.NAME_MAX) {
    errors.name = `Please enter your name (${BLUEPRINT_LIMITS.ENQUIRY.NAME_MIN}–${BLUEPRINT_LIMITS.ENQUIRY.NAME_MAX} characters).`;
  }
  if (
    email.length < BLUEPRINT_LIMITS.ENQUIRY.EMAIL_MIN ||
    email.length > BLUEPRINT_LIMITS.ENQUIRY.EMAIL_MAX ||
    !BLUEPRINT_PATTERNS.EMAIL.test(email)
  ) {
    errors.email = 'Please enter a valid business or personal email address.';
  }
  if (
    phone.length < BLUEPRINT_LIMITS.ENQUIRY.PHONE_MIN ||
    phone.length > BLUEPRINT_LIMITS.ENQUIRY.PHONE_MAX ||
    !BLUEPRINT_PATTERNS.PHONE.test(phone)
  ) {
    errors.phone = 'Please enter a valid phone number (7–30 digits/symbols).';
  }
  if (service.length < BLUEPRINT_LIMITS.ENQUIRY.SERVICE_MIN || service.length > BLUEPRINT_LIMITS.ENQUIRY.SERVICE_MAX) {
    errors.service = 'Please select a service you are interested in.';
  }
  if (message.length < BLUEPRINT_LIMITS.ENQUIRY.MESSAGE_MIN || message.length > BLUEPRINT_LIMITS.ENQUIRY.MESSAGE_MAX) {
    errors.message = `Please share a brief overview (${BLUEPRINT_LIMITS.ENQUIRY.MESSAGE_MIN}–${BLUEPRINT_LIMITS.ENQUIRY.MESSAGE_MAX} characters).`;
  }

  return errors;
}

export function validateAuditForm(values: {
  name: string;
  email: string;
  websiteUrl: string;
  primaryGoal: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (values.name.trim().length < BLUEPRINT_LIMITS.AUDIT.NAME_MIN) {
    errors.name = 'Please enter your name.';
  }
  if (!BLUEPRINT_PATTERNS.EMAIL.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!BLUEPRINT_PATTERNS.HTTP_URL.test(values.websiteUrl.trim())) {
    errors.websiteUrl = 'Please enter a valid website URL starting with https:// or http://';
  }
  if (values.primaryGoal.trim().length < BLUEPRINT_LIMITS.AUDIT.GOAL_MIN) {
    errors.primaryGoal = 'Please enter your primary growth objective.';
  }
  return errors;
}

export function validateBookingForm(values: {
  name: string;
  email: string;
  phone: string;
  preferredDate: string;
  preferredSlot: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (values.name.trim().length < BLUEPRINT_LIMITS.CONSULTATION.NAME_MIN) {
    errors.name = 'Please enter your full name.';
  }
  if (!BLUEPRINT_PATTERNS.EMAIL.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!BLUEPRINT_PATTERNS.PHONE.test(values.phone.trim())) {
    errors.phone = 'Please enter a valid phone or WhatsApp number.';
  }
  if (values.preferredDate.trim().length < BLUEPRINT_LIMITS.CONSULTATION.DATE_MIN) {
    errors.preferredDate = 'Please pick a preferred consultation date.';
  }
  if (values.preferredSlot.trim().length < BLUEPRINT_LIMITS.CONSULTATION.SLOT_MIN) {
    errors.preferredSlot = 'Please pick a time slot.';
  }
  return errors;
}
