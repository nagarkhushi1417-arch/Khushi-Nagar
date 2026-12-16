import React from 'react';
import { ArrowRight } from 'lucide-react';
import { STUDIO_IMAGES } from '../data/defaultCatalog';
import { PageRoute } from '../types';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
}

const AGENCY_VALUES = [
  {
    num: '01',
    title: 'Revenue Over Vanity Metrics',
    description:
      'Impressions and clicks only matter when they translate into qualified enquiries, booked demos, and repeat customer purchases.',
  },
  {
    num: '02',
    title: 'Full-Funnel Craft',
    description:
      'We pair high-clarity brand design and conversion copywriting with disciplined technical tracking so creative and performance reinforce each other.',
  },
  {
    num: '03',
    title: 'Rapid Experimentation',
    description:
      'Marketing environments shift monthly. We run structured two-week testing sprints across ad creative, landing pages, and search clusters.',
  },
  {
    num: '04',
    title: 'Radical Client Transparency',
    description:
      'You own your ad accounts, analytics properties, and creative assets from day one, backed by plain-English reporting.',
  },
];

const WORK_PROCESS = [
  {
    step: '01. Audit & Market Mapping',
    detail:
      'We audit your search footprint, ad account history, website conversion leaks, and competitor positioning to locate immediate growth leverage.',
  },
  {
    step: '02. Strategy Architecture',
    detail:
      'We build a prioritized 90-day roadmap aligning channel budgets, messaging angles, and attribution events with your unit economics.',
  },
  {
    step: '03. Full-Funnel Execution',
    detail:
      'Our specialists launch technical SEO upgrades, landing pages, creative campaigns, and AI-assisted lead workflows without agency handoff delays.',
  },
  {
    step: '04. Iterative Optimization',
    detail:
      'Weekly telemetry reviews trim underperforming spend and double down on winning audiences, keywords, and creative formats.',
  },
];

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div>
      {/* Header Band */}
      <section className="bg-[#0A1628] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-sm font-medium text-blue-400">About LeadSparks</p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white [text-wrap:balance]">
                Where creativity meets smart digital marketing.
              </h1>
              <p className="text-base text-slate-300 leading-relaxed max-w-xl">
                LeadSparks is a digital marketing and technology agency built for small businesses, startups, entrepreneurs, and ambitious e-commerce brands across India and global markets.
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                <span>Work With Our Team</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[260px] rounded-xl overflow-hidden border border-slate-800 bg-slate-900">
              <img
                src={STUDIO_IMAGES.aboutTeam}
                alt="LeadSparks strategy and creative team reviewing campaign performance boards"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-white py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-4">
            <p className="text-sm font-medium text-blue-600">Our Mission</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A1628]">
              Turn scattered marketing spend into predictable customer acquisition.
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Small businesses and startups deserve the same analytical rigor and creative polish as enterprise brands. We bridge strategy, engineering, and storytelling so every rupee or dollar invested creates measurable momentum.
            </p>
          </div>
          <div className="space-y-4">
            <p className="text-sm font-medium text-blue-600">Our Vision</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A1628]">
              Build the most trusted growth partner for modern digital brands.
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              By combining human creative judgment with AI-assisted workflows and transparent attribution, we help emerging companies scale sustainably without bloated retainers or guesswork.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-slate-50 py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-medium text-blue-600">Core Values</p>
            <h2 className="font-display text-3xl font-bold text-[#0A1628] tracking-tight">
              Principles behind every campaign we ship.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {AGENCY_VALUES.map((val) => (
              <div
                key={val.num}
                className="bg-white border border-slate-200 rounded-xl p-8 space-y-3"
              >
                <p className="font-mono text-xs font-medium text-blue-600">
                  {val.num}
                </p>
                <h3 className="font-display text-xl font-bold text-[#0A1628]">
                  {val.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose LeadSparks + Working Process */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-sm font-medium text-blue-600">Why Choose LeadSparks</p>
            <h2 className="font-display text-3xl font-bold text-[#0A1628] tracking-tight [text-wrap:balance]">
              An integrated unit built for speed and accountability.
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Instead of coordinating separate freelancers for SEO, ads, web code, and social design, you work with one cross-functional team sharing a single pipeline target.
            </p>
            <ul className="space-y-3 pt-2 text-sm text-slate-700">
              <li className="py-2 border-b border-slate-100">
                Dedicated senior strategist leading weekly reviews
              </li>
              <li className="py-2 border-b border-slate-100">
                In-house React and technical SEO engineering
              </li>
              <li className="py-2 border-b border-slate-100">
                Built for India and international growth markets
              </li>
              <li className="py-2">
                Zero long-term lock-in contracts—results earn retention
              </li>
            </ul>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <p className="text-sm font-medium text-blue-600">How We Work</p>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white">
              {WORK_PROCESS.map((item) => (
                <div key={item.step} className="p-6 sm:p-7 space-y-2">
                  <h3 className="font-display text-lg font-bold text-[#0A1628]">
                    {item.step}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
