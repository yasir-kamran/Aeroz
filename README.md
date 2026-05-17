# AEROZ — HVAC Growth Systems

Marketing, CRM integration, and AI automation systems for HVAC contractors.

## Run the project

### Option 1 — npm (recommended)

Requires [Node.js](https://nodejs.org/) (v14 or higher).

```bash
npm install
npm start
```

The site will open automatically at `http://localhost:8000`.

### Option 2 — PowerShell (no dependencies)

If Node isn't installed, use the included PowerShell server:

```powershell
.\serve.ps1
```

Then open `http://localhost:8000` in your browser.

## Stop the server

- **npm**: press `Ctrl + C` in the terminal
- **PowerShell**: close the terminal window or `Ctrl + C`

## Project structure

```
.
├── index.html              # Homepage (hero, FAQ, customer outcomes)
├── reviews.html            # 100 reviews + service carousel
├── about.html              # Team and principles
├── contact.html            # Diagnostic booking form
├── process.html            # 6-step buildout process
├── services/               # Marketing, CRM, Automation
├── blog/                   # 10 SEO articles
├── styles.css              # All styling
├── script.js               # Carousel, theme toggle, mobile menu, footer
├── sitemap.xml
├── robots.txt
└── assets/
```

## Features

- Auto-rotating service-reviews carousel with AI portraits, swipe gestures, and keyboard navigation
- 100 Trustpilot-style customer reviews
- Mobile hamburger menu with slide-down panel
- Light / dark theme toggle (persists in localStorage)
- Premium footer with newsletter, social, partners, and trust pills
- Sticky conversion CTA bar with dismiss
- Back-to-top button
- FAQ accordion with FAQPage JSON-LD schema
- Full SEO meta + structured data on every page
