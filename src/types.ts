export type PageRoute =
  | 'home'
  | 'about'
  | 'services'
  | 'portfolio'
  | 'testimonials'
  | 'blog'
  | 'contact'
  | 'admin';

export type PortfolioCategory =
  | 'SEO'
  | 'Social Media'
  | 'Content'
  | 'Web Development'
  | 'Paid Ads'
  | 'AI Marketing';

export type BlogCategory =
  | 'SEO'
  | 'Paid Media'
  | 'AI Strategy'
  | 'Content'
  | 'Conversion';

export type EnquiryStatus = 'New' | 'Contacted' | 'Converted' | 'Closed';
export type ConsultationStatus = 'Scheduled' | 'Completed' | 'Rescheduled' | 'Cancelled';
export type AuditStatus = 'Pending' | 'Reviewed' | 'Sent';

export interface ServiceItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  deliverableMetric: string;
  benefits: string[];
  includedItems?: string[];
  targetBusinesses?: string;
  imageUrl: string;
  status: 'active' | 'draft';
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  clientName: string;
  category: PortfolioCategory;
  outcomeMetric: string;
  description: string;
  challenge?: string;
  strategy?: string;
  execution?: string;
  isDemo?: boolean;
  imageUrl: string;
  featured: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  role: string;
  businessName: string;
  quote: string;
  outcome: string;
  rating: number;
  approved: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface EnquiryItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  status: EnquiryStatus;
  adminNotes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BlogPostItem {
  id: string;
  title: string;
  slug: string;
  category: BlogCategory;
  excerpt: string;
  content: string;
  readTimeMinutes: number;
  authorName: string;
  published: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ConsultationBookingItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  serviceFocus: string;
  preferredDate: string;
  preferredSlot: string;
  notes: string;
  status: ConsultationStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface SeoAuditRequestItem {
  id: string;
  name: string;
  email: string;
  websiteUrl: string;
  primaryGoal: string;
  status: AuditStatus;
  adminNotes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface NewsletterSubscriberItem {
  id: string;
  email: string;
  source: string;
  status: 'Active' | 'Unsubscribed';
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminUserItem {
  id: string;
  email: string;
  name: string;
  role: 'admin';
  createdAt?: string;
}

export interface PricingPackage {
  id: string;
  audienceTitle: string;
  name: string;
  monthlyUsd: string;
  monthlyInr: string;
  summary: string;
  featured?: boolean;
  deliverables: string[];
  recommendedService: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}
