import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Mail, MessageCircle, Send } from 'lucide-react';
import {
  AGENCY_EMAIL,
  AGENCY_WHATSAPP_DISPLAY,
  buildMailtoUrl,
  buildWhatsAppUrl,
} from '../config/contact';
import { submitPublicEnquiry } from '../lib/firestoreService';
import { BLUEPRINT_LIMITS, validateEnquiryForm } from '../lib/validation';
import { ServiceItem } from '../types';

interface ContactFormSectionProps {
  services: ServiceItem[];
  preselectedService?: string;
  compact?: boolean;
}

export const ContactFormSection: React.FC<ContactFormSectionProps> = ({
  services,
  preselectedService = '',
  compact = false,
}) => {
  const defaultService =
    preselectedService || services[0]?.title || 'Search Engine Optimization';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(defaultService);
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState<{
    refId: string;
    name: string;
    email: string;
    phone: string;
    service: string;
    message: string;
  } | null>(null);
  const lastSubmitTimestamp = useRef<number>(0);

  useEffect(() => {
    if (preselectedService) {
      setService(preselectedService);
    } else if (!service && services[0]?.title) {
      setService(services[0].title);
    }
  }, [preselectedService, services, service]);

  const serviceOptions = Array.from(
    new Set([
      ...services.map((s) => s.title),
      'Search Engine Optimization',
      'Social Media Marketing',
      'Content Creation',
      'Website Development',
      'Paid Advertising',
      'AI-Powered Marketing',
    ]),
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    // Silent spam trap for automated bots filling hidden honeypot field
    if (honeypot.trim().length > 0) {
      setSubmittedQuery({
        refId: 'LS-VERIFIED',
        name,
        email,
        phone,
        service,
        message,
      });
      return;
    }

    // Client-side rate limit: 20-second cooldown between submissions
    const now = Date.now();
    if (now - lastSubmitTimestamp.current < 20000) {
      setSubmitError('Please wait a few seconds before sending another enquiry.');
      return;
    }

    const validationErrors = validateEnquiryForm({
      name,
      email,
      phone,
      service,
      message,
    });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const refId = await submitPublicEnquiry({
        name,
        email,
        phone,
        service,
        message,
      });
      lastSubmitTimestamp.current = Date.now();
      setSubmittedQuery({
        refId,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        service,
        message: message.trim(),
      });
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      console.error(err);
      setSubmitError(
        'We could not submit your enquiry right now. Please try again or reach us directly on WhatsApp.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedQuery) {
    const querySummary = [
      `New LeadSparks Query (Ref: ${submittedQuery.refId})`,
      `Name: ${submittedQuery.name}`,
      `Email: ${submittedQuery.email}`,
      `Phone: ${submittedQuery.phone}`,
      `Service: ${submittedQuery.service}`,
      `Message: ${submittedQuery.message}`,
    ].join('\n');

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-5">
        <div className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-blue-50 text-blue-600">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <h3 className="font-display text-2xl font-bold text-[#0A1628]">
            Enquiry Received
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed max-w-md">
            Thank you for contacting LeadSparks. Your request for{' '}
            <span className="font-semibold text-slate-900">{submittedQuery.service}</span> has been saved. You can also forward your query directly to our WhatsApp ({AGENCY_WHATSAPP_DISPLAY}) or email ({AGENCY_EMAIL}) below.
          </p>
          <p className="font-mono text-xs text-slate-500 pt-1">
            Reference ID: {submittedQuery.refId}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={buildWhatsAppUrl(querySummary)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Send Query on WhatsApp</span>
          </a>
          <a
            href={buildMailtoUrl(
              `LeadSparks Query: ${submittedQuery.service} (${submittedQuery.refId})`,
              querySummary,
            )}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#0A1628] hover:bg-slate-800 rounded-lg transition-colors"
          >
            <Mail className="w-4 h-4" />
            <span>Email Query</span>
          </a>
          <button
            type="button"
            onClick={() => setSubmittedQuery(null)}
            className="px-4 py-2.5 text-sm font-medium text-[#0A1628] border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Send Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={`bg-white border border-slate-200 rounded-xl ${
        compact ? 'p-6 sm:p-8' : 'p-6 sm:p-10'
      } space-y-5`}
    >
      {/* Hidden anti-spam honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website_url">Website</label>
        <input
          id="website_url"
          name="website_url"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label
            htmlFor="enquiry-name"
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Full Name
          </label>
          <input
            id="enquiry-name"
            type="text"
            required
            maxLength={BLUEPRINT_LIMITS.ENQUIRY.NAME_MAX}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Rohan Mehta"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
          {errors.name && (
            <p className="mt-1.5 text-xs text-red-600">{errors.name}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="enquiry-email"
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Work Email
          </label>
          <input
            id="enquiry-email"
            type="email"
            required
            maxLength={BLUEPRINT_LIMITS.ENQUIRY.EMAIL_MAX}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="rohan@company.com"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label
            htmlFor="enquiry-phone"
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Phone / WhatsApp Number
          </label>
          <input
            id="enquiry-phone"
            type="tel"
            required
            maxLength={BLUEPRINT_LIMITS.ENQUIRY.PHONE_MAX}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={AGENCY_WHATSAPP_DISPLAY}
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
          {errors.phone && (
            <p className="mt-1.5 text-xs text-red-600">{errors.phone}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="enquiry-service"
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Service Needed
          </label>
          <select
            id="enquiry-service"
            value={service}
            onChange={(e) => setService(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          >
            {serviceOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errors.service && (
            <p className="mt-1.5 text-xs text-red-600">{errors.service}</p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="enquiry-message"
          className="block text-sm font-medium text-slate-800 mb-1.5"
        >
          Project Goals & Timeline
        </label>
        <textarea
          id="enquiry-message"
          rows={compact ? 3 : 4}
          required
          maxLength={BLUEPRINT_LIMITS.ENQUIRY.MESSAGE_MAX}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your business, current monthly growth targets, and what you want to achieve in the next 90 days."
          className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 resize-y"
        />
        {errors.message && (
          <p className="mt-1.5 text-xs text-red-600">{errors.message}</p>
        )}
      </div>

      {submitError && (
        <div
          role="alert"
          className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700"
        >
          {submitError}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <Send className="w-4 h-4" />
          <span>{submitting ? 'Submitting Enquiry...' : 'Request Strategy Proposal'}</span>
        </button>

        <a
          href={buildWhatsAppUrl('Hello LeadSparks, I would like to book a strategy call.')}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors"
        >
          <MessageCircle className="w-4 h-4 text-blue-600" />
          <span>Or chat on WhatsApp</span>
        </a>
      </div>
    </form>
  );
};
