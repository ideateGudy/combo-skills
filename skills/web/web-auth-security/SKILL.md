---
name: web-auth-security
description: Implement secure web authentication and session handling (HttpOnly cookies, CSRF, XSS/CSP, OAuth PKCE). Use when building login, signup, or session flows on web. Not for backend-only microservices.
platform: web
sections: [auth, security, session]
tags: [auth, cookies, csrf, xss, csp, pkce]
requires: [shared-security-review]
---

# Web Auth & Session Security

Ported from `affaan-m/ECC` (`security-review` web auth patterns). Protect browser sessions, tokens, and client boundaries.

## When to use
- Implementing login, signup, password reset, OAuth/OIDC, or session refresh in web apps
- Configuring cookies, CORS, or Content-Security-Policy headers

## When NOT to use
- Internal backend-to-backend service auth with no browser client

## Steps
1. **Store sessions in HttpOnly cookies**: Never store long-lived session tokens or refresh tokens in `localStorage` or `sessionStorage` (vulnerable to XSS). Set `HttpOnly`, `Secure`, `SameSite=Lax` (or `Strict`).
2. **Defend against CSRF**: Use `SameSite=Lax`/`Strict` plus anti-CSRF tokens (or origin/Referer checks) on state-changing cookie-authenticated endpoints.
3. **Prevent XSS & lock down CSP**: Escape all rendered user content, avoid `dangerouslySetInnerHTML` (sanitize with DOMPurify if unavoidable), and set a strict `Content-Security-Policy` header.
4. **Use OAuth 2.0 + PKCE for SPAs**: Never embed client secrets in frontend bundles; use Authorization Code flow with PKCE and validate `state` against CSRF.
5. **Enforce server-side session checks**: Protect routes on the server/middleware (not just client-side redirects) and rotate session IDs on login/privilege change.

## Code / commands
```typescript
// Secure cookie attributes (Next.js / Express)
res.cookie('session', token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 60 * 60 * 24 * 7 * 1000,
});
```

## Pitfalls
- Relying on client-only route guards (`useEffect` redirect) while leaving API/RSC endpoints unauthenticated.
- Setting `Access-Control-Allow-Origin: *` alongside `Access-Control-Allow-Credentials: true`.
- Leaking account existence in login/reset error messages ("Email not found" vs. generic "Invalid credentials").

## Checklist
- [ ] Session/refresh tokens stored in `HttpOnly`, `Secure`, `SameSite` cookies (not `localStorage`)
- [ ] CSRF protection active on state-changing cookie routes
- [ ] Every protected page/API route enforces auth on the server
- [ ] CSP and security headers configured; no unsanitized HTML injection
