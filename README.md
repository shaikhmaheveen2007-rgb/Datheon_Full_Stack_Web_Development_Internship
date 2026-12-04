# MAHEVEEN SHAIKH — Developer Portfolio

A cinematic black-and-crimson editorial developer portfolio for **Maheveen Shaikh (Shaikh Maheveen Jahan)** — Third-Year B.E. Computer Engineering Student at Vasantdada Patil College of Engineering and Aspiring Full Stack Developer.

---

## Quick Customization (Editable Contact & Assets)

All contact details, social links, portrait path, resume PDF path, and contact form settings live in **one centralized file**:

- [`src/config/contactConfig.js`](src/config/contactConfig.js)

### What you can update in `src/config/contactConfig.js`:
- `email`: Your primary email address (automatically updates the Contact card, Copy Email button, Footer, and `mailto:` fallback).
- `phone`: Optional phone number (leave `""` to keep hidden).
- `linkedin`: Your LinkedIn profile URL.
- `github`: Your GitHub profile URL (leave `""` to keep hidden until ready).
- `instagram`: Optional Instagram profile URL (leave `""` to keep hidden).
- `location`: Optional city/location (leave `""` to keep hidden).
- `otherLinks`: Optional array of extra links `[{ label: 'Behance', url: 'https://...' }]`.
- `portrait.path`: Path to your portrait inside `public/` (currently `images/maheveen-portrait.png`).
- `resume.path`: Path to your resume PDF inside `public/` (currently `resume/Maheveen_Shaikh_Resume.pdf`).
- `contactForm.endpoint`: Optional Formspree / Web3Forms endpoint URL for direct in-page form submission. While empty, submitting the form opens a pre-filled email draft using `mailto:`.

### Updating Project Links
Project entries are stored in [`src/data/portfolioData.js`](src/data/portfolioData.js). Add a `githubUrl` or `liveUrl` to any project object to automatically display its corresponding button.

---

## Connecting the Contact Form (Optional Backend Service)

By default, the contact form safely hands off to the visitor's email app (`mailto:`) so zero messages are lost. To send messages directly in the background without opening an email client:

1. Create a free form on [Formspree](https://formspree.io) or [Web3Forms](https://web3forms.com).
2. Copy the form endpoint URL (e.g. `https://formspree.io/f/yourFormId`).
3. Paste it into `contactConfig.contactForm.endpoint` inside `src/config/contactConfig.js`.

---

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## Deployment Instructions

### 1. Vercel (Recommended)
1. Push this repository to GitHub.
2. Import the project in [Vercel](https://vercel.com).
3. Framework Preset: **Vite** (`npm run build`, output directory: `dist`).
4. Click **Deploy** (`vercel.json` is already included).

### 2. Netlify
1. Push this repository to GitHub (or drag-and-drop the `dist/` folder after running `npm run build`).
2. Build command: `npm run build` | Publish directory: `dist` (`netlify.toml` is already included).

### 3. GitHub Pages
Because `vite.config.js` uses `base: './'`, all assets (`images/`, `resume/`, `favicon.svg`) resolve cleanly even under a subpath like `https://username.github.io/repo-name/`:
1. Run `npm run build`.
2. Deploy the generated `dist/` folder to your `gh-pages` branch (or use GitHub Actions `actions/deploy-pages`).
