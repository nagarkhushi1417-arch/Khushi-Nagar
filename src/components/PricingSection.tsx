import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { PRICING_PACKAGES } from '../data/defaultCatalog';
import { PageRoute } from '../types';

interface PricingSectionProps {
  onNavigate: (page: PageRoute, preselectService?: string) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ onNavigate }) => {
  const [currency, setCurrency] = useState<'USD' | 'INR'>('USD');

  return (
    <section className="bg-slate-50 py-20 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-sm font-medium text-blue-600">Pricing Packages</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A1628] tracking-tight [text-wrap:balance]">
              Transparent retainers structured for every stage of growth.
            </h2>
          </div>

          <div
            role="group"
            aria-label="Pricing currency"
            className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg w-fit shrink-0"
          >
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                currency === 'USD'
                  ? 'bg-[#0A1628] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              USD ($)
            </button>
            <button
              type="button"
              onClick={() => setCurrency('INR')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                currency === 'INR'
                  ? 'bg-[#0A1628] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              INR (₹)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {PRICING_PACKAGES.map((pkg) => {
            const isFeatured = Boolean(pkg.featured);
            return (
              <article
                key={pkg.id}
                className={`rounded-xl p-8 flex flex-col justify-between gap-8 border ${
                  isFeatured
                    ? 'bg-[#0A1628] text-white border-[#0A1628]'
                    : 'bg-white text-[#0A1628] border-slate-200'
                }`}
              >
                <div className="space-y-5">
                  <div className="space-y-2">
                    <p
                      className={`text-xs font-medium ${
                        isFeatured ? 'text-blue-400' : 'text-blue-600'
                      }`}
                    >
                      {pkg.audienceTitle}
                    </p>
                    <h3 className="font-display text-2xl font-bold">{pkg.name}</h3>
                  </div>

                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono text-3xl sm:text-4xl font-bold tabular-nums">
                      {currency === 'USD' ? pkg.monthlyUsd : pkg.monthlyInr}
                    </span>
                    <span
                      className={`text-sm ${
                        isFeatured ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      / month
                    </span>
                  </div>

                  <p
                    className={`text-sm leading-relaxed ${
                      isFeatured ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {pkg.summary}
                  </p>

                  <ul
                    className={`space-y-3 pt-4 border-t ${
                      isFeatured ? 'border-slate-800' : 'border-slate-100'
                    }`}
                  >
                    {pkg.deliverables.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isFeatured ? 'text-blue-400' : 'text-blue-600'
                          }`}
                        />
                        <span className={isFeatured ? 'text-slate-200' : 'text-slate-700'}>
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('contact', pkg.recommendedService)}
                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    isFeatured
                      ? 'bg-blue-600 hover:bg-blue-500 text-white'
                      : 'bg-[#0A1628] hover:bg-slate-800 text-white'
                  }`}
                >
                  <span>Get Started with {pkg.name}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
