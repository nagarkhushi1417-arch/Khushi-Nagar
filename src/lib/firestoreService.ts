import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_PORTFOLIO,
  DEFAULT_SERVICES,
  DEFAULT_TESTIMONIALS,
} from '../data/defaultCatalog';
import {
  AdminUserItem,
  AuditStatus,
  BlogCategory,
  BlogPostItem,
  ConsultationBookingItem,
  ConsultationStatus,
  EnquiryItem,
  EnquiryStatus,
  NewsletterSubscriberItem,
  PortfolioProject,
  SeoAuditRequestItem,
  ServiceItem,
  TestimonialItem,
} from '../types';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import { BLUEPRINT_LIMITS, sanitizeSafeImageUrl, slugify } from './validation';

function formatTimestamp(ts: unknown): string {
  if (ts instanceof Timestamp) {
    return ts.toDate().toISOString();
  }
  if (typeof ts === 'string') return ts;
  return new Date().toISOString();
}

function generateId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${randomPart}`;
}

async function runServerSpamCheck(honeypot = ''): Promise<void> {
  const res = await fetch('/api/spam-check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ honeypot }),
  }).catch(() => null);

  if (!res) return;

  const contentType = res.headers.get('content-type') || '';
  if (res.status === 404 || res.status === 405 || !contentType.includes('application/json')) {
    // Static hosting (e.g. Hostinger public_html without Node backend): rely on Firestore rules + cooldown.
    return;
  }

  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || 'Submission blocked by rate limit.');
  }
}

export async function isCatalogInitialized(): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'site_meta', 'catalog_initialized'));
    return snap.exists() && snap.data()?.initialized === true;
  } catch {
    return false;
  }
}

export async function initializeDefaultCatalog(adminUid: string): Promise<void> {
  const path = 'site_meta/catalog_initialized';
  try {
    const batch = writeBatch(db);

    for (const s of DEFAULT_SERVICES) {
      batch.set(doc(db, 'services', s.id), {
        title: s.title.slice(0, BLUEPRINT_LIMITS.SERVICE.TITLE_MAX),
        slug: slugify(s.slug),
        summary: s.summary.slice(0, BLUEPRINT_LIMITS.SERVICE.SUMMARY_MAX),
        description: s.description.slice(0, BLUEPRINT_LIMITS.SERVICE.DESC_MAX),
        deliverableMetric: s.deliverableMetric.slice(0, BLUEPRINT_LIMITS.SERVICE.METRIC_MAX),
        benefits: s.benefits.slice(0, BLUEPRINT_LIMITS.SERVICE.BENEFITS_MAX),
        includedItems: (s.includedItems || s.benefits).slice(0, BLUEPRINT_LIMITS.SERVICE.INCLUDED_MAX),
        targetBusinesses: (s.targetBusinesses || '').slice(0, BLUEPRINT_LIMITS.SERVICE.TARGET_MAX),
        imageUrl: sanitizeSafeImageUrl(s.imageUrl),
        status: s.status,
        displayOrder: s.displayOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const p of DEFAULT_PORTFOLIO) {
      batch.set(doc(db, 'portfolio', p.id), {
        title: p.title.slice(0, BLUEPRINT_LIMITS.PORTFOLIO.TITLE_MAX),
        clientName: p.clientName.slice(0, BLUEPRINT_LIMITS.PORTFOLIO.CLIENT_MAX),
        category: p.category,
        outcomeMetric: p.outcomeMetric.slice(0, BLUEPRINT_LIMITS.PORTFOLIO.METRIC_MAX),
        description: p.description.slice(0, BLUEPRINT_LIMITS.PORTFOLIO.DESC_MAX),
        challenge: (p.challenge || '').slice(0, BLUEPRINT_LIMITS.PORTFOLIO.CASE_SECTION_MAX),
        strategy: (p.strategy || '').slice(0, BLUEPRINT_LIMITS.PORTFOLIO.CASE_SECTION_MAX),
        execution: (p.execution || '').slice(0, BLUEPRINT_LIMITS.PORTFOLIO.CASE_SECTION_MAX),
        isDemo: Boolean(p.isDemo),
        imageUrl: sanitizeSafeImageUrl(p.imageUrl),
        featured: p.featured,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const t of DEFAULT_TESTIMONIALS) {
      batch.set(doc(db, 'testimonials', t.id), {
        clientName: t.clientName.slice(0, BLUEPRINT_LIMITS.TESTIMONIAL.NAME_MAX),
        role: t.role.slice(0, BLUEPRINT_LIMITS.TESTIMONIAL.ROLE_MAX),
        businessName: t.businessName.slice(0, BLUEPRINT_LIMITS.TESTIMONIAL.BUSINESS_MAX),
        quote: t.quote.slice(0, BLUEPRINT_LIMITS.TESTIMONIAL.QUOTE_MAX),
        outcome: t.outcome.slice(0, BLUEPRINT_LIMITS.TESTIMONIAL.OUTCOME_MAX),
        rating: Math.min(5, Math.max(1, Math.round(t.rating))),
        approved: t.approved,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const b of DEFAULT_BLOG_POSTS) {
      batch.set(doc(db, 'blog_posts', b.id), {
        title: b.title.slice(0, BLUEPRINT_LIMITS.BLOG.TITLE_MAX),
        slug: slugify(b.slug),
        category: b.category,
        excerpt: b.excerpt.slice(0, BLUEPRINT_LIMITS.BLOG.EXCERPT_MAX),
        content: b.content.slice(0, BLUEPRINT_LIMITS.BLOG.CONTENT_MAX),
        readTimeMinutes: Math.min(60, Math.max(1, Math.round(b.readTimeMinutes))),
        authorName: b.authorName.slice(0, BLUEPRINT_LIMITS.BLOG.AUTHOR_MAX),
        published: b.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'site_meta', 'catalog_initialized'), {
      initialized: true,
      initializedBy: adminUid,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Services
function mapServiceDoc(id: string, data: Record<string, unknown>): ServiceItem {
  return {
    id,
    title: String(data.title || ''),
    slug: String(data.slug || ''),
    summary: String(data.summary || ''),
    description: String(data.description || ''),
    deliverableMetric: String(data.deliverableMetric || ''),
    benefits: Array.isArray(data.benefits) ? data.benefits.map(String) : [],
    includedItems: Array.isArray(data.includedItems)
      ? data.includedItems.map(String)
      : undefined,
    targetBusinesses: data.targetBusinesses ? String(data.targetBusinesses) : undefined,
    imageUrl: String(data.imageUrl || ''),
    status: data.status === 'draft' ? 'draft' : 'active',
    displayOrder: Number(data.displayOrder ?? 0),
    createdAt: formatTimestamp(data.createdAt),
    updatedAt: formatTimestamp(data.updatedAt),
  };
}

export async function fetchPublicServices(): Promise<ServiceItem[]> {
  const path = 'services';
  try {
    const q = query(collection(db, path), where('status', '==', 'active'), limit(30));
    const snap = await getDocs(q);
    if (snap.empty) {
      const initialized = await isCatalogInitialized();
      return initialized ? [] : DEFAULT_SERVICES;
    }
    return snap.docs
      .map((d) => mapServiceDoc(d.id, d.data()))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllServicesAdmin(): Promise<ServiceItem[]> {
  const path = 'services';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapServiceDoc(d.id, d.data()))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveServiceAdmin(
  input: Omit<ServiceItem, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<void> {
  const id = existingId || generateId('svc');
  const path = `services/${id}`;
  const cleanBenefits = input.benefits
    .map((b) => b.trim().slice(0, BLUEPRINT_LIMITS.SERVICE.BENEFIT_ITEM_MAX))
    .filter((b) => b.length >= BLUEPRINT_LIMITS.SERVICE.BENEFIT_ITEM_MIN)
    .slice(0, BLUEPRINT_LIMITS.SERVICE.BENEFITS_MAX);
  const cleanIncluded = (input.includedItems || [])
    .map((b) => b.trim().slice(0, BLUEPRINT_LIMITS.SERVICE.BENEFIT_ITEM_MAX))
    .filter((b) => b.length >= BLUEPRINT_LIMITS.SERVICE.BENEFIT_ITEM_MIN)
    .slice(0, BLUEPRINT_LIMITS.SERVICE.INCLUDED_MAX);

  const basePayload: Record<string, unknown> = {
    title: input.title.trim().slice(0, BLUEPRINT_LIMITS.SERVICE.TITLE_MAX),
    slug: slugify(input.slug || input.title) || 'service',
    summary: input.summary.trim().slice(0, BLUEPRINT_LIMITS.SERVICE.SUMMARY_MAX),
    description: input.description.trim().slice(0, BLUEPRINT_LIMITS.SERVICE.DESC_MAX),
    deliverableMetric: input.deliverableMetric.trim().slice(0, BLUEPRINT_LIMITS.SERVICE.METRIC_MAX),
    benefits: cleanBenefits.length > 0 ? cleanBenefits : ['Dedicated account strategy'],
    targetBusinesses: (input.targetBusinesses || '').trim().slice(0, BLUEPRINT_LIMITS.SERVICE.TARGET_MAX),
    imageUrl: sanitizeSafeImageUrl(input.imageUrl),
    status: input.status === 'draft' ? 'draft' : 'active',
    displayOrder: Math.min(100, Math.max(0, Math.round(input.displayOrder))),
    updatedAt: serverTimestamp(),
  };

  if (cleanIncluded.length > 0) {
    basePayload.includedItems = cleanIncluded;
  }

  try {
    if (existingId) {
      await updateDoc(doc(db, 'services', id), basePayload);
    } else {
      await setDoc(doc(db, 'services', id), {
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteServiceAdmin(id: string): Promise<void> {
  const path = `services/${id}`;
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Portfolio
export async function fetchPortfolioProjects(includeFallback = true): Promise<PortfolioProject[]> {
  const path = 'portfolio';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    if (snap.empty && includeFallback) {
      const initialized = await isCatalogInitialized();
      return initialized ? [] : DEFAULT_PORTFOLIO;
    }
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        clientName: String(data.clientName || ''),
        category: data.category,
        outcomeMetric: String(data.outcomeMetric || ''),
        description: String(data.description || ''),
        challenge: data.challenge ? String(data.challenge) : '',
        strategy: data.strategy ? String(data.strategy) : '',
        execution: data.execution ? String(data.execution) : '',
        isDemo: Boolean(data.isDemo),
        imageUrl: String(data.imageUrl || ''),
        featured: Boolean(data.featured),
        createdAt: formatTimestamp(data.createdAt),
        updatedAt: formatTimestamp(data.updatedAt),
      } as PortfolioProject;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function savePortfolioAdmin(
  input: Omit<PortfolioProject, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<void> {
  const id = existingId || generateId('prj');
  const path = `portfolio/${id}`;
  const basePayload = {
    title: input.title.trim().slice(0, BLUEPRINT_LIMITS.PORTFOLIO.TITLE_MAX),
    clientName: input.clientName.trim().slice(0, BLUEPRINT_LIMITS.PORTFOLIO.CLIENT_MAX),
    category: input.category,
    outcomeMetric: input.outcomeMetric.trim().slice(0, BLUEPRINT_LIMITS.PORTFOLIO.METRIC_MAX),
    description: input.description.trim().slice(0, BLUEPRINT_LIMITS.PORTFOLIO.DESC_MAX),
    challenge: (input.challenge || '').trim().slice(0, BLUEPRINT_LIMITS.PORTFOLIO.CASE_SECTION_MAX),
    strategy: (input.strategy || '').trim().slice(0, BLUEPRINT_LIMITS.PORTFOLIO.CASE_SECTION_MAX),
    execution: (input.execution || '').trim().slice(0, BLUEPRINT_LIMITS.PORTFOLIO.CASE_SECTION_MAX),
    isDemo: Boolean(input.isDemo),
    imageUrl: sanitizeSafeImageUrl(input.imageUrl),
    featured: Boolean(input.featured),
    updatedAt: serverTimestamp(),
  };
  try {
    if (existingId) {
      await updateDoc(doc(db, 'portfolio', id), basePayload);
    } else {
      await setDoc(doc(db, 'portfolio', id), {
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deletePortfolioAdmin(id: string): Promise<void> {
  const path = `portfolio/${id}`;
  try {
    await deleteDoc(doc(db, 'portfolio', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Testimonials
export async function fetchPublicTestimonials(): Promise<TestimonialItem[]> {
  const path = 'testimonials';
  try {
    const q = query(collection(db, path), where('approved', '==', true), limit(30));
    const snap = await getDocs(q);
    if (snap.empty) {
      const initialized = await isCatalogInitialized();
      return initialized ? [] : DEFAULT_TESTIMONIALS;
    }
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        clientName: String(data.clientName || ''),
        role: String(data.role || ''),
        businessName: String(data.businessName || ''),
        quote: String(data.quote || ''),
        outcome: String(data.outcome || ''),
        rating: Number(data.rating ?? 5),
        approved: Boolean(data.approved),
        createdAt: formatTimestamp(data.createdAt),
        updatedAt: formatTimestamp(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllTestimonialsAdmin(): Promise<TestimonialItem[]> {
  const path = 'testimonials';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        clientName: String(data.clientName || ''),
        role: String(data.role || ''),
        businessName: String(data.businessName || ''),
        quote: String(data.quote || ''),
        outcome: String(data.outcome || ''),
        rating: Number(data.rating ?? 5),
        approved: Boolean(data.approved),
        createdAt: formatTimestamp(data.createdAt),
        updatedAt: formatTimestamp(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveTestimonialAdmin(
  input: Omit<TestimonialItem, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<void> {
  const id = existingId || generateId('tst');
  const path = `testimonials/${id}`;
  const basePayload = {
    clientName: input.clientName.trim().slice(0, BLUEPRINT_LIMITS.TESTIMONIAL.NAME_MAX),
    role: input.role.trim().slice(0, BLUEPRINT_LIMITS.TESTIMONIAL.ROLE_MAX),
    businessName: input.businessName.trim().slice(0, BLUEPRINT_LIMITS.TESTIMONIAL.BUSINESS_MAX),
    quote: input.quote.trim().slice(0, BLUEPRINT_LIMITS.TESTIMONIAL.QUOTE_MAX),
    outcome: input.outcome.trim().slice(0, BLUEPRINT_LIMITS.TESTIMONIAL.OUTCOME_MAX),
    rating: Math.min(5, Math.max(1, Math.round(input.rating))),
    approved: Boolean(input.approved),
    updatedAt: serverTimestamp(),
  };
  try {
    if (existingId) {
      await updateDoc(doc(db, 'testimonials', id), basePayload);
    } else {
      await setDoc(doc(db, 'testimonials', id), {
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteTestimonialAdmin(id: string): Promise<void> {
  const path = `testimonials/${id}`;
  try {
    await deleteDoc(doc(db, 'testimonials', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Blog Posts & Resources
export async function fetchPublicBlogPosts(): Promise<BlogPostItem[]> {
  const path = 'blog_posts';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(30));
    const snap = await getDocs(q);
    if (snap.empty) {
      const initialized = await isCatalogInitialized();
      return initialized ? [] : DEFAULT_BLOG_POSTS;
    }
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        slug: String(data.slug || ''),
        category: data.category as BlogCategory,
        excerpt: String(data.excerpt || ''),
        content: String(data.content || ''),
        readTimeMinutes: Number(data.readTimeMinutes ?? 4),
        authorName: String(data.authorName || ''),
        published: Boolean(data.published),
        createdAt: formatTimestamp(data.createdAt),
        updatedAt: formatTimestamp(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllBlogPostsAdmin(): Promise<BlogPostItem[]> {
  const path = 'blog_posts';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        slug: String(data.slug || ''),
        category: data.category as BlogCategory,
        excerpt: String(data.excerpt || ''),
        content: String(data.content || ''),
        readTimeMinutes: Number(data.readTimeMinutes ?? 4),
        authorName: String(data.authorName || ''),
        published: Boolean(data.published),
        createdAt: formatTimestamp(data.createdAt),
        updatedAt: formatTimestamp(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveBlogPostAdmin(
  input: Omit<BlogPostItem, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<void> {
  const id = existingId || generateId('blg');
  const path = `blog_posts/${id}`;
  const basePayload = {
    title: input.title.trim().slice(0, BLUEPRINT_LIMITS.BLOG.TITLE_MAX),
    slug: slugify(input.slug || input.title) || 'article',
    category: input.category,
    excerpt: input.excerpt.trim().slice(0, BLUEPRINT_LIMITS.BLOG.EXCERPT_MAX),
    content: input.content.trim().slice(0, BLUEPRINT_LIMITS.BLOG.CONTENT_MAX),
    readTimeMinutes: Math.min(60, Math.max(1, Math.round(input.readTimeMinutes))),
    authorName: input.authorName.trim().slice(0, BLUEPRINT_LIMITS.BLOG.AUTHOR_MAX),
    published: Boolean(input.published),
    updatedAt: serverTimestamp(),
  };
  try {
    if (existingId) {
      await updateDoc(doc(db, 'blog_posts', id), basePayload);
    } else {
      await setDoc(doc(db, 'blog_posts', id), {
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteBlogPostAdmin(id: string): Promise<void> {
  const path = `blog_posts/${id}`;
  try {
    await deleteDoc(doc(db, 'blog_posts', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Enquiries
export async function submitPublicEnquiry(input: {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}): Promise<string> {
  await runServerSpamCheck();
  const id = generateId('enq');
  const path = `enquiries/${id}`;
  try {
    await setDoc(doc(db, 'enquiries', id), {
      name: input.name.trim().slice(0, BLUEPRINT_LIMITS.ENQUIRY.NAME_MAX),
      email: input.email.trim().slice(0, BLUEPRINT_LIMITS.ENQUIRY.EMAIL_MAX),
      phone: input.phone.trim().slice(0, BLUEPRINT_LIMITS.ENQUIRY.PHONE_MAX),
      service: input.service.trim().slice(0, BLUEPRINT_LIMITS.ENQUIRY.SERVICE_MAX),
      message: input.message.trim().slice(0, BLUEPRINT_LIMITS.ENQUIRY.MESSAGE_MAX),
      status: 'New',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllEnquiriesAdmin(): Promise<EnquiryItem[]> {
  const path = 'enquiries';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        email: String(data.email || ''),
        phone: String(data.phone || ''),
        service: String(data.service || ''),
        message: String(data.message || ''),
        status: (data.status as EnquiryStatus) || 'New',
        adminNotes: data.adminNotes ? String(data.adminNotes) : '',
        createdAt: formatTimestamp(data.createdAt),
        updatedAt: formatTimestamp(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateEnquiryAdmin(
  id: string,
  status: EnquiryStatus,
  adminNotes: string,
): Promise<void> {
  const path = `enquiries/${id}`;
  try {
    await updateDoc(doc(db, 'enquiries', id), {
      status,
      adminNotes: adminNotes.trim().slice(0, BLUEPRINT_LIMITS.ENQUIRY.NOTES_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEnquiryAdmin(id: string): Promise<void> {
  const path = `enquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'enquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Consultation Bookings
