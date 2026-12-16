import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingAssistant } from './components/FloatingAssistant';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_PORTFOLIO,
  DEFAULT_SERVICES,
  DEFAULT_TESTIMONIALS,
} from './data/defaultCatalog';
import { auth } from './lib/firebase';
import {
  fetchPortfolioProjects,
  fetchPublicBlogPosts,
  fetchPublicServices,
  fetchPublicTestimonials,
} from './lib/firestoreService';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { BlogPage } from './pages/BlogPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ServicesPage } from './pages/ServicesPage';
import { TestimonialsPage } from './pages/TestimonialsPage';
import {
  BlogPostItem,
  PageRoute,
  PortfolioProject,
  ServiceItem,
  TestimonialItem,
} from './types';

const VALID_ROUTES: PageRoute[] = [
  'home',
  'about',
  'services',
  'portfolio',
  'testimonials',
  'blog',
  'contact',
  'admin',
];

function parseRouteFromHash(): PageRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (VALID_ROUTES.includes(raw as PageRoute)) {
    return raw as PageRoute;
  }
  return 'home';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>(() => parseRouteFromHash());
  const [preselectedService, setPreselectedService] = useState<string>('');

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [portfolio, setPortfolio] = useState<PortfolioProject[]>(DEFAULT_PORTFOLIO);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(DEFAULT_TESTIMONIALS);
  const [blogPosts, setBlogPosts] = useState<BlogPostItem[]>(DEFAULT_BLOG_POSTS);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(parseRouteFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const loadPublicCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const [svc, prj, tst, blg] = await Promise.all([
        fetchPublicServices(),
        fetchPortfolioProjects(true),
        fetchPublicTestimonials(),
        fetchPublicBlogPosts(),
      ]);
      setServices(svc);
      setPortfolio(prj);
      setTestimonials(tst);
      setBlogPosts(blg);
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    void loadPublicCatalog();
  }, [loadPublicCatalog]);

  const handleNavigate = (page: PageRoute, serviceToSelect?: string) => {
    if (serviceToSelect) {
      setPreselectedService(serviceToSelect);
    } else if (page !== 'contact') {
      setPreselectedService('');
    }
    setCurrentPage(page);
    window.location.hash = page === 'home' ? '' : `#/${page}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-white text-slate-900">
        {currentPage !== 'admin' && (
          <Navbar currentPage={currentPage} onNavigate={(p) => handleNavigate(p)} />
        )}

        <main className="flex-1">
          {currentPage === 'home' && (
            <HomePage
              services={services}
              portfolio={portfolio}
              testimonials={testimonials}
              onNavigate={handleNavigate}
            />
          )}
          {currentPage === 'about' && <AboutPage onNavigate={(p) => handleNavigate(p)} />}
          {currentPage === 'services' && (
            <ServicesPage
              services={services}
              loading={loadingCatalog}
              onNavigate={handleNavigate}
            />
          )}
          {currentPage === 'portfolio' && (
            <PortfolioPage
              portfolio={portfolio}
              loading={loadingCatalog}
              onNavigate={handleNavigate}
            />
          )}
          {currentPage === 'testimonials' && (
            <TestimonialsPage
              testimonials={testimonials}
              loading={loadingCatalog}
              onNavigate={(p) => handleNavigate(p)}
            />
          )}
          {currentPage === 'blog' && (
            <BlogPage
              posts={blogPosts}
              loading={loadingCatalog}
              onNavigate={(p) => handleNavigate(p)}
            />
          )}
          {currentPage === 'contact' && (
            <ContactPage
              services={services}
              preselectedService={preselectedService}
            />
          )}
          {currentPage === 'admin' && (
            <AdminDashboard
              user={user}
              authReady={authReady}
              onNavigate={(p) => handleNavigate(p)}
              onCatalogMutated={() => void loadPublicCatalog()}
            />
          )}
        </main>

        {currentPage !== 'admin' && (
          <>
            <Footer onNavigate={(p) => handleNavigate(p)} />
            <FloatingAssistant onNavigate={(p) => handleNavigate(p)} />
          </>
        )}
      </div>
    </ErrorBoundary>
  );
}
