import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Database,
  Edit3,
  Inbox,
  LogOut,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { STUDIO_IMAGES } from '../data/defaultCatalog';
import { BOOTSTRAP_ADMIN_EMAIL, auth, googleProvider } from '../lib/firebase';
import {
  addAdminRecord,
  checkIsAdminUser,
  deleteBlogPostAdmin,
  deleteEnquiryAdmin,
  deletePortfolioAdmin,
  deleteServiceAdmin,
  deleteTestimonialAdmin,
  fetchAdminsList,
  fetchAllAuditRequestsAdmin,
  fetchAllBlogPostsAdmin,
  fetchAllConsultationsAdmin,
  fetchAllEnquiriesAdmin,
  fetchAllNewsletterSubscribersAdmin,
  fetchAllServicesAdmin,
  fetchAllTestimonialsAdmin,
  fetchPortfolioProjects,
  initializeDefaultCatalog,
  isCatalogInitialized,
  removeAdminRecord,
  saveBlogPostAdmin,
  savePortfolioAdmin,
  saveServiceAdmin,
  saveTestimonialAdmin,
  updateAuditRequestAdmin,
  updateConsultationAdmin,
  updateEnquiryAdmin,
} from '../lib/firestoreService';
import { BLUEPRINT_LIMITS, slugify } from '../lib/validation';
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
  PageRoute,
  PortfolioCategory,
  PortfolioProject,
  SeoAuditRequestItem,
  ServiceItem,
  TestimonialItem,
} from '../types';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  onNavigate: (page: PageRoute) => void;
  onCatalogMutated: () => void;
}

type AdminTab =
  | 'enquiries'
  | 'consultations'
  | 'audits'
  | 'services'
  | 'portfolio'
  | 'testimonials'
  | 'blog'
  | 'newsletter'
  | 'admins';

const STATUS_META: Record<
  EnquiryStatus,
  { label: string; colorClass: string; Icon: React.FC<{ className?: string }> }
> = {
  New: { label: 'New', colorClass: 'text-blue-700', Icon: Clock },
  Contacted: { label: 'Contacted', colorClass: 'text-amber-700', Icon: MessageCircle },
  Converted: { label: 'Converted', colorClass: 'text-emerald-700', Icon: CheckCircle2 },
  Closed: { label: 'Closed', colorClass: 'text-slate-500', Icon: XCircle },
};

const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  'SEO',
  'Social Media',
  'Content',
  'Web Development',
  'Paid Ads',
  'AI Marketing',
];

