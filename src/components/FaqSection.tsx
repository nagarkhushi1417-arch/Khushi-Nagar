import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { DEFAULT_FAQS } from '../data/defaultCatalog';

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="bg-white py-20 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-4">
          <p className="text-sm font-medium text-blue-600">Frequently Asked Questions</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A1628] tracking-tight [text-wrap:balance]">
            Clarity before you commit to a growth partner.
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Answers to common questions about campaign timelines, account ownership, reporting cadence, and our free audit process.
          </p>
        </div>

        <div className="lg:col-span-7 divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white">
          {DEFAULT_FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
                >
                  <span className="font-display text-base font-semibold text-[#0A1628]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-blue-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
