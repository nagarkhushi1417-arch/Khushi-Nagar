import React, { useState } from 'react';
import { ArrowRight, BookOpen, X } from 'lucide-react';
import { BlogCategory, BlogPostItem, PageRoute } from '../types';

interface BlogPageProps {
  posts: BlogPostItem[];
  loading: boolean;
  onNavigate: (page: PageRoute) => void;
}

const BLOG_CATEGORIES: ('All' | BlogCategory)[] = [
  'All',
  'SEO',
  'Paid Media',
  'AI Strategy',
  'Content',
  'Conversion',
];

export const BlogPage: React.FC<BlogPageProps> = ({ posts, loading, onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | BlogCategory>('All');
  const [activePost, setActivePost] = useState<BlogPostItem | null>(null);

  const filteredPosts =
    selectedCategory === 'All'
      ? posts
      : posts.filter((p) => p.category === selectedCategory);

  return (
    <div>
      {/* Header */}
      <section className="bg-[#0A1628] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-sm font-medium text-blue-400">Blog & Resources</p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white max-w-3xl [text-wrap:balance]">
            Field notes on search, creative performance, and AI growth systems.
          </h1>
          <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
            Practical playbooks from the LeadSparks strategy team to help founders and marketers acquire customers efficiently.
          </p>
        </div>
      </section>

      {/* Filter & Articles */}
      <section className="bg-slate-50 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-xl w-fit">
            {BLOG_CATEGORIES.map((category) => {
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-white border border-slate-200 rounded-xl h-64 animate-pulse"
                />
              ))}
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
              <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
              <h2 className="font-display text-xl font-bold text-[#0A1628]">
                No articles published in {selectedCategory}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className="px-4 py-2 bg-[#0A1628] text-white text-sm font-medium rounded-lg"
              >
                View All Resources
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between gap-6 hover:border-blue-300 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-blue-700">{post.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{post.readTimeMinutes} min read</span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#0A1628] leading-snug">
                      {post.title}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500 truncate">{post.authorName}</span>
                    <button
                      type="button"
                      onClick={() => setActivePost(post)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1628] hover:text-blue-600 whitespace-nowrap shrink-0"
                    >
                      <span>Read Guide</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Article Reader Modal */}
      {activePost && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="blog-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <article className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-blue-700">{activePost.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activePost.readTimeMinutes} min read</span>
                <span aria-hidden="true">·</span>
                <span>{activePost.authorName}</span>
              </div>
              <button
                type="button"
                onClick={() => setActivePost(null)}
                aria-label="Close article"
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto space-y-5">
              <h2
                id="blog-modal-title"
                className="font-display text-2xl sm:text-3xl font-bold text-[#0A1628] leading-tight"
              >
                {activePost.title}
              </h2>
              <p className="text-base font-medium text-slate-700 leading-relaxed">
                {activePost.excerpt}
              </p>
              <div className="pt-4 border-t border-slate-100 space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                {activePost.content}
              </div>
              <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-slate-500">
                  Want help implementing this playbook for your business?
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActivePost(null);
                    onNavigate('contact');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg"
                >
                  <span>Book a Strategy Call</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
};
