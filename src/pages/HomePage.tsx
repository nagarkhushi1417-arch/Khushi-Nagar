import React, { useEffect, useState } from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { AuditSection } from '../components/AuditSection';
import { ContactFormSection } from '../components/ContactFormSection';
import { FaqSection } from '../components/FaqSection';
import { PricingSection } from '../components/PricingSection';
import { VisualFrame } from '../components/VisualFrame';
import { AGENCY_EMAIL, AGENCY_WHATSAPP_DISPLAY, buildWhatsAppUrl } from '../config/contact';
import { STUDIO_IMAGES } from '../data/defaultCatalog';
import { PageRoute, PortfolioProject, ServiceItem, TestimonialItem } from '../types';

interface HomePageProps {
  services: ServiceItem[];
  portfolio: PortfolioProject[];
  testimonials: TestimonialItem[];
  onNavigate: (page: PageRoute, preselectService?: string) => void;
}

function useCountUp(target: number, durationMs = 900): number {
  const [val, setVal] = useState(target);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setVal(target);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(target * eased * 10) / 10);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setVal(target);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);

  return val;
}

const WHY_CHOOSE_ITEMS = [
  {
    num: '01',
    title: 'Revenue-Aligned Strategy',
    text: 'We measure success by qualified pipeline, demo bookings, and net-positive ROAS rather than hollow impressions.',
  },
  {
    num: '02',
    title: 'Creative + Technical Under One Roof',
    text: 'Brand storytelling, conversion engineering, SEO architecture, and paid media run inside one coordinated sprint team.',
  },
  {
    num: '03',
    title: 'AI-Accelerated Execution',
    text: 'Automated lead response, predictive audience testing, and live attribution keep your acquisition engine fast and lean.',
  },
  {
    num: '04',
    title: 'Full Account Ownership',
    text: 'Every ad account, analytics property, website repository, and creative asset stays 100% owned by your business.',
  },
];

