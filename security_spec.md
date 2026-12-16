# LeadSparks Security Specification (Payload-First TDD)

## 1. Data Invariants
1. **Enquiry PII Isolation**: Public visitors can create new enquiries (`status == 'New'`) with validated contact fields, but only verified admins can read, list, update status, or delete enquiries.
2. **Pre-Converted Enquiry Lock**: A newly submitted public enquiry cannot bypass the pipeline by creating itself with `status: 'Converted'` or `'Closed'`.
3. **Catalog Integrity**: Services, portfolio items, and approved testimonials are publicly readable via scoped queries, while writes are strictly gated to verified administrators (`isAdmin()`).
4. **Approved-Only Public Reviews**: Public `list` queries on `/testimonials` must explicitly filter `approved == true`; unapproved drafts are readable only by admins.
5. **Active-Only Public Services**: Public `list` queries on `/services` must explicitly filter `status == 'active'`; draft services are readable only by admins.
6. **Privilege Escalation Prevention**: Non-admin authenticated users cannot create or modify `/admins/{uid}` documents or inject shadow fields (`role`, `isAdmin`, `isVerified`).
7. **Temporal Integrity**: `createdAt` and `updatedAt` must match server `request.time`, and `createdAt` is immutable on update.
8. **Resource Poisoning Guard**: All document IDs must match `^[a-zA-Z0-9_-]+$` (`<= 128` chars), and all strings and arrays have bounded sizes.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Enquiry List**: Unauthenticated `list /enquiries` -> `PERMISSION_DENIED`.
2. **Non-Admin Enquiry Get**: Signed-in non-admin `get /enquiries/enq_1` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on Enquiry**: Public `create /enquiries/enq_2` with extra field `isAdminApproved: true` -> `PERMISSION_DENIED`.
4. **Status Shortcutting on Enquiry Create**: Public `create /enquiries/enq_3` with `status: "Converted"` -> `PERMISSION_DENIED`.
5. **Client Timestamp Spoofing**: Public `create /enquiries/enq_4` with backdated `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
6. **Resource Poisoning in Document ID**: Public `create /enquiries/../../../admin_bypass` or 200-char ID -> `PERMISSION_DENIED`.
7. **1MB String Exhaustion**: Public `create /enquiries/enq_5` with 10,000-char `message` (`> 2000`) -> `PERMISSION_DENIED`.
8. **Malformed Email Injection**: Public `create /enquiries/enq_6` with `email: "not-an-email"` -> `PERMISSION_DENIED`.
9. **Self-Assigned Admin Escalation**: Signed-in non-admin `create /admins/<uid>` with `role: "admin"` -> `PERMISSION_DENIED`.
10. **Email Spoofing Without Verification**: Auth token with admin email but `email_verified: false` updating `/services/seo` -> `PERMISSION_DENIED`.
11. **Unscoped Testimonial List Scraping**: Public `list /testimonials` without `where('approved', '==', true)` -> `PERMISSION_DENIED`.
12. **Immutable Field Mutation on Update**: Admin `update /enquiries/enq_1` attempting to overwrite `createdAt` or `email` -> `PERMISSION_DENIED`.
