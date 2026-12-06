# Janai Egeonu — Portfolio

A responsive, single-page developer portfolio built with **HTML, CSS, TypeScript, Vite and Three.js**. The visual direction combines a premium dark interface, restrained liquid-glass surfaces, a bento-inspired card system and subtle technical motion.

## 1. Update from the previous portfolio version

This revision adds Three.js as a runtime dependency. To update an existing local copy, keep a backup of any personal images already added to `public/images/`, replace the project files with this folder's contents, and then run:

```bash
rm -rf node_modules
npm install
```

The `npm install` step installs the new Three.js package and its TypeScript definitions. Your personal portrait and MoviPilot screenshots are not included in this source archive; copy them back into `public/images/` after replacing the project files.

## 2. Run locally

Use Node.js 20.19+ or 22.12+ (Node.js 24 LTS is recommended for the current Vite 8 release line).

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## 3. Production build

```bash
npm run build
npm run preview
```

The build runs TypeScript's strict type-check first, then creates the static production site in `dist/`.

## 4. Add your own images

Put your images in `public/images/` using these filenames, or update the corresponding `src` values in `index.html`:

| File | Used for | Suggested image |
| --- | --- | --- |
| `janai-profile.jpg` | Hero portrait | Portrait with a simple/clean background; vertical crop, ideally 4:5 |
| `movipilot-cover.webp` | Main MoviPilot project preview | Dashboard / explore page screenshot |
| `movipilot-chatroom.webp` | MoviPilot chat preview | Community chatroom screenshot |

The portrait and project screenshot areas already have designed fallbacks. If an image file is missing, the page shows the fallback instead of a broken-image icon.

For the best portrait crop, use a sharp, well-lit photograph with your face in the upper-middle area. Avoid a very wide image; the hero frame is tall.

## 5. Personal details to review before publishing

Open `index.html` and search for:

- `Janai Egeonu` — name and metadata.
- `egeonujanai@gmail.com` — email address (already supplied).
- `https://www.linkedin.com/in/janai-egeonu-53632836b` — LinkedIn (tracking query parameters removed).
- `https://github.com/janaiegeonu` — GitHub profile.
- `https://movipilot.site` — live product URL.

**Important:** The ASCII-Art Web Pro button currently points to your GitHub profile because the exact repository URL was not supplied. Replace that `href` with the repository URL before publishing. The page does not invent a repository name.

Review the MoviPilot feature descriptions to ensure every item is currently available in the public version. Product features can change as the project evolves.

## 6. Deploy to Vercel

1. Create a GitHub repository and push this project to its `main` branch.
2. In Vercel, choose **Add New → Project**, import the repository and keep the detected Vite settings.
3. Use these build settings if Vercel asks:
   - Framework preset: `Vite`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm install`
4. Deploy. No server-side environment variables are needed for this static portfolio.

Vercel's Vite integration detects the framework and uses the production build output. Subsequent pushes to the production branch trigger new deployments.

## 7. Main project structure

```text
janai-portfolio/
├── index.html              # Content, page sections, metadata and image slots
├── public/
│   ├── favicon.svg
│   └── images/              # Add your portrait and project screenshots here
├── src/
│   ├── main.ts              # Navigation, motion, observers and page ambience
│   ├── robot.ts             # Three.js Janai AI Bot model and animation states
│   └── style.css            # Responsive design system and liquid-glass styling
├── package.json
├── tsconfig.json
└── README.md
```

## 8. Motion and accessibility notes

- Navigation uses a custom expanding glass-lens transition, smooth section movement and a small Web Animations API heading-arrival effect rather than an abrupt default jump.
- The View Transition API enhances the active navigation-state change in browsers that support it; ordinary navigation remains available as a fallback.
- Reveal effects use `IntersectionObserver` and do not require a framework.
- The ambient canvas is intentionally subtle, uses fewer particles and is capped at 30fps. A single Three.js robot scene is re-parented between selected stages; the renderer pauses when its stage is off-screen, uses a capped pixel ratio, and renders a static pose for reduced-motion visitors.
- Mobile navigation includes keyboard Escape handling and ARIA state.
- Keyboard users can navigate the page and see a custom focus outline on interactive controls.

## 9. Janai AI Bot

The bot is created procedurally with Three.js, so no external 3D model download is required. Its hero head keeps the eye whites still while the pupils follow the cursor across the entire hero area on mouse/trackpad devices. The four intentional appearances are: the floating head in the hero, a slow run-in along About, a coding-at-a-desk scene in Skills, and a high-contrast thank-you sign at the end. The bot is hidden through Work and Journey so those sections remain uncluttered. Its first WebGL frame is rendered immediately while the HTML fallback stays visible until that first frame is ready. Desktop rendering is capped at 45fps and mobile at 30fps; the loop pauses when its stage is off-screen. WebGL failure has a CSS fallback. Visitors who prefer reduced motion get a static 3D pose.

## 10. Content boundaries

This portfolio is a static presentation of your work. It does not claim to provide a downloadable CV, formal job history, client testimonials, certifications or public GitHub statistics, because those details were not provided. Add those only when you have accurate information to publish.
