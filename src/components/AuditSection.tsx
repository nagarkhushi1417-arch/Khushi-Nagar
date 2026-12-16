import React, { useState } from 'react';
import { CheckCircle2, Globe2, Search } from 'lucide-react';
import { submitSeoAuditRequest } from '../lib/firestoreService';
import { BLUEPRINT_LIMITS, validateAuditForm } from '../lib/validation';

export const AuditSection: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [primaryGoal, setPrimaryGoal] = useState('Increase organic search traffic & leads');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [refId, setRefId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const validation = validateAuditForm({ name, email, websiteUrl, primaryGoal });
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const id = await submitSeoAuditRequest({
        name,
        email,
        websiteUrl,
        primaryGoal,
      });
      setRefId(id);
      setName('');
      setEmail('');
      setWebsiteUrl('');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not submit audit request right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-[#0A1628] text-white py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-4">
          <p className="text-sm font-medium text-blue-400">Free Growth Diagnostic</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
            Request a Free SEO & Website Conversion Audit.
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Our technical strategists review your Core Web Vitals speed, search indexation, mobile conversion flow, and top competitor keyword gaps within 48 business hours.
          </p>
          <ul className="space-y-2 pt-2 text-sm text-slate-300">
            <li className="flex items-center gap-2">
              <Search className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Technical crawl & ranking opportunity checklist</span>
            </li>
            <li className="flex items-center gap-2">
              <Globe2 className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Landing page speed & lead-capture friction review</span>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-7">
          {refId ? (
            <div className="bg-[#11223D] border border-slate-700 rounded-xl p-8 space-y-4">
              <CheckCircle2 className="w-8 h-8 text-blue-400" />
              <h3 className="font-display text-2xl font-bold text-white">
                Audit Request Queued
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Thank you. Our SEO engineering team has logged your website for a manual 5-point diagnostic review and will email your report within 48 hours.
              </p>
              <p className="font-mono text-xs text-slate-400">Reference: {refId}</p>
              <button
                type="button"
                onClick={() => setRefId(null)}
                className="px-4 py-2 text-xs font-medium text-white border border-slate-600 rounded-lg hover:bg-slate-800"
              >
                Audit Another Website
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="bg-white text-slate-900 rounded-xl p-6 sm:p-8 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="audit-name"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Your Name
                  </label>
                  <input
                    id="audit-name"
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.AUDIT.NAME_MAX}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ananya Kapoor"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="audit-email"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Work Email
                  </label>
                  <input
                    id="audit-email"
                    type="email"
                    required
                    maxLength={BLUEPRINT_LIMITS.AUDIT.EMAIL_MAX}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ananya@brand.com"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="audit-url"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Website URL
                  </label>
                  <input
                    id="audit-url"
                    type="url"
                    required
                    maxLength={BLUEPRINT_LIMITS.AUDIT.URL_MAX}
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://yourbusiness.com"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  {errors.websiteUrl && (
                    <p className="mt-1 text-xs text-red-600">{errors.websiteUrl}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="audit-goal"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Primary Objective
                  </label>
                  <input
                    id="audit-goal"
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.AUDIT.GOAL_MAX}
                    value={primaryGoal}
                    onChange={(e) => setPrimaryGoal(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  {errors.primaryGoal && (
                    <p className="mt-1 text-xs text-red-600">{errors.primaryGoal}</p>
                  )}
                </div>
              </div>

              {submitError && (
                <p className="text-xs text-red-600" role="alert">
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                {submitting ? 'Requesting Audit...' : 'Get My Free SEO & Website Audit'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
