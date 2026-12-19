# Release review: Current Lab v0.1.0
Date: 2026-12-19

## Scope and resolution
Current Lab is a separate new implementation of the general aquatic-motion concept. The earlier private Melli study and original export are unchanged.
- Replaced the earlier layout, imagery, model implementation, branding and source with independently implemented code and mathematical geometry. No files or image assets from the private export are shipped.
- Removed the misleading waitlist, email persistence, marketing claims, and placeholder social links. No personal data is requested or stored.
- Removed all Studio-specific dependencies and services. The only dependency, Three.js 0.187.0, is exact-pinned with lockfile integrity and its own MIT notice is included in dist/.
- The project has an MIT LICENSE and a truthful AI-assisted development disclosure.

## Verification
- Six tests cover motion bounds, periodicity, path differences, speed limits, time clamping and labelled controls/no remote HTML scripts.
- Node syntax and deterministic static build pass. npm audit returned 0 known vulnerabilities for the locked dependency tree.
- Browser QA on headless Chromium with software WebGL: 1440px desktop, 390px mobile/reduced motion; initial rendering, pattern/environment/palette/view controls, keyboard speed slider, play/pause, reset, no horizontal overflow, and absence of external requests or page errors passed. Simulated WebGL-unavailable fallback passed.
- The local preview uses a loopback-only static server, allowlisted file routes, and restricted content security policy.
- No paid API, cloud deployment or GitHub Actions usage is required.
- Original private source and all unrelated projects are unchanged.

## Limitations
This is a distinct, simplified motion playground rather than a pixel-identical recreation. Testing does not establish performance on every physical device, exhaustive accessibility conformance, or freedom from unknown vulnerabilities. The server is for local preview only; a future production hosting environment needs its own configuration review.