export async function submitConsultationBooking(input: {
  name: string;
  email: string;
  phone: string;
  company: string;
  serviceFocus: string;
  preferredDate: string;
  preferredSlot: string;
  notes: string;
}): Promise<string> {
  await runServerSpamCheck();
  const id = generateId('bok');
  const path = `consultations/${id}`;
  try {
    await setDoc(doc(db, 'consultations', id), {
      name: input.name.trim().slice(0, BLUEPRINT_LIMITS.CONSULTATION.NAME_MAX),
      email: input.email.trim().slice(0, BLUEPRINT_LIMITS.CONSULTATION.EMAIL_MAX),
      phone: input.phone.trim().slice(0, BLUEPRINT_LIMITS.CONSULTATION.PHONE_MAX),
      company: input.company.trim().slice(0, BLUEPRINT_LIMITS.CONSULTATION.COMPANY_MAX),
      serviceFocus: input.serviceFocus.trim().slice(0, BLUEPRINT_LIMITS.CONSULTATION.SERVICE_MAX),
      preferredDate: input.preferredDate.trim().slice(0, BLUEPRINT_LIMITS.CONSULTATION.DATE_MAX),
      preferredSlot: input.preferredSlot.trim().slice(0, BLUEPRINT_LIMITS.CONSULTATION.SLOT_MAX),
      notes: input.notes.trim().slice(0, BLUEPRINT_LIMITS.CONSULTATION.NOTES_MAX),
      status: 'Scheduled',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllConsultationsAdmin(): Promise<ConsultationBookingItem[]> {
  const path = 'consultations';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        email: String(data.email || ''),
        phone: String(data.phone || ''),
        company: String(data.company || ''),
        serviceFocus: String(data.serviceFocus || ''),
        preferredDate: String(data.preferredDate || ''),
        preferredSlot: String(data.preferredSlot || ''),
        notes: String(data.notes || ''),
        status: (data.status as ConsultationStatus) || 'Scheduled',
        createdAt: formatTimestamp(data.createdAt),
        updatedAt: formatTimestamp(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateConsultationAdmin(
  id: string,
  status: ConsultationStatus,
  notes: string,
): Promise<void> {
  const path = `consultations/${id}`;
  try {
    await updateDoc(doc(db, 'consultations', id), {
      status,
      notes: notes.trim().slice(0, BLUEPRINT_LIMITS.CONSULTATION.NOTES_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// SEO Audit Requests
export async function submitSeoAuditRequest(input: {
  name: string;
  email: string;
  websiteUrl: string;
  primaryGoal: string;
}): Promise<string> {
  await runServerSpamCheck();
  const id = generateId('aud');
  const path = `audit_requests/${id}`;
  try {
    await setDoc(doc(db, 'audit_requests', id), {
      name: input.name.trim().slice(0, BLUEPRINT_LIMITS.AUDIT.NAME_MAX),
      email: input.email.trim().slice(0, BLUEPRINT_LIMITS.AUDIT.EMAIL_MAX),
      websiteUrl: input.websiteUrl.trim().slice(0, BLUEPRINT_LIMITS.AUDIT.URL_MAX),
      primaryGoal: input.primaryGoal.trim().slice(0, BLUEPRINT_LIMITS.AUDIT.GOAL_MAX),
      status: 'Pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllAuditRequestsAdmin(): Promise<SeoAuditRequestItem[]> {
  const path = 'audit_requests';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        email: String(data.email || ''),
        websiteUrl: String(data.websiteUrl || ''),
        primaryGoal: String(data.primaryGoal || ''),
        status: (data.status as AuditStatus) || 'Pending',
        adminNotes: data.adminNotes ? String(data.adminNotes) : '',
        createdAt: formatTimestamp(data.createdAt),
        updatedAt: formatTimestamp(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateAuditRequestAdmin(
  id: string,
  status: AuditStatus,
  adminNotes: string,
): Promise<void> {
  const path = `audit_requests/${id}`;
  try {
    await updateDoc(doc(db, 'audit_requests', id), {
      status,
      adminNotes: adminNotes.trim().slice(0, BLUEPRINT_LIMITS.AUDIT.NOTES_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Newsletter Subscriptions
export async function subscribeNewsletter(email: string, source = 'footer'): Promise<string> {
  await runServerSpamCheck();
  const id = generateId('sub');
  const path = `newsletter_subscribers/${id}`;
  try {
    await setDoc(doc(db, 'newsletter_subscribers', id), {
      email: email.trim().slice(0, 160),
      source: source.trim().slice(0, 60),
      status: 'Active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllNewsletterSubscribersAdmin(): Promise<NewsletterSubscriberItem[]> {
  const path = 'newsletter_subscribers';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        email: String(data.email || ''),
        source: String(data.source || 'footer'),
        status: data.status === 'Unsubscribed' ? 'Unsubscribed' : 'Active',
        createdAt: formatTimestamp(data.createdAt),
        updatedAt: formatTimestamp(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// Admin Role Verification & Management
export async function checkIsAdminUser(
  uid: string,
  email: string | null | undefined,
  emailVerified: boolean | undefined,
): Promise<boolean> {
  if (!emailVerified) return false;
  if (email === BOOTSTRAP_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch {
    return false;
  }
}

export async function fetchAdminsList(): Promise<AdminUserItem[]> {
  const path = 'admins';
  try {
    const q = query(collection(db, path), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        email: String(data.email || ''),
        name: String(data.name || ''),
        role: 'admin',
        createdAt: formatTimestamp(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminRecord(uid: string, email: string, name: string): Promise<void> {
  const cleanUid = uid.trim();
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      email: email.trim().slice(0, 160),
      name: name.trim().slice(0, 100),
      role: 'admin',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminRecord(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