const BLOG_CATEGORIES: BlogCategory[] = [
  'SEO',
  'Paid Media',
  'AI Strategy',
  'Content',
  'Conversion',
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  authReady,
  onNavigate,
  onCatalogMutated,
}) => {
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [checkingRole, setCheckingRole] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string>('');

  const [activeTab, setActiveTab] = useState<AdminTab>('enquiries');
  const [loadingData, setLoadingData] = useState<boolean>(false);
  const [catalogInitialized, setCatalogInitialized] = useState<boolean>(true);
  const [initializingCatalog, setInitializingCatalog] = useState<boolean>(false);
  const [actionNotice, setActionNotice] = useState<string>('');

  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [consultations, setConsultations] = useState<ConsultationBookingItem[]>([]);
  const [audits, setAudits] = useState<SeoAuditRequestItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioProject[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPostItem[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriberItem[]>([]);
  const [admins, setAdmins] = useState<AdminUserItem[]>([]);

  // Enquiry filter & inspector state
  const [enquiryFilter, setEnquiryFilter] = useState<'All' | EnquiryStatus>('All');
  const [enquirySearch, setEnquirySearch] = useState('');
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryItem | null>(null);
  const [editEnquiryStatus, setEditEnquiryStatus] = useState<EnquiryStatus>('New');
  const [editEnquiryNotes, setEditEnquiryNotes] = useState('');
  const [savingEnquiry, setSavingEnquiry] = useState(false);

  // Confirm delete inline state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Service modal form
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | undefined>(undefined);
  const [svcTitle, setSvcTitle] = useState('');
  const [svcSummary, setSvcSummary] = useState('');
  const [svcDesc, setSvcDesc] = useState('');
  const [svcMetric, setSvcMetric] = useState('');
  const [svcBenefitsText, setSvcBenefitsText] = useState('');
  const [svcIncludedText, setSvcIncludedText] = useState('');
  const [svcTargetBiz, setSvcTargetBiz] = useState('');
  const [svcImage, setSvcImage] = useState('');
  const [svcStatus, setSvcStatus] = useState<'active' | 'draft'>('active');
  const [svcOrder, setSvcOrder] = useState(1);

  // Portfolio modal form
  const [portfolioModalOpen, setPortfolioModalOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | undefined>(undefined);
  const [prjTitle, setPrjTitle] = useState('');
  const [prjClient, setPrjClient] = useState('');
  const [prjCategory, setPrjCategory] = useState<PortfolioCategory>('Web Development');
  const [prjMetric, setPrjMetric] = useState('');
  const [prjDesc, setPrjDesc] = useState('');
  const [prjChallenge, setPrjChallenge] = useState('');
  const [prjStrategy, setPrjStrategy] = useState('');
  const [prjExecution, setPrjExecution] = useState('');
  const [prjIsDemo, setPrjIsDemo] = useState(false);
  const [prjImage, setPrjImage] = useState<string>(STUDIO_IMAGES.portfolioEcommerce);
  const [prjFeatured, setPrjFeatured] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // Testimonial modal form
  const [testimonialModalOpen, setTestimonialModalOpen] = useState(false);
  const [editingTestimonialId, setEditingTestimonialId] = useState<string | undefined>(undefined);
  const [tstName, setTstName] = useState('');
  const [tstRole, setTstRole] = useState('');
  const [tstBusiness, setTstBusiness] = useState('');
  const [tstQuote, setTstQuote] = useState('');
  const [tstOutcome, setTstOutcome] = useState('');
  const [tstRating, setTstRating] = useState(5);
  const [tstApproved, setTstApproved] = useState(true);

  // Blog modal form
  const [blogModalOpen, setBlogModalOpen] = useState(false);
  const [editingBlogId, setEditingBlogId] = useState<string | undefined>(undefined);
  const [blgTitle, setBlgTitle] = useState('');
  const [blgCategory, setBlgCategory] = useState<BlogCategory>('SEO');
  const [blgExcerpt, setBlgExcerpt] = useState('');
  const [blgContent, setBlgContent] = useState('');
  const [blgReadTime, setBlgReadTime] = useState(5);
  const [blgAuthor, setBlgAuthor] = useState('LeadSparks Strategy Team');
  const [blgPublished, setBlgPublished] = useState(true);

  // Admin access form
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');

  useEffect(() => {
    let active = true;
    const verify = async () => {
      if (!authReady) return;
      if (!user) {
        if (active) {
          setIsAdmin(false);
          setCheckingRole(false);
        }
        return;
      }
      setCheckingRole(true);
      const allowed = await checkIsAdminUser(user.uid, user.email, user.emailVerified);
      if (active) {
        setIsAdmin(allowed);
        setCheckingRole(false);
      }
    };
    void verify();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const loadAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    try {
      const [
        enqData,
        bokData,
        audData,
        svcData,
        prjData,
        tstData,
        blgData,
        subData,
        admData,
        initialized,
      ] = await Promise.all([
        fetchAllEnquiriesAdmin(),
        fetchAllConsultationsAdmin(),
        fetchAllAuditRequestsAdmin(),
        fetchAllServicesAdmin(),
        fetchPortfolioProjects(false),
        fetchAllTestimonialsAdmin(),
        fetchAllBlogPostsAdmin(),
        fetchAllNewsletterSubscribersAdmin(),
        fetchAdminsList(),
        isCatalogInitialized(),
      ]);
      setEnquiries(enqData);
      setConsultations(bokData);
      setAudits(audData);
      setServices(svcData);
      setPortfolio(prjData);
      setTestimonials(tstData);
      setBlogPosts(blgData);
      setSubscribers(subData);
      setAdmins(admData);
      setCatalogInitialized(initialized);
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      void loadAllAdminData();
    }
  }, [isAdmin, loadAllAdminData]);

  const showNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(''), 4000);
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to complete Google sign-in.',
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setIsAdmin(false);
  };

  const handleInitializeCatalog = async () => {
    if (!user) return;
    setInitializingCatalog(true);
    try {
      await initializeDefaultCatalog(user.uid);
      await loadAllAdminData();
      onCatalogMutated();
      showNotice('Default LeadSparks services, portfolio, testimonials, and blog guides saved to Firestore.');
    } finally {
      setInitializingCatalog(false);
    }
  };

  const kpis = useMemo(() => {
    const total = enquiries.length;
    const newCount = enquiries.filter((e) => e.status === 'New').length;
    const converted = enquiries.filter((e) => e.status === 'Converted').length;
    const rate = total > 0 ? ((converted / total) * 100).toFixed(1) : '0.0';
    return {
      total,
      newCount,
      converted,
      rate,
      consultationsCount: consultations.length,
      auditsCount: audits.length,
    };
  }, [enquiries, consultations, audits]);

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((item) => {
      if (enquiryFilter !== 'All' && item.status !== enquiryFilter) return false;
      if (enquirySearch.trim()) {
        const q = enquirySearch.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          item.service.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [enquiries, enquiryFilter, enquirySearch]);

  const openEnquiryInspector = (item: EnquiryItem) => {
    setSelectedEnquiry(item);
    setEditEnquiryStatus(item.status);
    setEditEnquiryNotes(item.adminNotes || '');
  };

  const handleSaveEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiry) return;
    setSavingEnquiry(true);
    try {
      await updateEnquiryAdmin(selectedEnquiry.id, editEnquiryStatus, editEnquiryNotes);
      setSelectedEnquiry(null);
      await loadAllAdminData();
      showNotice('Enquiry status updated.');
    } finally {
      setSavingEnquiry(false);
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    await deleteEnquiryAdmin(id);
    setConfirmDeleteId(null);
    if (selectedEnquiry?.id === id) setSelectedEnquiry(null);
    await loadAllAdminData();
    showNotice('Enquiry removed.');
  };

  // Service Form Handlers
  const openServiceModal = (svc?: ServiceItem) => {
    if (svc) {
      setEditingServiceId(svc.id);
      setSvcTitle(svc.title);
      setSvcSummary(svc.summary);
      setSvcDesc(svc.description);
      setSvcMetric(svc.deliverableMetric);
      setSvcBenefitsText(svc.benefits.join('\n'));
      setSvcIncludedText((svc.includedItems || svc.benefits).join('\n'));
      setSvcTargetBiz(svc.targetBusinesses || '');
      setSvcImage(svc.imageUrl);
      setSvcStatus(svc.status);
      setSvcOrder(svc.displayOrder);
    } else {
      setEditingServiceId(undefined);
      setSvcTitle('');
      setSvcSummary('');
      setSvcDesc('');
      setSvcMetric('');
      setSvcBenefitsText('Lower customer acquisition cost\nHigher qualified inbound pipeline');
      setSvcIncludedText('Initial audit & strategy roadmap\nBi-weekly execution sprints\nMonthly KPI review');
      setSvcTargetBiz('Small businesses, startups, and growing brands.');
      setSvcImage('');
      setSvcStatus('active');
      setSvcOrder(services.length + 1);
    }
    setServiceModalOpen(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    const benefits = svcBenefitsText.split('\n').map((l) => l.trim()).filter(Boolean);
    const includedItems = svcIncludedText.split('\n').map((l) => l.trim()).filter(Boolean);
    await saveServiceAdmin(
      {
        title: svcTitle,
        slug: slugify(svcTitle),
        summary: svcSummary,
        description: svcDesc,
        deliverableMetric: svcMetric,
        benefits,
        includedItems,
        targetBusinesses: svcTargetBiz,
        imageUrl: svcImage,
        status: svcStatus,
        displayOrder: svcOrder,
      },
      editingServiceId,
    );
    setServiceModalOpen(false);
    await loadAllAdminData();
    onCatalogMutated();
    showNotice(editingServiceId ? 'Service updated.' : 'Service created.');
  };

  // Portfolio Image Upload Handler via Express /api/upload
  const handlePortfolioImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadError('');

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setUploadError('Please select a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setUploadError('Please select an image smaller than 3 MB.');
      return;
    }

    setUploadingImage(true);
    try {
      const idToken = await user.getIdToken();
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          mimeType: file.type,
          dataBase64: base64,
        }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setUploadError(data.error || 'Image upload failed.');
      } else {
        setPrjImage(data.url);
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to upload image.');
    } finally {
      setUploadingImage(false);
    }
  };

  // Portfolio Form Handlers
  const openPortfolioModal = (prj?: PortfolioProject) => {
    setUploadError('');
    if (prj) {
      setEditingProjectId(prj.id);
      setPrjTitle(prj.title);
      setPrjClient(prj.clientName);
      setPrjCategory(prj.category);
      setPrjMetric(prj.outcomeMetric);
      setPrjDesc(prj.description);
      setPrjChallenge(prj.challenge || '');
      setPrjStrategy(prj.strategy || '');
      setPrjExecution(prj.execution || '');
      setPrjIsDemo(Boolean(prj.isDemo));
      setPrjImage(prj.imageUrl);
      setPrjFeatured(prj.featured);
    } else {
      setEditingProjectId(undefined);
      setPrjTitle('');
      setPrjClient('');
      setPrjCategory('Web Development');
      setPrjMetric('');
      setPrjDesc('');
      setPrjChallenge('');
      setPrjStrategy('');
      setPrjExecution('');
      setPrjIsDemo(false);
      setPrjImage(STUDIO_IMAGES.portfolioEcommerce);
      setPrjFeatured(true);
    }
    setPortfolioModalOpen(true);
  };

  const handleSavePortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    await savePortfolioAdmin(
      {
        title: prjTitle,
        clientName: prjClient,
        category: prjCategory,
        outcomeMetric: prjMetric,
        description: prjDesc,
        challenge: prjChallenge,
        strategy: prjStrategy,
        execution: prjExecution,
        isDemo: prjIsDemo,
        imageUrl: prjImage,
        featured: prjFeatured,
      },
      editingProjectId,
    );
    setPortfolioModalOpen(false);
    await loadAllAdminData();
    onCatalogMutated();
    showNotice(editingProjectId ? 'Portfolio project updated.' : 'Portfolio project added.');
  };

  // Testimonial Form Handlers
  const openTestimonialModal = (tst?: TestimonialItem) => {
    if (tst) {
      setEditingTestimonialId(tst.id);
      setTstName(tst.clientName);
      setTstRole(tst.role);
      setTstBusiness(tst.businessName);
      setTstQuote(tst.quote);
      setTstOutcome(tst.outcome);
      setTstRating(tst.rating);
      setTstApproved(tst.approved);
    } else {
      setEditingTestimonialId(undefined);
      setTstName('');
      setTstRole('');
      setTstBusiness('');
      setTstQuote('');
      setTstOutcome('');
      setTstRating(5);
      setTstApproved(true);
    }
    setTestimonialModalOpen(true);
  };

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveTestimonialAdmin(
      {
        clientName: tstName,
        role: tstRole,
        businessName: tstBusiness,
        quote: tstQuote,
        outcome: tstOutcome,
        rating: tstRating,
        approved: tstApproved,
      },
      editingTestimonialId,
    );
    setTestimonialModalOpen(false);
    await loadAllAdminData();
    onCatalogMutated();
    showNotice(editingTestimonialId ? 'Testimonial updated.' : 'Testimonial added.');
  };

  // Blog Post Form Handlers
  const openBlogModal = (post?: BlogPostItem) => {
    if (post) {
      setEditingBlogId(post.id);
      setBlgTitle(post.title);
      setBlgCategory(post.category);
      setBlgExcerpt(post.excerpt);
      setBlgContent(post.content);
      setBlgReadTime(post.readTimeMinutes);
      setBlgAuthor(post.authorName);
      setBlgPublished(post.published);
    } else {
      setEditingBlogId(undefined);
      setBlgTitle('');
      setBlgCategory('SEO');
      setBlgExcerpt('');
      setBlgContent('');
      setBlgReadTime(5);
      setBlgAuthor('LeadSparks Strategy Team');
      setBlgPublished(true);
    }
    setBlogModalOpen(true);
  };

  const handleSaveBlogPost = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveBlogPostAdmin(
      {
        title: blgTitle,
        slug: slugify(blgTitle),
        category: blgCategory,
        excerpt: blgExcerpt,
        content: blgContent,
        readTimeMinutes: blgReadTime,
        authorName: blgAuthor,
        published: blgPublished,
      },
      editingBlogId,
    );
    setBlogModalOpen(false);
    await loadAllAdminData();
    onCatalogMutated();
    showNotice(editingBlogId ? 'Article updated.' : 'Article published.');
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUid.trim() || !newAdminEmail.trim() || !newAdminName.trim()) return;
    await addAdminRecord(newAdminUid, newAdminEmail, newAdminName);
    setNewAdminUid('');
    setNewAdminEmail('');
    setNewAdminName('');
    await loadAllAdminData();
    showNotice('Administrator access granted.');
  };

  if (!authReady || checkingRole) {
    return (
      <div className="min-h-[70vh] bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-xl p-8 max-w-sm w-full text-center space-y-3">
          <p className="font-display text-lg font-bold text-[#0A1628]">
            Verifying Session
          </p>
          <p className="text-sm text-slate-500">Checking administrator credentials...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[75vh] bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 max-w-md w-full space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-[#0A1628] text-white">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[#0A1628]">
              LeadSparks Admin Portal
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Sign in with an authorized Google account to manage customer enquiries, consultation bookings, SEO audits, services, portfolio case studies, and blog posts.
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700"
            >
              {authError}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Sign In with Google
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="w-full py-2.5 px-4 border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium rounded-lg transition-colors"
            >
              Back to Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[75vh] bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 max-w-md w-full space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-[#0A1628]">
              Access Restricted
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Signed in as <span className="font-semibold text-slate-900">{user.email}</span>. Only authorized LeadSparks administrators may access this dashboard.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2.5 bg-[#0A1628] text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-4 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Admin Sidebar */}
      <aside className="lg:w-64 bg-[#0A1628] text-white shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col justify-between">
        <div className="p-5 space-y-6">
          <div className="space-y-1">
            <p className="font-display text-lg font-bold tracking-tight">
              LeadSparks Admin
            </p>
            <p className="text-xs text-slate-400 truncate">{user.email}</p>
          </div>

          <nav aria-label="Admin sections" className="flex lg:flex-col gap-1 overflow-x-auto">
            {(
              [
                ['enquiries', `Enquiries (${enquiries.length})`],
                ['consultations', `Consultations (${consultations.length})`],
                ['audits', `SEO Audits (${audits.length})`],
                ['services', `Services (${services.length})`],
                ['portfolio', `Portfolio (${portfolio.length})`],
                ['testimonials', `Testimonials (${testimonials.length})`],
                ['blog', `Blog & Guides (${blogPosts.length})`],
                ['newsletter', `Newsletter (${subscribers.length})`],
                ['admins', 'Admin Access'],
              ] as [AdminTab, string][]
            ).map(([tabKey, label]) => {
              const active = activeTab === tabKey;
              return (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setActiveTab(tabKey)}
                  className={`text-left px-3.5 py-2 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-slate-800 hidden lg:flex flex-col gap-2">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="w-full text-left px-3 py-2 text-xs font-medium text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            View Public Website
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-5 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Admin / <span className="capitalize text-slate-800">{activeTab}</span>
            </p>
            <h1 className="font-display text-2xl font-bold text-[#0A1628] capitalize mt-0.5">
              {activeTab === 'enquiries'
                ? 'Customer Enquiries & Lead Pipeline'
                : activeTab === 'consultations'
                ? 'Strategy Consultation Bookings'
                : activeTab === 'audits'
                ? 'Free SEO & Website Audit Requests'
                : activeTab === 'blog'
                ? 'Blog Posts & Marketing Resources'
                : activeTab === 'newsletter'
                ? 'Newsletter Subscribers'
                : activeTab === 'admins'
                ? 'Authorized Administrators'
                : `Manage ${activeTab}`}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!catalogInitialized && (
              <button
                type="button"
                disabled={initializingCatalog}
                onClick={handleInitializeCatalog}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Database className="w-4 h-4" />
                <span>
                  {initializingCatalog ? 'Initializing...' : 'Initialize Default Catalog'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void loadAllAdminData()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {actionNotice && (
          <div
            role="status"
            className="px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-800 flex items-center justify-between"
          >
            <span>{actionNotice}</span>
            <button type="button" onClick={() => setActionNotice('')}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Enquiries</p>
            <p className="font-mono text-2xl font-bold text-[#0A1628] mt-1 tabular-nums">
              {kpis.total}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">New Leads</p>
            <p className="font-mono text-2xl font-bold text-blue-700 mt-1 tabular-nums">
              {kpis.newCount}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Converted</p>
            <p className="font-mono text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
              {kpis.converted}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Lead Conv. Rate</p>
            <p className="font-mono text-2xl font-bold text-[#0A1628] mt-1 tabular-nums">
              {kpis.rate}%
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Consultations</p>
            <p className="font-mono text-2xl font-bold text-[#0A1628] mt-1 tabular-nums">
              {kpis.consultationsCount}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">SEO Audits</p>
            <p className="font-mono text-2xl font-bold text-[#0A1628] mt-1 tabular-nums">
              {kpis.auditsCount}
            </p>
          </div>
        </div>

        {/* ENQUIRIES TAB */}
        {activeTab === 'enquiries' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg w-fit">
                {(['All', 'New', 'Contacted', 'Converted', 'Closed'] as const).map(
                  (status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setEnquiryFilter(status)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        enquiryFilter === status
                          ? 'bg-[#0A1628] text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {status}
                    </button>
                  ),
                )}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={enquirySearch}
                  onChange={(e) => setEnquirySearch(e.target.value)}
                  placeholder="Search name, email, service..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              {filteredEnquiries.length === 0 ? (
                <div className="p-12 text-center space-y-2">
                  <Inbox className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="font-display text-base font-semibold text-slate-900">
                    No matching enquiries
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <th className="py-3 px-4">Client</th>
                        <th className="py-3 px-4">Service</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Submitted</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredEnquiries.map((item) => {
                        const meta = STATUS_META[item.status] || STATUS_META.New;
                        const StatusIcon = meta.Icon;
                        return (
                          <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                            <td className="py-3 px-4">
                              <p className="font-medium text-slate-900">{item.name}</p>
                              <p className="text-xs text-slate-500">
                                {item.email} · {item.phone}
                              </p>
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-700">{item.service}</td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex items-center gap-1.5 text-xs font-medium ${meta.colorClass}`}
                              >
                                <StatusIcon className="w-3.5 h-3.5" />
                                <span>{meta.label}</span>
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                              {item.createdAt
                                ? new Date(item.createdAt).toLocaleDateString()
                                : '—'}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                              <button
                                type="button"
                                onClick={() => openEnquiryInspector(item)}
                                className="px-2.5 py-1 text-xs font-medium text-blue-600 hover:text-blue-800"
                              >
                                Manage
                              </button>
                              {confirmDeleteId === item.id ? (
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteEnquiry(item.id)}
                                  className="px-2.5 py-1 text-xs font-semibold text-red-600"
                                >
                                  Confirm
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  className="p-1 text-slate-400 hover:text-red-600"
                                >
                                  <Trash2 className="w-3.5 h-3.5 inline" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CONSULTATIONS TAB */}
        {activeTab === 'consultations' && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {consultations.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-display text-base font-semibold text-slate-900">
                  No consultation bookings yet
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4">Prospect</th>
                      <th className="py-3 px-4">Focus</th>
                      <th className="py-3 px-4">Slot</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {consultations.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4">
                          <p className="font-medium text-slate-900">
                            {c.name} {c.company ? `(${c.company})` : ''}
                          </p>
                          <p className="text-xs text-slate-500">
                            {c.email} · {c.phone}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-700">{c.serviceFocus}</td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-700 tabular-nums">
                          {c.preferredDate} · {c.preferredSlot}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            aria-label={`Update booking status for ${c.name}`}
                            value={c.status}
                            onChange={async (e) => {
                              await updateConsultationAdmin(
                                c.id,
                                e.target.value as ConsultationStatus,
                                c.notes,
                              );
                              await loadAllAdminData();
                              showNotice('Consultation status updated.');
                            }}
                            className="px-2.5 py-1 text-xs border border-slate-300 rounded-lg bg-white"
                          >
                            <option value="Scheduled">Scheduled</option>
                            <option value="Completed">Completed</option>
                            <option value="Rescheduled">Rescheduled</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* SEO AUDITS TAB */}
        {activeTab === 'audits' && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {audits.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <p className="font-display text-base font-semibold text-slate-900">
                  No free SEO audit requests yet
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4">Requester</th>
                      <th className="py-3 px-4">Website URL</th>
                      <th className="py-3 px-4">Goal</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {audits.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4">
                          <p className="font-medium text-slate-900">{a.name}</p>
                          <p className="text-xs text-slate-500">{a.email}</p>
                        </td>
                        <td className="py-3 px-4 text-xs text-blue-600">
                          <a href={a.websiteUrl} target="_blank" rel="noopener noreferrer" className="underline">
                            {a.websiteUrl}
                          </a>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-700">{a.primaryGoal}</td>
                        <td className="py-3 px-4">
                          <select
                            aria-label={`Update audit status for ${a.websiteUrl}`}
                            value={a.status}
                            onChange={async (e) => {
                              await updateAuditRequestAdmin(
                                a.id,
                                e.target.value as AuditStatus,
                                a.adminNotes || '',
                              );
                              await loadAllAdminData();
                              showNotice('Audit status updated.');
                            }}
                            className="px-2.5 py-1 text-xs border border-slate-300 rounded-lg bg-white"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Reviewed">Reviewed</option>
                            <option value="Sent">Sent</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* SERVICES TAB */}
        {activeTab === 'services' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-600">
                Manage services, deliverables, and target businesses.
              </p>
              <button
                type="button"
                onClick={() => openServiceModal()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg"
              >
                <Plus className="w-4 h-4" />
                <span>Add Service</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((svc) => (
                <div
                  key={svc.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        Order #{svc.displayOrder} · {svc.status === 'active' ? 'Active' : 'Draft'}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openServiceModal(svc)}
                          className="p-1.5 text-slate-500 hover:text-blue-600"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {confirmDeleteId === svc.id ? (
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteServiceAdmin(svc.id);
                              setConfirmDeleteId(null);
                              await loadAllAdminData();
                              onCatalogMutated();
                              showNotice('Service deleted.');
                            }}
                            className="text-xs font-semibold text-red-600"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(svc.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#0A1628]">
                      {svc.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{svc.summary}</p>
                  </div>
                  <p className="font-mono text-xs text-blue-700 pt-3 border-t border-slate-100">
                    {svc.deliverableMetric}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PORTFOLIO TAB */}
        {activeTab === 'portfolio' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-600">
                Add, upload images, edit case study sections, or categorize portfolio work.
              </p>
              <button
                type="button"
                onClick={() => openPortfolioModal()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg"
              >
                <Plus className="w-4 h-4" />
                <span>Add Project</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {portfolio.map((prj) => (
                <div
                  key={prj.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>
                        {prj.category} · {prj.featured ? 'Featured' : 'Standard'}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openPortfolioModal(prj)}
                          className="p-1 text-slate-500 hover:text-blue-600"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {confirmDeleteId === prj.id ? (
                          <button
                            type="button"
                            onClick={async () => {
                              await deletePortfolioAdmin(prj.id);
                              setConfirmDeleteId(null);
                              await loadAllAdminData();
                              onCatalogMutated();
                              showNotice('Project deleted.');
                            }}
                            className="text-xs font-semibold text-red-600"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(prj.id)}
                            className="p-1 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#0A1628]">
                      {prj.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {prj.clientName} {prj.isDemo ? '· Demo Case' : ''}
                    </p>
                    <p className="text-xs text-slate-600 line-clamp-2">{prj.description}</p>
                  </div>
                  <p className="font-mono text-xs text-blue-700 pt-2 border-t border-slate-100">
                    {prj.outcomeMetric}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TESTIMONIALS TAB */}
        {activeTab === 'testimonials' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-600">
                Approve client reviews and control which quotes appear publicly.
              </p>
              <button
                type="button"
                onClick={() => openTestimonialModal()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg"
              >
                <Plus className="w-4 h-4" />
                <span>Add Testimonial</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {testimonials.map((tst) => (
                <div
                  key={tst.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={
                          tst.approved ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'
                        }
                      >
                        {tst.approved ? 'Approved Public' : 'Pending Approval'} · {tst.rating}/5 Stars
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openTestimonialModal(tst)}
                          className="p-1 text-slate-500 hover:text-blue-600"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {confirmDeleteId === tst.id ? (
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteTestimonialAdmin(tst.id);
                              setConfirmDeleteId(null);
                              await loadAllAdminData();
                              onCatalogMutated();
                              showNotice('Testimonial deleted.');
                            }}
                            className="text-xs font-semibold text-red-600"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(tst.id)}
                            className="p-1 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-slate-700">“{tst.quote}”</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 text-xs">
                    <p className="font-semibold text-[#0A1628]">
                      {tst.clientName} — {tst.role}, {tst.businessName}
                    </p>
                    <p className="font-mono text-blue-700 mt-0.5">{tst.outcome}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BLOG TAB */}
        {activeTab === 'blog' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-600">
                Publish guides and marketing resources to the Resources page.
              </p>
              <button
                type="button"
                onClick={() => openBlogModal()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg"
              >
                <Plus className="w-4 h-4" />
                <span>Write Article</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {blogPosts.map((post) => (
                <div
                  key={post.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>
                        {post.category} · {post.published ? 'Published' : 'Draft'}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openBlogModal(post)}
                          className="p-1 text-slate-500 hover:text-blue-600"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {confirmDeleteId === post.id ? (
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteBlogPostAdmin(post.id);
                              setConfirmDeleteId(null);
                              await loadAllAdminData();
                              onCatalogMutated();
                              showNotice('Article deleted.');
                            }}
                            className="text-xs font-semibold text-red-600"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(post.id)}
                            className="p-1 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#0A1628]">
                      {post.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{post.excerpt}</p>
                  </div>
                  <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                    {post.authorName} · {post.readTimeMinutes} min read
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* NEWSLETTER TAB */}
        {activeTab === 'newsletter' && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {subscribers.length === 0 ? (
              <div className="p-12 text-center">
                <p className="font-display text-base font-semibold text-slate-900">
                  No newsletter subscribers yet
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4">Subscriber Email</th>
                      <th className="py-3 px-4">Source</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Subscribed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {subscribers.map((sub) => (
                      <tr key={sub.id}>
                        <td className="py-3 px-4 font-medium text-slate-900">{sub.email}</td>
                        <td className="py-3 px-4 text-xs text-slate-600">{sub.source}</td>
                        <td className="py-3 px-4 text-xs text-emerald-700 font-medium">
                          {sub.status}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs text-slate-500 tabular-nums">
                          {sub.createdAt ? new Date(sub.createdAt).toLocaleDateString() : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ADMINS TAB */}
        {activeTab === 'admins' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#0A1628]">
                Active Administrators
              </h2>
              <div className="divide-y divide-slate-100 text-sm">
                <div className="py-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-900">{BOOTSTRAP_ADMIN_EMAIL}</p>
                    <p className="text-xs text-slate-500">Primary Workspace Owner</p>
                  </div>
                  <span className="text-xs font-medium text-blue-700">Bootstrapped</span>
                </div>
                {admins.map((adm) => (
                  <div key={adm.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-900">
                        {adm.name} ({adm.email})
                      </p>
                      <p className="font-mono text-xs text-slate-500">UID: {adm.id}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await removeAdminRecord(adm.id);
                        await loadAllAdminData();
                        showNotice('Admin record removed.');
                      }}
                      className="text-xs font-medium text-red-600 hover:text-red-800"
                    >
                      Revoke
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleAddAdmin}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h2 className="font-display text-lg font-bold text-[#0A1628]">
                Grant Additional Admin
              </h2>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Firebase Auth UID
                </label>
                <input
                  type="text"
                  required
                  value={newAdminUid}
                  onChange={(e) => setNewAdminUid(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg"
              >
                Add Administrator
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Enquiry Inspector Modal */}
      {selectedEnquiry && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveEnquiry}
            className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 sm:p-7 space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0A1628]">
                  {selectedEnquiry.name}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedEnquiry.email} · {selectedEnquiry.phone}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedEnquiry(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1.5 text-sm">
              <p className="text-xs font-semibold text-blue-700">
                Service: {selectedEnquiry.service}
              </p>
              <p className="text-slate-700 leading-relaxed">{selectedEnquiry.message}</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Pipeline Status
              </label>
              <select
                value={editEnquiryStatus}
                onChange={(e) => setEditEnquiryStatus(e.target.value as EnquiryStatus)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              >
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Converted">Converted</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Internal Follow-up Notes
              </label>
              <textarea
                rows={3}
                maxLength={BLUEPRINT_LIMITS.ENQUIRY.NOTES_MAX}
                value={editEnquiryNotes}
                onChange={(e) => setEditEnquiryNotes(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <a
                href={`https://wa.me/${selectedEnquiry.phone.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Client</span>
              </a>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedEnquiry(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEnquiry}
                  className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg"
                >
                  {savingEnquiry ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Service Modal */}
      {serviceModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveService}
            className="bg-white border border-slate-200 rounded-xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0A1628]">
                {editingServiceId ? 'Edit Service' : 'New Service'}
              </h2>
              <button type="button" onClick={() => setServiceModalOpen(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Service Title
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={BLUEPRINT_LIMITS.SERVICE.TITLE_MAX}
                  value={svcTitle}
                  onChange={(e) => setSvcTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Display Order
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={svcOrder}
                  onChange={(e) => setSvcOrder(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                One-Line Summary
              </label>
              <input
                type="text"
                required
                minLength={10}
                maxLength={BLUEPRINT_LIMITS.SERVICE.SUMMARY_MAX}
                value={svcSummary}
                onChange={(e) => setSvcSummary(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Full Description
              </label>
              <textarea
                rows={3}
                required
                minLength={20}
                maxLength={BLUEPRINT_LIMITS.SERVICE.DESC_MAX}
                value={svcDesc}
                onChange={(e) => setSvcDesc(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Deliverable Metric
                </label>
                <input
                  type="text"
                  required
                  minLength={4}
                  maxLength={BLUEPRINT_LIMITS.SERVICE.METRIC_MAX}
                  value={svcMetric}
                  onChange={(e) => setSvcMetric(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Status
                </label>
                <select
                  value={svcStatus}
                  onChange={(e) => setSvcStatus(e.target.value as 'active' | 'draft')}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                >
                  <option value="active">Active (Public)</option>
                  <option value="draft">Draft (Hidden)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Key Benefits (one per line, max 6)
              </label>
              <textarea
                rows={3}
                required
                value={svcBenefitsText}
                onChange={(e) => setSvcBenefitsText(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                What Is Included (one per line, max 8)
              </label>
              <textarea
                rows={3}
                value={svcIncludedText}
                onChange={(e) => setSvcIncludedText(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Suitable Target Businesses
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.SERVICE.TARGET_MAX}
                value={svcTargetBiz}
                onChange={(e) => setSvcTargetBiz(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setServiceModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg"
              >
                Save Service
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Portfolio Modal with Image Upload */}
      {portfolioModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSavePortfolio}
            className="bg-white border border-slate-200 rounded-xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0A1628]">
                {editingProjectId ? 'Edit Portfolio Project' : 'New Portfolio Project'}
              </h2>
              <button type="button" onClick={() => setPortfolioModalOpen(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Project Title
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={BLUEPRINT_LIMITS.PORTFOLIO.TITLE_MAX}
                  value={prjTitle}
                  onChange={(e) => setPrjTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Client Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={BLUEPRINT_LIMITS.PORTFOLIO.CLIENT_MAX}
                  value={prjClient}
                  onChange={(e) => setPrjClient(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Category
                </label>
                <select
                  value={prjCategory}
                  onChange={(e) => setPrjCategory(e.target.value as PortfolioCategory)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                >
                  {PORTFOLIO_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Verified Result Metric
                </label>
                <input
                  type="text"
                  required
                  minLength={4}
                  maxLength={BLUEPRINT_LIMITS.PORTFOLIO.METRIC_MAX}
                  value={prjMetric}
                  onChange={(e) => setPrjMetric(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Project Overview
              </label>
              <textarea
                rows={2}
                required
                minLength={20}
                maxLength={BLUEPRINT_LIMITS.PORTFOLIO.DESC_MAX}
                value={prjDesc}
                onChange={(e) => setPrjDesc(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Challenge
              </label>
              <textarea
                rows={2}
                maxLength={BLUEPRINT_LIMITS.PORTFOLIO.CASE_SECTION_MAX}
                value={prjChallenge}
                onChange={(e) => setPrjChallenge(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Strategy
                </label>
                <textarea
                  rows={2}
                  maxLength={BLUEPRINT_LIMITS.PORTFOLIO.CASE_SECTION_MAX}
                  value={prjStrategy}
                  onChange={(e) => setPrjStrategy(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Execution
                </label>
                <textarea
                  rows={2}
                  maxLength={BLUEPRINT_LIMITS.PORTFOLIO.CASE_SECTION_MAX}
                  value={prjExecution}
                  onChange={(e) => setPrjExecution(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-700">
                Project Image (Upload, Select Studio Visual, or HTTPS URL)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium rounded-lg cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => void handlePortfolioImageUpload(e)}
                    className="sr-only"
                  />
                </label>
                <select
                  value={prjImage}
                  onChange={(e) => setPrjImage(e.target.value)}
                  className="flex-1 min-w-0 px-3 py-2 text-xs border border-slate-300 rounded-lg"
                >
                  <option value={STUDIO_IMAGES.portfolioEcommerce}>
                    Studio E-Commerce Showcase
                  </option>
                  <option value={STUDIO_IMAGES.portfolioSaas}>
                    Studio SaaS Analytics Showcase
                  </option>
                  <option value={STUDIO_IMAGES.portfolioSocial}>
                    Studio Social & Brand Identity
                  </option>
                  <option value="">Architectural SVG Graphic Fallback</option>
                </select>
              </div>
              {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.PORTFOLIO.IMAGE_MAX}
                value={prjImage}
                onChange={(e) => setPrjImage(e.target.value)}
                placeholder="Or paste /uploads/... or https://..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={prjFeatured}
                  onChange={(e) => setPrjFeatured(e.target.checked)}
                />
                <span>Feature on Home Page</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={prjIsDemo}
                  onChange={(e) => setPrjIsDemo(e.target.checked)}
                />
                <span>Label as Demo Case Study</span>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPortfolioModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg"
              >
                Save Project
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Testimonial Modal */}
      {testimonialModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveTestimonial}
            className="bg-white border border-slate-200 rounded-xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0A1628]">
                {editingTestimonialId ? 'Edit Testimonial' : 'New Testimonial'}
              </h2>
              <button type="button" onClick={() => setTestimonialModalOpen(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Client Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={BLUEPRINT_LIMITS.TESTIMONIAL.NAME_MAX}
                  value={tstName}
                  onChange={(e) => setTstName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Role
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={BLUEPRINT_LIMITS.TESTIMONIAL.ROLE_MAX}
                  value={tstRole}
                  onChange={(e) => setTstRole(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Business Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={BLUEPRINT_LIMITS.TESTIMONIAL.BUSINESS_MAX}
                  value={tstBusiness}
                  onChange={(e) => setTstBusiness(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Client Quote
              </label>
              <textarea
                rows={3}
                required
                minLength={15}
                maxLength={BLUEPRINT_LIMITS.TESTIMONIAL.QUOTE_MAX}
                value={tstQuote}
                onChange={(e) => setTstQuote(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Key Outcome
                </label>
                <input
                  type="text"
                  required
                  minLength={4}
                  maxLength={BLUEPRINT_LIMITS.TESTIMONIAL.OUTCOME_MAX}
                  value={tstOutcome}
                  onChange={(e) => setTstOutcome(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Rating (1–5)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={tstRating}
                  onChange={(e) => setTstRating(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={tstApproved}
                onChange={(e) => setTstApproved(e.target.checked)}
              />
              <span>Approved for Public Website</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTestimonialModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg"
              >
                Save Testimonial
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Blog Modal */}
      {blogModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveBlogPost}
            className="bg-white border border-slate-200 rounded-xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0A1628]">
                {editingBlogId ? 'Edit Article' : 'New Resource Article'}
              </h2>
              <button type="button" onClick={() => setBlogModalOpen(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Article Title
              </label>
              <input
                type="text"
                required
                minLength={5}
                maxLength={BLUEPRINT_LIMITS.BLOG.TITLE_MAX}
                value={blgTitle}
                onChange={(e) => setBlgTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Category
                </label>
                <select
                  value={blgCategory}
                  onChange={(e) => setBlgCategory(e.target.value as BlogCategory)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                >
                  {BLOG_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Read Time (min)
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={blgReadTime}
                  onChange={(e) => setBlgReadTime(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Author
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={BLUEPRINT_LIMITS.BLOG.AUTHOR_MAX}
                  value={blgAuthor}
                  onChange={(e) => setBlgAuthor(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Short Excerpt
              </label>
              <textarea
                rows={2}
                required
                minLength={15}
                maxLength={BLUEPRINT_LIMITS.BLOG.EXCERPT_MAX}
                value={blgExcerpt}
                onChange={(e) => setBlgExcerpt(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Full Article Content
              </label>
              <textarea
                rows={6}
                required
                minLength={50}
                maxLength={BLUEPRINT_LIMITS.BLOG.CONTENT_MAX}
                value={blgContent}
                onChange={(e) => setBlgContent(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={blgPublished}
                onChange={(e) => setBlgPublished(e.target.checked)}
              />
              <span>Publish Publicly</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBlogModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg"
              >
                Save Article
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
