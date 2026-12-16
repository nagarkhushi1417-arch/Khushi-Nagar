import React, { useState } from 'react';
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { AuditSection } from '../components/AuditSection';
import { BookingSection } from '../components/BookingSection';
import { ContactFormSection } from '../components/ContactFormSection';
import {
  AGENCY_EMAIL,
  AGENCY_WHATSAPP_DISPLAY,
  AGENCY_WHATSAPP_NUMBER,
  buildWhatsAppUrl,
} from '../config/contact';
import { ServiceItem } from '../types';

interface ContactPageProps {
  services: ServiceItem[];
  preselectedService?: string;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  services,
  preselectedService,
}) => {
  const [mode, setMode] = useState<'enquiry' | 'booking'>('enquiry');

  return (
    <div>
      {/* Header */}
      <section className="bg-[#0A1628] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-sm font-medium text-blue-400">Contact & Consultations</p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white max-w-3xl [text-wrap:balance]">
            Tell us where you want to grow. We will map the strategy.
          </h1>
          <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
            Submit a project enquiry, reserve a 30-minute consultation slot, or connect directly via WhatsApp or email.
          </p>
        </div>
      </section>

      {/* Form / Consultation Switcher + Direct Channels */}
      <section className="bg-slate-50 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-xl w-fit">
            <button
              type="button"
              onClick={() => setMode('enquiry')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                mode === 'enquiry'
                  ? 'bg-[#0A1628] text-white'
                  : 'text-slate-600 hover:text-[#0A1628]'
              }`}
            >
              Project Enquiry Form
            </button>
            <button
              type="button"
              onClick={() => setMode('booking')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                mode === 'booking'
                  ? 'bg-[#0A1628] text-white'
                  : 'text-slate-600 hover:text-[#0A1628]'
              }`}
            >
              Book 30-Min Consultation
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7">
              {mode === 'enquiry' ? (
                <ContactFormSection
                  services={services}
                  preselectedService={preselectedService}
                />
              ) : (
                <BookingSection
                  services={services}
                  preselectedService={preselectedService}
                />
              )}
            </div>

            <aside className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-7 space-y-5">
                <h2 className="font-display text-xl font-bold text-[#0A1628]">
                  Direct Channels
                </h2>
                <div className="space-y-4 text-sm">
                  <a
                    href={`mailto:${AGENCY_EMAIL}`}
                    className="flex items-start gap-3 text-slate-700 hover:text-blue-600 transition-colors"
                  >
                    <Mail className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#0A1628]">Business Email</p>
                      <p>{AGENCY_EMAIL}</p>
                    </div>
                  </a>

                  <a
                    href={`tel:+${AGENCY_WHATSAPP_NUMBER}`}
                    className="flex items-start gap-3 text-slate-700 hover:text-blue-600 transition-colors"
                  >
                    <Phone className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#0A1628]">Phone / WhatsApp Line</p>
                      <p className="tabular-nums">{AGENCY_WHATSAPP_DISPLAY}</p>
                    </div>
                  </a>

                  <div className="flex items-start gap-3 text-slate-700">
                    <MapPin className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#0A1628]">Markets Served</p>
                      <p>India (Bengaluru · Mumbai · Delhi NCR) & Global Remote</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <a
                    href={buildWhatsAppUrl(
                      'Hello LeadSparks, I would like to discuss digital marketing services for my business.',
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#0A1628] hover:bg-slate-800 text-white text-sm font-medium rounded-lg transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-blue-400" />
                    <span>Start WhatsApp Chat</span>
                  </a>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-7 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#0A1628]">
                  Social Channels
                </h2>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <a
                    href="https://www.linkedin.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-4 py-2.5 border border-slate-200 rounded-lg text-slate-700 hover:border-blue-400 hover:text-blue-600 transition-colors"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <a
                    href="https://www.instagram.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-4 py-2.5 border border-slate-200 rounded-lg text-slate-700 hover:border-blue-400 hover:text-blue-600 transition-colors"
                  >
                    <span>Instagram</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <a
                    href="https://x.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-4 py-2.5 border border-slate-200 rounded-lg text-slate-700 hover:border-blue-400 hover:text-blue-600 transition-colors"
                  >
                    <span>X (Twitter)</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <a
                    href="https://www.youtube.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-4 py-2.5 border border-slate-200 rounded-lg text-slate-700 hover:border-blue-400 hover:text-blue-600 transition-colors"
                  >
                    <span>YouTube</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <AuditSection />
    </div>
  );
};
