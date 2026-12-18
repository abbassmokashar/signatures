# AUS email signature

Open `index.html` in a browser. Enter only the team member's full name and job title, compare the eight versions, then copy the selected version into the mail account's signature settings. All AUS contact information and brand elements are locked for consistency.

For HubSpot, open `hubspot.html`. It includes the same editor, media library, and eight signatures, with an additional **Copy HTML** button for every design. The exported fragment uses inline email styles, table layouts, and absolute hosted image URLs so it can be pasted into HubSpot's signature HTML editor.

Open `email-templates.html` to build four HubSpot-ready admissions templates: the annual intake follow-up and Bachelor, Master, or Doctorate pathway welcomes. The builder supports HubSpot personalization tokens, editable program and adviser details, the January/April/July/October intake cycle, April as the default open intake, copyable subjects, formatted email copying, and raw HTML export. The three pathway templates recreate their supplied ticket designs with email-safe HTML tables and fixed pathway details instead of flattened ticket screenshots.

Open `recruitment-email-library.html` for the separate password-protected, policy-reviewed recruitment library generated from the first worksheet of the supplied policy workbook. It contains 125 searchable and editable drafts, supports formatted copying for HubSpot Sales templates, provides a raw HTML fragment option, and embeds a hidden template code plus content fingerprint in every copied email. The browser downloads only AES-256-GCM ciphertext and decrypts it locally after the team password is entered. The trace marker identifies the source template and content version but is not a cryptographic sender signature.

- **Version 1 — Compact:** the recommended mobile-first option.
- **Version 2 — Executive banner:** a wider AUS alternative inspired by the supplied institutional example.
- **Version 3 — Portrait:** a people-focused option with an optional employee headshot.
- **Version 4 — Executive portrait:** a balanced institutional layout with a compact, professionally framed portrait and a navy logo header.
- **Version 5 — Ranking footer:** a fluid full-width design without an employee portrait, featuring both 2026 QS Business Masters ranking badges.
- **Version 6 — Ranking portrait:** a fluid full-width design combining the selected employee portrait with both 2026 QS ranking badges.
- **Version 7 — Rayan portrait:** a dedicated adaptation of Version 3 using Rayan Abdallah's portrait and two direct telephone numbers.
- **Version 8 — Rayan executive portrait:** a dedicated adaptation of Version 4 using Rayan Abdallah's portrait and two direct telephone numbers.

Versions 3, 4, and 6 share an optimized media library of 11 transparent-background AUS team portraits. Abbass Mokashar is selected in the example. Users can choose another team member, remove the portrait, or upload their own image. Uploaded JPG, PNG, and WebP files are processed locally in the browser: the background is removed, the portrait is trimmed, and separate transparent WebP files are created for the preview and for Gmail-safe copying.

The folder also includes `abbass-mokashar-signature.html`, a finished standalone example based on the details in the previous signature.

## Compatibility choices

- Email-safe table structure with inline styles
- Web-safe Arial fallback, with no external font dependency
- Official AUS logo supplied by the team, with a matching public website asset used in outgoing email
- Direct official AUS Webflow logo URL with no third-party conversion proxy; `aus-logo.png` remains included as a local fallback asset
- Neutral charcoal, white, and crimson palette with no large blue panel
- Email-safe contact and social icon markers
- Fixed-size PNG icons in zero-line-height table cells to reduce Gmail/Outlook spacing differences
- No JavaScript, SVG, CSS grid/flex, background images, or icon fonts inside the copied signature
- Hosted team-library photos remain preferred for consistent delivery; custom uploads are automatically compressed and checked against Gmail's 10,000-character signature limit before copying
- Automatic upload processing uses `@imgly/background-removal` 1.7.0 in the browser; its small processing model now preloads in the background as soon as the page becomes idle and is cached for later visits
- Versions 5 and 6 use a 100% fluid table width so the footer fills the available desktop or mobile email pane
- Both supplied 2026 QS Business Masters ranking badges are included in Versions 5 and 6; copied signatures use the official AUS Webflow CDN image URLs, with local PNG copies retained for offline preview
- Versions 7 and 8 are fixed Rayan Abdallah templates and are not changed by the team-member editor or media-library selection
- Clickable email, phone, website, LinkedIn, and Instagram links

## Gmail

Settings → See all settings → General → Signature. Create a signature, paste, and save changes. Make sure plain text mode is off when composing.

## Outlook / Hotmail

Settings → Accounts → Signatures. Create or edit a signature, paste, then save.

## HubSpot

Settings → General → Email → Manage email signatures. Create or edit a signature, click **HTML**, paste the code copied from `hubspot.html`, then save. Use a hosted media-library portrait for reliable delivery; a browser-only custom upload is not publicly hosted.

Always send a test message to both a desktop and a mobile inbox before rolling the signature out to the team.
