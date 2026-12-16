import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, Mail, MessageCircle } from 'lucide-react';
import {
  AGENCY_WHATSAPP_DISPLAY,
  buildMailtoUrl,
  buildWhatsAppUrl,
} from '../config/contact';
import { submitConsultationBooking } from '../lib/firestoreService';
import { BLUEPRINT_LIMITS, validateBookingForm } from '../lib/validation';
import { ServiceItem } from '../types';

interface BookingSectionProps {
  services: ServiceItem[];
  preselectedService?: string;
}

const TIME_SLOTS = [
  '10:30 AM – 11:00 AM IST',
  '12:00 PM – 12:30 PM IST',
  '03:00 PM – 03:30 PM IST',
  '05:00 PM – 05:30 PM IST',
  '07:30 PM – 08:00 PM IST (Global)',
];

export const BookingSection: React.FC<BookingSectionProps> = ({
  services,
  preselectedService,
}) => {
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [serviceFocus, setServiceFocus] = useState(
    preselectedService || services[0]?.title || 'Full-Funnel Growth Strategy',
  );
  const [preferredDate, setPreferredDate] = useState(tomorrow);
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookingDetails, setBookingDetails] = useState<{
    id: string;
    name: string;
    email: string;
    phone: string;
    company: string;
    serviceFocus: string;
    preferredDate: string;
    preferredSlot: string;
    notes: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const validation = validateBookingForm({
      name,
      email,
      phone,
      preferredDate,
      preferredSlot,
    });
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const id = await submitConsultationBooking({
        name,
        email,
        phone,
        company,
        serviceFocus,
        preferredDate,
        preferredSlot,
        notes,
      });
      setBookingDetails({
        id,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        company: company.trim(),
        serviceFocus,
        preferredDate,
        preferredSlot,
        notes: notes.trim(),
      });
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setNotes('');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not confirm booking right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (bookingDetails) {
    const bookingSummary = [
      `New LeadSparks Consultation Booking (ID: ${bookingDetails.id})`,
      `Name: ${bookingDetails.name}`,
      bookingDetails.company ? `Company: ${bookingDetails.company}` : '',
      `Email: ${bookingDetails.email}`,
      `Phone: ${bookingDetails.phone}`,
      `Focus: ${bookingDetails.serviceFocus}`,
      `Preferred Date: ${bookingDetails.preferredDate}`,
      `Slot: ${bookingDetails.preferredSlot}`,
      bookingDetails.notes ? `Notes: ${bookingDetails.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-5">
        <div className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-blue-50 text-blue-600">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <h3 className="font-display text-2xl font-bold text-[#0A1628]">
            Consultation Slot Reserved
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your 30-minute strategy session on{' '}
            <span className="font-semibold text-slate-900">{bookingDetails.preferredDate}</span> ({bookingDetails.preferredSlot}) for{' '}
            <span className="font-semibold text-slate-900">{bookingDetails.serviceFocus}</span> is confirmed in our queue.
          </p>
          <p className="font-mono text-xs text-slate-500">Booking ID: {bookingDetails.id}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={buildWhatsAppUrl(bookingSummary)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Confirm on WhatsApp</span>
          </a>
          <a
            href={buildMailtoUrl(
              `Consultation Request: ${bookingDetails.serviceFocus} (${bookingDetails.id})`,
              bookingSummary,
            )}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#0A1628] hover:bg-slate-800 rounded-lg transition-colors"
          >
            <Mail className="w-4 h-4" />
            <span>Send via Email</span>
          </a>
          <button
            type="button"
            onClick={() => setBookingDetails(null)}
            className="px-4 py-2.5 text-sm font-medium border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            Schedule Another Consultation
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-5"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="book-name" className="block text-sm font-medium text-slate-800 mb-1.5">
            Full Name
          </label>
          <input
            id="book-name"
            type="text"
            required
            maxLength={BLUEPRINT_LIMITS.CONSULTATION.NAME_MAX}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="David Lin"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="book-company" className="block text-sm font-medium text-slate-800 mb-1.5">
            Brand / Company (Optional)
          </label>
          <input
            id="book-company"
            type="text"
            maxLength={BLUEPRINT_LIMITS.CONSULTATION.COMPANY_MAX}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Verve Studio"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="book-email" className="block text-sm font-medium text-slate-800 mb-1.5">
            Email for Calendar Invite
          </label>
          <input
            id="book-email"
            type="email"
            required
            maxLength={BLUEPRINT_LIMITS.CONSULTATION.EMAIL_MAX}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="david@vervestudio.com"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
        </div>
        <div>
          <label htmlFor="book-phone" className="block text-sm font-medium text-slate-800 mb-1.5">
            Phone / WhatsApp
          </label>
          <input
            id="book-phone"
            type="tel"
            required
            maxLength={BLUEPRINT_LIMITS.CONSULTATION.PHONE_MAX}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={AGENCY_WHATSAPP_DISPLAY}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div>
          <label htmlFor="book-service" className="block text-sm font-medium text-slate-800 mb-1.5">
            Discussion Focus
          </label>
          <select
            id="book-service"
            value={serviceFocus}
            onChange={(e) => setServiceFocus(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="Full-Funnel Growth Strategy">Full-Funnel Growth Strategy</option>
            {services.map((s) => (
              <option key={s.id} value={s.title}>
                {s.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="book-date" className="block text-sm font-medium text-slate-800 mb-1.5">
            Preferred Date
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="book-date"
              type="date"
              min={tomorrow}
              required
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          {errors.preferredDate && (
            <p className="mt-1 text-xs text-red-600">{errors.preferredDate}</p>
          )}
        </div>

        <div>
          <label htmlFor="book-slot" className="block text-sm font-medium text-slate-800 mb-1.5">
            Preferred Time Slot
          </label>
          <div className="relative">
            <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="book-slot"
              value={preferredSlot}
              onChange={(e) => setPreferredSlot(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="book-notes" className="block text-sm font-medium text-slate-800 mb-1.5">
          Key Questions for the Call (Optional)
        </label>
        <textarea
          id="book-notes"
          rows={3}
          maxLength={BLUEPRINT_LIMITS.CONSULTATION.NOTES_MAX}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Current website URL, monthly marketing budget, or target launch date..."
          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
      </div>

      {submitError && (
        <p className="text-xs text-red-600" role="alert">
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-semibold rounded-lg transition-colors"
      >
        <Calendar className="w-4 h-4" />
        <span>{submitting ? 'Booking Consultation...' : 'Confirm 30-Min Strategy Call'}</span>
      </button>
    </form>
  );
};
