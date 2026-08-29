# Security Policy

## Reporting a vulnerability

If you discover a security vulnerability, please **do not open a public issue**.
Instead, report it privately to the maintainers (e.g. via GitHub's private
security advisory feature for this repository). Include:

- a description of the issue and its impact,
- steps to reproduce,
- affected versions/commit if known.

You can expect an initial response within a reasonable timeframe, and we will
keep you informed as the issue is addressed.

## Scope & design notes

SkillScope is a **static-first analytics app** with a small attack surface:

- **No authentication or database.** The app ships a committed, read-only demo
  dataset bundled at build time.
- **One API route** (`/api/match`) accepts a JSON body and validates every
  field (known role, string-array skills with a length cap, known location)
  before computing a result. It performs no I/O and returns only computed data.
- **No secrets in the client.** No environment variables are required for the
  demo; any future secrets must be server-only and never exposed to the browser.
- Security headers (`X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`) are set in `next.config.mjs`.

## Supported versions

The latest `main` branch is supported. Dependency advisories are addressed by
upgrading to patched releases.