const WORKING_PROCESS = [
  {
    step: '01. Audit & Market Mapping',
    detail:
      'We inspect your website conversion flow, search footprint, and ad account history to find immediate growth leverage.',
  },
  {
    step: '02. Strategy Architecture',
    detail:
      'We design a prioritized 90-day channel plan linking creative messaging, landing pages, and clear KPI targets.',
  },
  {
    step: '03. Full-Funnel Execution',
    detail:
      'Our specialists ship technical SEO fixes, responsive pages, ad creatives, and automated lead capture workflows.',
  },
  {
    step: '04. Iterative Optimization',
    detail:
      'Bi-weekly testing sprints reallocate budget toward winning keywords, audiences, and high-converting offers.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  services,
  portfolio,
  testimonials,
  onNavigate,
}) => {
  const featuredProjects = portfolio.filter((p) => p.featured).slice(0, 3);
  const displayProjects =
    featuredProjects.length > 0 ? featuredProjects : portfolio.slice(0, 3);
  const displayTestimonials = testimonials.slice(0, 3);

  const leadLift = useCountUp(140);
  const roasVal = useCountUp(3.4);
  const launchCount = useCountUp(48);
  const retentionRate = useCountUp(94);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-[#0A1628] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
              <div className="space-y-6">
                <p className="text-sm font-medium text-blue-400 tracking-wide">
                  LeadSparks · Your Growth. Our Strategy.
                </p>
                <h1 className="font-display text-[clamp(2.25rem,4vw,3.65rem)] font-bold leading-[1.08] tracking-tight text-white [text-wrap:balance]">
                  Turn Your Digital Presence Into Business Growth.
                </h1>
                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                  At LeadSparks, we combine creativity, digital marketing and AI-powered strategies to help businesses reach the right audience, generate leads and grow online.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A1628]"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="inline-flex items-center gap-1.5 py-2 text-sm font-medium text-slate-200 hover:text-white underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Our Services
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[260px] lg:min-h-[400px] rounded-xl overflow-hidden border border-slate-800 bg-slate-900">
                <img
                  src={STUDIO_IMAGES.heroStudio}
                  alt="LeadSparks digital marketing strategists collaborating inside a modern agency studio"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column animated quantitative proof strip */}
          <div className="mt-14 pt-10 border-t border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="font-mono text-2xl sm:text-3xl font-medium text-white tabular-nums">
                +{Math.round(leadLift)}%
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Avg. qualified inbound leads in 6 months
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl sm:text-3xl font-medium text-white tabular-nums">
                {roasVal.toFixed(1)}x
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Verified blended paid media ROAS
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl sm:text-3xl font-medium text-white tabular-nums">
                {Math.round(launchCount)}+
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Brand websites and campaign launches
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl sm:text-3xl font-medium text-white tabular-nums">
                {Math.round(retentionRate)}%
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Annual client partnership retention
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About Snapshot */}
      <section className="bg-white py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-sm font-medium text-blue-600">About LeadSparks</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A1628] tracking-tight [text-wrap:balance]">
              Where creativity meets smart digital marketing.
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-5">
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              Growing businesses rarely stall from a lack of effort—they stall when creative execution and acquisition analytics work in silos. LeadSparks unites technical SEO, conversion web engineering, performance media, and AI automation into one accountable growth engine for brands in India and international markets.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
            >
              <span>Learn more about our agency</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Featured Services Bento Grid */}
      <section className="bg-slate-50 py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-sm font-medium text-blue-600">Featured Services</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A1628] tracking-tight [text-wrap:balance]">
                Six integrated disciplines built to convert attention into pipeline.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0A1628] hover:text-blue-600 transition-colors whitespace-nowrap shrink-0"
            >
              <span>View all service details</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
            {services.map((service, index) => {
              const numLabel = String(index + 1).padStart(2, '0');
              return (
                <article
                  key={service.id}
                  className="md:col-span-3 bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between gap-6 hover:border-blue-300 transition-colors"
                >
                  <div className="space-y-3">
                    <h3 className="font-display text-xl font-bold text-[#0A1628]">
                      {numLabel}. {service.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {service.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-xs font-medium text-blue-700 tabular-nums">
                      {service.deliverableMetric}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('contact', service.title)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A1628] hover:text-blue-600 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Get Started</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose LeadSparks + Our Working Process */}
      <section className="bg-white py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          {/* Why Choose LeadSparks */}
          <div className="space-y-10">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-medium text-blue-600">Why Choose LeadSparks</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A1628] tracking-tight [text-wrap:balance]">
                Built for speed, clarity, and accountable client ROI.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {WHY_CHOOSE_ITEMS.map((item) => (
                <div
                  key={item.num}
                  className="border border-slate-200 rounded-xl p-6 space-y-3 bg-slate-50/50"
                >
                  <p className="font-mono text-xs font-medium text-blue-600">{item.num}</p>
                  <h3 className="font-display text-lg font-bold text-[#0A1628]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Working Process */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pt-4 border-t border-slate-100">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-sm font-medium text-blue-600">Our Working Process</p>
              <h2 className="font-display text-3xl font-bold text-[#0A1628] tracking-tight [text-wrap:balance]">
                From diagnostic audit to compounding growth in four steps.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Every partnership follows a clear operational cadence with weekly milestones and transparent attribution.
              </p>
            </div>
            <div className="lg:col-span-7 divide-y divide-slate-200 border border-slate-200 rounded-xl">
              {WORKING_PROCESS.map((proc) => (
                <div key={proc.step} className="p-6 space-y-1.5">
                  <h3 className="font-display text-lg font-bold text-[#0A1628]">
                    {proc.step}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{proc.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Portfolio Case Studies */}
      <section className="bg-slate-50 py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-sm font-medium text-blue-600">Featured Portfolio</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A1628] tracking-tight [text-wrap:balance]">
                Case studies demonstrating strategy, execution, and results.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('portfolio')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0A1628] hover:text-blue-600 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Browse full portfolio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {displayProjects.map((project) => (
              <article
                key={project.id}
                onClick={() => onNavigate('portfolio')}
                className="group cursor-pointer border border-slate-200 rounded-xl overflow-hidden bg-white hover:border-slate-300 transition-colors flex flex-col"
              >
                <VisualFrame
                  src={project.imageUrl}
                  alt={`${project.title} for ${project.clientName}`}
                  category={project.category}
                  title={project.title}
                  metric={project.outcomeMetric}
                />
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.clientName}</span>
                      {project.isDemo && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-500">Demo Case</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#0A1628] group-hover:text-blue-600 transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {project.description}
                    </p>
                  </div>
                  <p className="font-mono text-xs font-medium text-blue-700 pt-3 border-t border-slate-100 tabular-nums">
                    {project.outcomeMetric}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Packages */}
      <PricingSection onNavigate={onNavigate} />

      {/* Client Testimonials */}
      <section className="bg-white py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-sm font-medium text-blue-600">Client Testimonials</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A1628] tracking-tight [text-wrap:balance]">
                Trusted by founders and marketing leaders.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('testimonials')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0A1628] hover:text-blue-600 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Read all reviews</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayTestimonials.map((item) => (
              <article
                key={item.id}
                className="bg-slate-50 border border-slate-200 rounded-xl p-7 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-1" aria-label={`${item.rating} out of 5 stars`}>
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-blue-600 text-blue-600" />
                    ))}
                  </div>
                  <blockquote className="text-sm text-slate-700 leading-relaxed">
                    “{item.quote}”
                  </blockquote>
                </div>

                <div className="pt-4 border-t border-slate-200 space-y-1">
                  <p className="font-display text-sm font-bold text-[#0A1628]">
                    {item.clientName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.role} · {item.businessName}
                  </p>
                  <p className="font-mono text-xs text-blue-700 pt-1 tabular-nums">
                    {item.outcome}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Free SEO & Website Audit */}
      <AuditSection />

      {/* FAQ Accordion */}
      <FaqSection />

      {/* Final Conversion CTA + Contact Form */}
      <section className="bg-slate-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-sm font-medium text-blue-600">Get Started Today</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A1628] tracking-tight [text-wrap:balance]">
              Ready to turn your digital presence into steady business growth?
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Send your enquiry or book a 30-minute consultation call. Our strategists will respond with clear next steps within one business day.
            </p>
            <div className="pt-2 space-y-2 text-sm text-slate-600">
              <p>
                Email:{' '}
                <a href={`mailto:${AGENCY_EMAIL}`} className="font-medium text-[#0A1628] hover:text-blue-600">
                  {AGENCY_EMAIL}
                </a>
              </p>
              <p>
                WhatsApp Strategy Desk:{' '}
                <a
                  href={buildWhatsAppUrl('Hello LeadSparks, I have a query about your digital marketing services.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#0A1628] hover:text-blue-600"
                >
                  {AGENCY_WHATSAPP_DISPLAY}
                </a>
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactFormSection services={services} compact />
          </div>
        </div>
      </section>
    </div>
  );
};
