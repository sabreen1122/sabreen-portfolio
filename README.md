# Sabreen Banu — Portfolio

A single-page portfolio for a UI/UX designer, with a small Node API for projects, the case-study decks and the contact form. In production, one Node server runs the whole site.

- **client/**: React 19, TypeScript (strict), Vite, Tailwind CSS v4, Framer Motion and lucide-react. Fonts are self-hosted (Bricolage Grotesque for headings, Onest for body text).
- **server/**: Node and Express 5 in TypeScript, with Zod validation, a rate limit, Helmet, CORS, dotenv and Nodemailer.
- **Projects/**: your original case-study folders (Hando, Medely, Noctra, OwlBee, Brand collateral / Finvora, and Package design ft McDonald's / Grab & Go Holder). Nothing in them was changed. The server hosts each deck live at `/case-studies/<id>/`, and the website opens it inside its project viewer. The cards and summaries use compressed WebP copies of the screenshots in `client/public/images/`.

## Page order

Intro → Hero → About → Skills → Process (8 steps, now starting Research → Storytelling → Journey mapping) → Work → Certifications → Play (the Design IQ quiz) → Contact. The nav follows the same order.

**Certifications** (`client/src/sections/Certifications.tsx`): your three certificates — Ovi Design Academy UX UI Master Course, IBM's Designing User Interfaces and Experiences (Coursera), and CodeChef's UX for Web Developers — from the `images` folder, saved as web-ready copies in `client/public/certificates/`. The Ovi Design Academy photo was straightened, its background removed, upscaled 3× with an AI super-resolution model and its lighting evened out; nothing printed on it was changed. Details live in the `certifications` list (add a `url` to show a "Verify credential" link) in `client/src/data/site.ts`. Images open full-size in a lightbox; PDFs open in a new tab.

**Intro** (`client/src/sections/Intro.tsx`): the first screen is a dark room with a softly swaying pendant lamp and a glowing pull-cord ("It's a little dark in here…"). Pull the cord (drag it down, or click/tap it, or press Enter): the bulb flickers on, warm light and drifting dust fill the room, doodles pop out and "Hi, I'm Sabreen 👋" appears, then the page glides down to the hero. "Come on in" and the scroll arrow go straight there, and normal scrolling works too. The navbar stays hidden until you leave the intro, and the hero's headline animates in as you arrive. Links straight to a section (like `/#work`) skip the intro.

**Highlight stages**: Work sits on a soft pastel spotlight stage (lavender, peach and mint, with gentle light beams, a lilac grid floor, twinkling coloured sparkles, floating orbs and doodles; a lifted lavender panel in dark mode) and Play sits in a bright candy-gradient arcade (confetti, white doodles, a "Let's play!" sticker), so both stand out from the rest of the page in light and dark mode. The styles are `.work-stage` and `.play-stage` in `client/src/index.css`.

**Skills doodles** (`client/src/components/SkillScenes.tsx`): under the Design and Tools cards, a joyful doodle band: a hand-drawn line winds across with bouncing doodles and handwritten notes (big ideas → empathy first → sketch it → click, test, repeat → iterate → happy users!) and confetti. Doodles wiggle when you hover them.

**Doodles**: light hand-drawn doodles (`client/src/components/Doodles.tsx`) are sprinkled through every section and draw themselves in as you scroll; a few heading words get a scribbled underline.

**Design IQ quiz** (`client/src/sections/Quiz.tsx`): hosted by Pixel, a doodled mascot who reacts to each answer, with emoji bursts, topic emojis and an emoji shower at the end. 8 timed questions (20 s each) on UX laws, contrast, colour, layout, touch targets, type and accessibility, several of them visual. Points + speed bonus + streak bonus, an explanation after every answer, a rank at the end, confetti for 6+, and the best score saved in the visitor's browser. Keys 1–4 answer, Enter continues. Edit or add questions in the `QUESTIONS` list at the top of that file.

## Viewing a project

The Work section has filter tabs (All, UI/UX, Branding, Packaging) built from each project's `category`. Each project card has two actions:

- **View project** opens the full, interactive case study (your original HTML deck) in a full-screen viewer inside the site. Visitors can click through the slides, scroll, use the deck's own controls, and:
  - preview it at **desktop, tablet or mobile** size (the choice is remembered),
  - jump to the previous or next project (buttons, the tab bar at the bottom, or Alt + ← / →),
  - open the deck in a new tab, reload it, or pop up the short **Summary**.
- **Quick look** opens the short summary (screens, problem, process, solution, outcome), with a **View full case study** button.

The open project is kept in the URL, for example `/#project/medely`, so you can send someone a link straight to one project. The browser's Back button and Esc both close the viewer.

## Run it

You need **Node.js 20 or newer**.

```bash
# 1. Install everything (root, server and client)
npm run install:all

# 2. Create your environment file
copy server\.env.example server\.env      # Windows
# cp server/.env.example server/.env      # macOS/Linux

# 3. Start the API (port 5000) and the site (port 5173) together
npm run dev
```

Open http://localhost:5173. In development, Vite forwards `/api/*` to the Express server.

| Command | What it does |
| --- | --- |
| `npm run dev` | API and site with hot reload |
| `npm run build` | Type-checks and builds both into `server/dist` and `client/dist` |
| `npm start` | Runs the production build: one server on port 5000 serving the site, the API and the decks |
| `npm run typecheck` | Strict TypeScript check of both apps |
| `npm run lint` | oxlint for the client |

## API

| Method | Route | Notes |
| --- | --- | --- |
| GET | `/api/health` | `{ status: "ok", uptime, timestamp }` |
| GET | `/api/projects` | All projects from `server/data/projects.json`, validated with Zod |
| GET | `/api/projects/:id` | One project (`hando`, `medely`, `noctra`, `owlbee`, `finvora`, `grab-and-go`) |
| GET | `/case-studies/:id/` | The original HTML deck for a project, with the folders it loads from (`assets/`, `img/`, `fonts/`). Nothing else in the project folders is served |
| POST | `/api/contact` | `{ name, email, message }`. Validated, with a hidden honeypot field for bots and a limit of 5 messages per 15 minutes per IP |

**Contact delivery.** Locally, `CONTACT_MODE=file` saves messages to `server/data/messages.json`. On the live site, `CONTACT_MODE=resend` emails each message to `CONTACT_TO` through Resend (set `RESEND_API_KEY`). `CONTACT_MODE=email` sends over SMTP with the `SMTP_*` values instead, for hosts that allow it (Render's free plan doesn't). If the key is missing, messages are saved to the file rather than lost.

## Things to replace

Content you should check or replace before publishing:

1. **Your name spelling.** The site uses **Sabreen Banu**, as in your case-study decks. Your brief said "Sabree". To change it, edit `profile` in `client/src/data/site.ts` and the `<title>` and meta tags in `client/index.html`.
2. **About visual.** The About image card (`client/src/components/StickerBoard.tsx`) shows your photo (`client/public/images/about/sabreen.webp`, a web-ready crop of `images/Sabreen.jpg`) with a handwritten "that's me!" and playful stickers on top: a name tag, a sticky note, palette, type card and emoji stickers that visitors can drag around, with a Tidy up button. To change the photo, replace that file (portrait, about 4:5). The notes use the Caveat handwriting font, bundled in `client/src/assets/fonts/`. Your phone number (`+91 86106 96720`) is in `profile.phone` / `profile.phoneHref` and the `socials` list in `client/src/data/site.ts`; it appears in Contact (with a copy button) and the footer.
3. **GitHub and Behance links.** Add them in `socials` in `client/src/data/site.ts`. Links with an empty `href` stay hidden. Email and LinkedIn are already filled in from your decks.
4. **Project links.** Each project in `server/data/projects.json` has `links.live`, `links.github` and `links.caseStudy`. `caseStudy` now points at the hosted deck (`/case-studies/hando/` and so on), which powers **View project**. `live` (for example a Figma prototype link) and `github` are still empty. Each button appears as soon as you add its URL.
5. **Hero status badge.** It says "Open to internships and junior roles", and so does the Contact section. Edit this in `Hero.tsx` and `Contact.tsx`.
6. **Skills and tools.** The Skills section shows **Design** (including Storytelling) and **Tools** (Figma, FigJam, Canva, Miro, Maze, and Claude, ChatGPT and Gemini AI for AI research). Edit `skillGroups` in `client/src/data/site.ts`.
7. **Medely metrics.** I used the before→after numbers in your Medely deck (task completion 58→75%, satisfaction 32→80%). Check they match your testing. The deck also had "+42%", "3.2x" and "-68%" figures that didn't line up, so I left those out.
8. **Domain.** Replace `https://your-domain.com/` in `client/index.html` (canonical, og:url, og:image) once you deploy. The share image (`client/public/og-image.jpg`, 1200×630) is a capture of the current hero.
9. **More screenshots (optional).** Each project's gallery uses the screens listed in `images` in `projects.json`. To add one, compress it to WebP, put it in `client/public/images/<project>/`, and add an entry. Phone screens show in the scrolling rail. Entries with `"wide": true` show under "Research and structure".
10. **Medely deck gaps.** The Medely deck asks for `assets/screens/profile.webp`, which doesn't exist, so the server shows `assets/Setting.png` in its place. The deck also writes `low.png` and `story.png` in lowercase while the files are `Low.png` and `Story.png`. The server matches names case-insensitively, so this works everywhere, but renaming the references in the deck would tidy it up. 
11. **Adding another project.** (a) Add the deck's folder and the sub-folders it loads from to `DECKS` in `server/src/routes/caseStudies.ts`. (b) Add an entry to `server/data/projects.json` with `"caseStudy": "/case-studies/<id>/"` and a `category` (it becomes a filter tab in Work). (c) Put a cover and a few compressed images in `client/public/images/<id>/`; set `"wide": true` on the cover and images when they are landscape rather than phone screens.

## Project structure

```
client/
  index.html                 SEO, Open Graph, theme set before first paint
  public/images/<project id>/   compressed covers and screenshots, one folder per project
  src/
    data/site.ts             all personal copy: bio, skills, process, socials
    types/                   shared TypeScript types
    lib/api.ts               typed fetch client with ApiError
    hooks/                   useTheme, useActiveSection, useProjects, useProjectRoute, useScrolled, useHashScroll
    components/              HeroCanvas (animated hero), ProcessVisual (step illustrations), Ambient (scroll bar, cursor glow),
                             StickerBoard (About), SkillScenes, Doodles, Marquee, Reveal, ProjectViewer + ProjectModal (both lazy-loaded), Toast, CountUp…
    sections/                Intro, Navbar, Hero, About, Skills, Process, Projects, Certifications, Quiz, Contact, Footer
server/
  data/projects.json         the 6 case studies
  src/index.ts               Express app
  src/routes/                projects, contact, caseStudies (serves the decks in Projects/)
  src/lib/                   env (Zod-validated), schemas, mailer, paths, site (serves client/dist with a strict CSP)
```

## Quality notes

Final check (production build, December 2026):

- **Code.** Strict TypeScript and oxlint pass for both apps, and both build cleanly. The JavaScript is about 180 KB gzipped, with the project viewer and modal loaded only when opened.
- **Responsive.** Checked at desktop (1440), tablet (820) and phone (390) widths, in light and dark mode. Nothing scrolls sideways, no images are broken, every nav link lands on its section, and there is one `h1`.
- **Accessibility.** axe-core reports no violations on desktop or phone in either theme. The site has semantic landmarks, a skip link and visible focus rings. The viewer, quick look and certificate lightbox close with Esc and return focus. Form errors are linked to their fields. Colour contrast meets WCAG AA in both themes.
- **Interactions.** An automated run covers 45 checks: the lamp intro, every nav link, the theme toggle (remembered after reload), the Work filters, all six case-study decks loading in the viewer (device sizes, next/previous, close), quick look, the certificate lightbox, a full 8/8 quiz run with sharing, the copy buttons, form validation and sending, the sticker board, back-to-top, and no page errors. All pass.
- **Motion.** All animation respects `prefers-reduced-motion` (Framer Motion's `MotionConfig` plus CSS), and decorative layers are hidden from screen readers.
- **Security.** Helmet headers on everything, with a strict Content Security Policy for the site (no inline scripts except the hashed theme script), a separate one for the decks, and `frame-ancestors` so only your own site can embed them. The contact API validates input, has a honeypot field and a rate limit, and caps request size.

## Deploying

### Option A: Vercel (recommended, free, never sleeps)

On Vercel the site is served as fast static files, and the contact form runs as one small function (`api/contact.ts`). `vercel.json` sets everything up: the build, the security headers and the `/api/*` routes. During the build, `scripts/build-vercel.mjs` copies each case-study deck into the site with only the files that deck uses (about 71 MB in total, inside the free plan's 100 MB). It leaves the `Projects` folders unchanged.

1. **Get an email key.** Sign up at [resend.com](https://resend.com) with `sabreenasraf060@gmail.com`, open **API Keys → Create API key**, and copy the key.
2. **Put the folder on GitHub** with [GitHub Desktop](https://desktop.github.com): **File → Add local repository** → pick `Sabreen website` → **create a repository** → **Publish repository**. It can stay private.
3. **Import it on Vercel.** Sign up at [vercel.com](https://vercel.com) with GitHub → **Add New… → Project** → **Import** your repository. Leave the build settings as they are (they come from `vercel.json`). Open **Environment Variables** and add:
   - `RESEND_API_KEY` = your Resend key
   - `CONTACT_TO` = `sabreenasraf060@gmail.com`

   Then click **Deploy**.
4. **Check it.** Open the `…vercel.app` link, open a project, and send yourself a message.

To update the site later, **Commit** and **Push** in GitHub Desktop, and Vercel redeploys automatically. To use your own domain, go to **Project → Settings → Domains**. After that, replace `https://your-domain.com/` in `client/index.html`.

### Option B: Render (one Node server)

`render.yaml` sets up a free Render web service that runs the Express server (site, API, decks and contact form together). Sign up at [render.com](https://render.com) with GitHub → **New → Blueprint** → pick the repository → paste the Resend key for `RESEND_API_KEY` → **Apply**. Free Render services sleep after 15 minutes without visitors, and the next visit waits about a minute while the service wakes up. You can avoid this with the paid Starter plan, or with an [UptimeRobot](https://uptimerobot.com) monitor on `/api/health` every 5 minutes.

### Other hosts

Any Node host works. Build with `npm run install:all && npm run build`, start with `npm start`, and set `CONTACT_MODE`, `CONTACT_TO`, and either `RESEND_API_KEY` or the `SMTP_*` values. `CLIENT_ORIGIN` only matters if the website and the server live on different addresses.
