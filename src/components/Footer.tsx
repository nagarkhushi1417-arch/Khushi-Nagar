import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Mail, MessageCircle } from 'lucide-react';
import { AGENCY_EMAIL, AGENCY_WHATSAPP_DISPLAY, buildWhatsAppUrl } from '../config/contact';
import { subscribeNewsletter } from '../lib/firestoreService';
import { BLUEPRINT_PATTERNS } from '../lib/validation';
import { PageRoute } from '../types';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const year = new Date().getFullYear();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!BLUEPRINT_PATTERNS.EMAIL.test(cleaned)) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }
    setStatus('submitting');
    setMessage('');
    try {
      await subscribeNewsletter(cleaned, 'footer');
      setStatus('success');
      setMessage('Subscribed to LeadSparks Growth Briefs.');
      setEmail('');
    } catch (err) {
      setStatus('error');
      setMessage(
        err instanceof Error ? err.message : 'Unable to subscribe right now.',
      );
    }
  };

  return (
    <footer className="bg-[#0A1628] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-800">
          <div className="md:col-span-4 space-y-4">
            <div className="font-display text-2xl font-bold text-white tracking-tight">
              LeadSparks
            </div>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              LeadSparks – Where Creativity Meets Smart Digital Marketing.
            </p>
            <p className="text-sm font-medium text-blue-400">
              Your Growth. Our Strategy.
            </p>

            {/* Newsletter Subscription */}
            <div className="pt-3 space-y-2.5">
              <p className="text-xs font-semibold text-white">
                Monthly Growth Playbooks
              </p>
              {status === 'success' ? (
                <div className="inline-flex items-center gap-2 text-xs text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{message}</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} noValidate className="flex gap-2">
                  <input
                    type="email"
                    required
                    aria-label="Newsletter email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="flex-1 min-w-0 px-3 py-2 text-xs text-white bg-[#11223D] border border-slate-700 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {status === 'submitting' ? 'Saving...' : 'Subscribe'}
                  </button>
                </form>
              )}
              {status === 'error' && (
                <p className="text-xs text-red-400">{message}</p>
              )}
            </div>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-sm font-semibold text-white">Explore</h3>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
              {(
                [
                  ['Home', 'home'],
                  ['About Us', 'about'],
                  ['Services', 'services'],
                  ['Portfolio', 'portfolio'],
                  ['Testimonials', 'testimonials'],
                  ['Resources & Blog', 'blog'],
                  ['Contact & Book Call', 'contact'],
                ] as [string, PageRoute][]
              ).map(([label, route]) => (
                <li key={route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(route)}
                    className="text-slate-400 hover:text-white transition-colors text-left"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-sm font-semibold text-white">Connect</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <a
                  href={`mailto:${AGENCY_EMAIL}`}
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>{AGENCY_EMAIL}</span>
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl(
                    'Hello LeadSparks, I would like to discuss growth marketing services.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>WhatsApp Strategy Desk ({AGENCY_WHATSAPP_DISPLAY})</span>
                </a>
              </li>
              <li className="pt-2 flex items-center gap-5 text-xs font-medium text-slate-400">
                <a
                  href="https://www.linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  LinkedIn <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://www.instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  Instagram <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://x.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  X <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {year} LeadSparks Digital Marketing Agency. Serving India & Global Brands.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="text-slate-400 hover:text-white underline underline-offset-4 transition-colors"
          >
            Admin Dashboard
          </button>
        </div>
      </div>
    </footer>
  );
};
