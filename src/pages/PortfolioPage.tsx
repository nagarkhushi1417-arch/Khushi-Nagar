import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { VisualFrame } from '../components/VisualFrame';
import { PageRoute, PortfolioCategory, PortfolioProject } from '../types';

interface PortfolioPageProps {
  portfolio: PortfolioProject[];
  loading: boolean;
  onNavigate: (page: PageRoute, preselectService?: string) => void;
}

const CATEGORIES: ('All' | PortfolioCategory)[] = [
  'All',
  'SEO',
  'Social Media',
  'Content',
  'Web Development',
  'Paid Ads',
  'AI Marketing',
];

export const PortfolioPage: React.FC<PortfolioPageProps> = ({
  portfolio,
  loading,
  onNavigate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | PortfolioCategory>('All');
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);

  const filteredProjects =
    selectedCategory === 'All'
      ? portfolio
      : portfolio.filter((item) => item.category === selectedCategory);

  return (
    <div>
      {/* Header */}
      <section className="bg-[#0A1628] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-sm font-medium text-blue-400">Portfolio & Case Studies</p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white max-w-3xl [text-wrap:balance]">
            Campaigns, web builds, and case studies in action.
          </h1>
          <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
            Explore how LeadSparks tackles growth challenges with strategy, execution, and measurable outcomes across industries.
          </p>
        </div>
      </section>

      {/* Filter Bar + Gallery Grid */}
      <section className="bg-slate-50 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-xl w-fit">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0A1628] text-white'
                      : 'text-slate-600 hover:text-[#0A1628] hover:bg-slate-50'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-white border border-slate-200 rounded-xl h-80 animate-pulse"
                />
              ))}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
              <h2 className="font-display text-xl font-bold text-[#0A1628]">
                No projects listed under {selectedCategory}
              </h2>
              <p className="text-sm text-slate-600">
                Try viewing all categories or ask our team for relevant case studies.
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className="px-4 py-2 bg-[#0A1628] text-white text-sm font-medium rounded-lg"
              >
                Show All Projects
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors"
                >
                  <div>
                    <VisualFrame
                      src={project.imageUrl}
                      alt={`${project.title} for ${project.clientName}`}
                      category={project.category}
                      title={project.title}
                      metric={project.outcomeMetric}
                    />
                    <div className="p-6 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.clientName}</span>
                        {project.isDemo && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Demo Case Study</span>
                          </>
                        )}
                      </div>
                      <h2 className="font-display text-xl font-bold text-[#0A1628]">
                        {project.title}
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {project.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="font-mono text-xs font-medium text-blue-700 truncate tabular-nums">
                      {project.outcomeMetric}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveProject(project)}
                      className="text-xs font-semibold text-[#0A1628] hover:text-blue-600 whitespace-nowrap shrink-0"
                    >
                      Read Case Study
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Full Case Study Detail Modal (Challenge / Strategy / Execution / Verified Results) */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{activeProject.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeProject.clientName}</span>
                {activeProject.isDemo && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Demonstration Case Study</span>
                  </>
                )}
              </div>
              <button
                type="button"
                aria-label="Close case study details"
                onClick={() => setActiveProject(null)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto">
              <VisualFrame
                src={activeProject.imageUrl}
                alt={activeProject.title}
                category={activeProject.category}
                title={activeProject.title}
                metric={activeProject.outcomeMetric}
                aspectClass="aspect-[16/9]"
              />
              <div className="p-6 sm:p-8 space-y-6">
                <div className="space-y-2">
                  <h2
                    id="case-modal-title"
                    className="font-display text-2xl font-bold text-[#0A1628]"
                  >
                    {activeProject.title}
                  </h2>
                  <p className="font-mono text-sm font-medium text-blue-700 tabular-nums">
                    Verified Result: {activeProject.outcomeMetric}
                  </p>
                </div>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {activeProject.description}
                </p>

                {(activeProject.challenge || activeProject.strategy || activeProject.execution) && (
                  <div className="space-y-4 pt-4 border-t border-slate-100">
                    {activeProject.challenge && (
                      <div>
                        <h3 className="font-display text-sm font-bold text-[#0A1628]">
                          01. The Challenge
                        </h3>
                        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                          {activeProject.challenge}
                        </p>
                      </div>
                    )}
                    {activeProject.strategy && (
                      <div>
                        <h3 className="font-display text-sm font-bold text-[#0A1628]">
                          02. The Strategy
                        </h3>
                        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                          {activeProject.strategy}
                        </p>
                      </div>
                    )}
                    {activeProject.execution && (
                      <div>
                        <h3 className="font-display text-sm font-bold text-[#0A1628]">
                          03. Execution
                        </h3>
                        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                          {activeProject.execution}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      const cat = activeProject.category;
                      setActiveProject(null);
                      onNavigate('contact', cat);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                  >
                    <span>Plan a Similar Campaign</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveProject(null)}
                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
