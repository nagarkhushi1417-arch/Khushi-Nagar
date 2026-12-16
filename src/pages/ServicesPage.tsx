import React from 'react';
import { ArrowRight, Check, Layers, Users } from 'lucide-react';
import { AuditSection } from '../components/AuditSection';
import { PricingSection } from '../components/PricingSection';
import { PageRoute, ServiceItem } from '../types';

interface ServicesPageProps {
  services: ServiceItem[];
  loading: boolean;
  onNavigate: (page: PageRoute, preselectService?: string) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({
  services,
  loading,
  onNavigate,
}) => {
  return (
    <div>
      {/* Header Band */}
      <section className="bg-[#0A1628] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-sm font-medium text-blue-400">Our Services</p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white max-w-3xl [text-wrap:balance]">
            Digital marketing capabilities engineered for measurable revenue growth.
          </h1>
          <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
            Every LeadSparks engagement combines clear creative positioning, technical precision, and transparent conversion tracking.
          </p>
        </div>
      </section>

      {/* Individual Service Sections */}
      <section className="bg-slate-50 py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {loading ? (
            <div className="grid grid-cols-1 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-white border border-slate-200 rounded-xl p-8 h-64 animate-pulse"
                />
              ))}
            </div>
          ) : services.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
              <h2 className="font-display text-xl font-bold text-[#0A1628]">
                No active services published yet
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Our team is updating our service catalog. Contact us directly for a tailored digital marketing proposal.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Get Started
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {services.map((service, index) => {
                const numLabel = String(index + 1).padStart(2, '0');
                const includedList =
                  service.includedItems && service.includedItems.length > 0
                    ? service.includedItems
                    : service.benefits;

                return (
                  <article
                    key={service.id}
                    className="bg-white border border-slate-200 rounded-xl p-7 sm:p-10 space-y-8"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 pb-6 border-b border-slate-100">
                      <div className="space-y-3 max-w-3xl">
                        <p className="font-mono text-xs font-medium text-blue-600">
                          {service.deliverableMetric}
                        </p>
                        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A1628]">
                          {numLabel}. {service.title}
                        </h2>
                        <p className="text-base text-slate-600 leading-relaxed">
                          {service.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigate('contact', service.title)}
                        className="inline-flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 self-start"
                      >
                        <span>Get Started</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-[#0A1628]">
                          Key Benefits
                        </h3>
                        <ul className="space-y-2.5">
                          {service.benefits.map((benefit, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 text-sm text-slate-700"
                            >
                              <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                              <span>{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-3">
                        <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A1628]">
                          <Layers className="w-4 h-4 text-blue-600" />
                          <span>What Is Included</span>
                        </h3>
                        <ul className="space-y-2.5">
                          {includedList.map((inc, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 text-sm text-slate-700"
                            >
                              <span className="font-mono text-xs text-blue-600 mt-0.5">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <span>{inc}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
                        <div className="space-y-2">
                          <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A1628]">
                            <Users className="w-4 h-4 text-blue-600" />
                            <span>Ideal For</span>
                          </h3>
                          <p className="text-sm text-slate-600 leading-relaxed">
                            {service.targetBusinesses ||
                              'Small businesses, startups, e-commerce storefronts, and growing B2B teams.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigate('contact', service.title)}
                          className="text-left text-xs font-semibold text-blue-600 hover:text-blue-800"
                        >
                          Request {service.title} Proposal →
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Pricing & Free Audit */}
      <PricingSection onNavigate={onNavigate} />
      <AuditSection />
    </div>
  );
};
