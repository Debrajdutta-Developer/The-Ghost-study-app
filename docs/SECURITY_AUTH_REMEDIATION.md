# Authentication Security Remediation

## Status

A temporary fail-closed guard has been added for all legacy sign-in endpoints:

- `POST /api/godfather/login`
- `POST /api/student/login`
- `POST /api/auth/login`
- `POST /api/auth/student-id-login`
- `POST /api/faculty/login`

Each endpoint now returns HTTP 503 with `AUTH_MIGRATION_REQUIRED`. This is an intentional security maintenance state, not a completed authentication system.

## Why this is required

The previous implementation contained critical authentication weaknesses:

- Privileged login accepted credentials embedded in source code.
- Student login accepted predictable PIN values and, in some paths, no PIN.
- Login could be granted by matching names or fragments in identity-card input.
- Mock student/faculty records could authenticate.
- Faculty identifiers could be accepted through a fabricated fallback identity.
- Session tokens were predictable strings rather than signed, expiring, revocable sessions.

## Required replacement before re-enabling sign-in

1. Use a persistent identity store and a supported authentication provider (prefer the existing configured Supabase project only after verifying its project and schema).
2. Remove all hard-coded credentials and static/fabricated tokens from source and fixtures.
3. Require server-side verification of password/passkey or a properly issued, high-entropy one-time credential. An ID-card barcode is an identifier, not an authentication factor.
4. Enforce role and resource authorization on every protected API route; never trust role, clearance, or user IDs supplied by the browser.
5. Issue short-lived, signed sessions with rotation/revocation and secure cookie settings, or use the provider's verified session mechanism.
6. Add rate limiting, generic login errors, audit events, account recovery controls, and tests for privilege escalation.
7. Move demo identities into isolated development fixtures that cannot be loaded in production.
8. Rotate any credentials that were previously committed to source. Removing them in a new commit does not remove them from Git history.

## Verification checklist

- [ ] Build and type-check pass.
- [ ] Every legacy login route returns 503 until the replacement is implemented.
- [ ] No route can grant SUPER_ADMIN from a name, email fragment, admission ID, barcode, filename, or mock record.
- [ ] No predictable session tokens remain.
- [ ] Student/faculty/admin protected APIs reject missing, invalid, expired, and wrong-role sessions.
- [ ] Automated negative tests cover the previous bypass inputs.
- [ ] Production secrets and provider configuration are verified without printing their values.
