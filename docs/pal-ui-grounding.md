# PAL / MindPal UI Grounding

Research date: 2026-08-11.

## Access Result

`https://app.mindpal.space/` redirected to an account/security verification flow and did not expose an authenticated product session in the available browser context. No credentials were requested, stored, printed, or added to the repository.

Because authenticated product UI was unavailable, this visual pass uses official accessible evidence only and labels it accordingly.

## Evidence Used

### VERIFIED_OFFICIAL_PRODUCT_REFERENCE

Source: `https://app.mindpal.co/auth/login`

Observed:

- Login surface uses a centered form with `max-w-xl`-scale width and generous padding.
- Form controls use rounded-lg corners, transparent borders that become primary-colored on focus, and pale primary-tinted input backgrounds.
- Primary button color is dark purple `#380F89`, with hover `#4a15b5`.
- Font Awesome icons are present in the login shell.
- The login page includes MindPal logo artwork and compact top/right actions.

### VERIFIED_BRAND_REFERENCE

Sources:

- `https://mindpal.space/`
- `https://mindpal.space/tool/ai-agent-builder`

Observed:

- Official public product pages use a light application-like background around `#FAFAFA`.
- Primary text appears near `#18181B`; secondary text appears near `#3F3F46` / neutral gray.
- Product pages use Sora and Lora webfont variables in the body class. This is official public product evidence, not authenticated-app proof.
- Primary public CTA color is indigo/purple, commonly `#4F46E5`, while login uses the darker purple `#380F89`.
- Header pattern: sticky top navigation, translucent white background, subtle bottom border, 64px height, logo left, compact links and rounded-lg CTA.
- Controls use rounded-lg corners, compact text sizing, and light borders.
- Public tool surfaces use uppercase compact status labels, pale indigo badges, and restrained neutral section backgrounds.

## Not Verified

- Authenticated application sidebar width, grouping, selected item treatment, collapse behavior, tables, dialogs, tooltips, and settings pages were not verified.
- No official PAL design-token names were verified.
- Exact authenticated app font family was not verified. The portal uses Sora where available, then system fallbacks, without claiming this is an authenticated-app token.

## Design Decisions For This Portal

- Use a light `#FAFAFA` workspace background and white/translucent chrome based on official public product references.
- Use dark purple / indigo accents from official login and public product references.
- Use rounded-lg controls, pale primary-tinted inputs/panels, compact status labels, and subtle borders.
- Add a sticky top product bar and keep a left section rail for reviewer navigation. The left rail is an inferred application-console adaptation, not a verified authenticated PAL sidebar.
- Preserve all implemented SDK behavior and reviewer content; this pass changes visual language and shell presentation only.

