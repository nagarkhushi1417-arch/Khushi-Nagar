export const AGENCY_WHATSAPP_NUMBER = '919315992266';
export const AGENCY_WHATSAPP_DISPLAY = '+91 93159 92266';
export const AGENCY_EMAIL = 'nagarkhushi1417@gmail.com';

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${AGENCY_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoUrl(subject: string, body: string): string {
  return `mailto:${AGENCY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
