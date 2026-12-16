// Payload-First Security Test Specification for LeadSparks Firestore Rules
// Verifies that all Dirty Dozen adversarial payloads are rejected with PERMISSION_DENIED.

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Enquiry List',
    operation: 'list',
    path: 'enquiries',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Non-Admin Enquiry Get',
    operation: 'get',
    path: 'enquiries/enq_1',
    auth: { uid: 'visitor_123', email: 'visitor@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow Field Injection on Enquiry Create',
    operation: 'create',
    path: 'enquiries/enq_shadow',
    auth: null,
    payload: {
      name: 'Alice',
      email: 'alice@example.com',
      phone: '+1 555 234 5678',
      service: 'SEO',
      message: 'Looking for organic growth strategy.',
      status: 'New',
      isAdminApproved: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Status Shortcutting on Enquiry Create',
    operation: 'create',
    path: 'enquiries/enq_shortcut',
    auth: null,
    payload: {
      name: 'Bob',
      email: 'bob@example.com',
      phone: '+1 555 234 5678',
      service: 'Paid Ads',
      message: 'Want paid campaign support.',
      status: 'Converted',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Client Timestamp Spoofing on Enquiry Create',
    operation: 'create',
    path: 'enquiries/enq_time',
    auth: null,
    payload: {
      name: 'Charlie',
      email: 'charlie@example.com',
      phone: '+1 555 234 5678',
      service: 'SEO',
      message: 'Need technical SEO audit.',
      status: 'New',
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Resource Poisoning in Document ID',
    operation: 'create',
    path: `enquiries/${'a'.repeat(160)}`,
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Oversized Message String Exhaustion',
    operation: 'create',
    path: 'enquiries/enq_huge',
    auth: null,
    payload: {
      name: 'Dana',
      email: 'dana@example.com',
      phone: '+1 555 234 5678',
      service: 'Content Creation',
      message: 'x'.repeat(2500),
      status: 'New',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Malformed Email Injection',
    operation: 'create',
    path: 'enquiries/enq_bad_email',
    auth: null,
    payload: {
      name: 'Eve',
      email: 'invalid-email-format',
      phone: '+1 555 234 5678',
      service: 'SEO',
      message: 'Need search optimization help.',
      status: 'New',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Self-Assigned Admin Privilege Escalation',
    operation: 'create',
    path: 'admins/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: {
      email: 'attacker@example.com',
      name: 'Attacker',
      role: 'admin',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Unverified Email Admin Spoof Attempt',
    operation: 'delete',
    path: 'services/seo',
    auth: { uid: 'spoof_uid', email: 'nagarkhushi1417@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Unscoped Public List on Testimonials',
    operation: 'list',
    path: 'testimonials',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Immutable Customer Email Mutation by Update',
    operation: 'update',
    path: 'enquiries/enq_1',
    auth: { uid: 'admin_uid', email: 'nagarkhushi1417@gmail.com', email_verified: true },
    payload: {
      email: 'hijacked@example.com',
    },
    expected: 'PERMISSION_DENIED',
  },
];
