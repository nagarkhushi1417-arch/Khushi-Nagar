import React from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { PageRoute, TestimonialItem } from '../types';

interface TestimonialsPageProps {
  testimonials: TestimonialItem[];
  loading: boolean;
  onNavigate: (page: PageRoute) => void;
}

export const TestimonialsPage: React.FC<TestimonialsPageProps> = ({
  testimonials,
  loading,
  onNavigate,
}) => {
  const avgRating =
    testimonials.length > 0
      ? (
          testimonials.reduce((acc, item) => acc + item.rating, 0) /
          testimonials.length
        ).toFixed(1)
      : '5.0';

  return (
    <div>
      {/* Header */}
      <section className="bg-[#0A1628] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-5 max-w-2xl">
            <p className="text-sm font-medium text-blue-400">Client Testimonials</p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white [text-wrap:balance]">
              Verified client outcomes and partnership stories.
            </h1>
            <p className="text-base text-slate-300 leading-relaxed">
              Hear directly from founders, directors, and growth leads who partnered with LeadSparks to scale acquisition and revenue.
            </p>
          </div>

          <div className="bg-[#11223D] border border-slate-800 rounded-xl p-6 shrink-0 flex items-center gap-6">
            <div>
              <p className="font-mono text-3xl font-bold text-white tabular-nums">
                {avgRating} / 5.0
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Average verified client rating
              </p>
            </div>
            <div className="h-10 w-px bg-slate-800" aria-hidden="true" />
            <div>
              <p className="font-mono text-3xl font-bold text-white tabular-nums">
                {testimonials.length}
              </p>
              <p className="text-xs text-slate-400 mt-1">Published reviews</p>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Grid */}
      <section className="bg-slate-50 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="bg-white border border-slate-200 rounded-xl h-56 animate-pulse"
                />
              ))}
            </div>
          ) : testimonials.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
              <h2 className="font-display text-xl font-bold text-[#0A1628]">
                No testimonials published yet
              </h2>
              <p className="text-sm text-slate-600">
                Client feedback will appear here once approved in the LeadSparks Admin Dashboard.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {testimonials.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl p-8 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div
                      className="flex items-center gap-1"
                      aria-label={`${item.rating} out of 5 stars`}
                    >
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-4 h-4 fill-blue-600 text-blue-600"
                        />
                      ))}
                    </div>
                    <blockquote className="text-base text-slate-700 leading-relaxed">
                      “{item.quote}”
                    </blockquote>
                  </div>

                  <div className="pt-5 border-t border-slate-100 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="font-display text-base font-bold text-[#0A1628]">
                        {item.clientName}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {item.role} · {item.businessName}
                      </p>
                    </div>
                    <p className="font-mono text-xs font-medium text-blue-700 tabular-nums">
                      {item.outcome}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* CTA Footer Strip */}
          <div className="bg-[#0A1628] text-white rounded-xl p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-display text-2xl font-bold">
                Ready to become our next growth case study?
              </h2>
              <p className="text-sm text-slate-300">
                Book a strategy session to review your current acquisition funnel and growth opportunities.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Schedule Discovery Call</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
