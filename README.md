# Sayan Banerjee · Interactive 3D portfolio

[Explore the portfolio](https://portfolio-beryl-ten-wuy8ijq7xy.vercel.app/) · [Open my résumé](https://portfolio-beryl-ten-wuy8ijq7xy.vercel.app/resume.pdf) · [LinkedIn](https://www.linkedin.com/in/sayan-banerjeeee/)

I’m Sayan, a computer science undergraduate at KIIT University. I build software for everyday problems, from finding a shared ride home to getting a small group together on a video call. This portfolio brings my projects, experience and technical skills into a single interactive 3D scene.

[![Sayan working on a laptop on a floating island beneath a green aurora](docs/night.webp)](https://portfolio-beryl-ten-wuy8ijq7xy.vercel.app/)

## Explore the site

- **Home** — A finger snap reveals my avatar on a floating island. The sky cycles through day, sunset and night every 20 seconds. Pick a sky manually or turn on Sound for a lo-fi soundtrack generated in the browser.
- **Experience** — Use the arrows to browse my work and contributions. Move the pointer around the workstation to change the camera angle. As you scroll, the avatar rolls the chair aside, jumps into the next section and stretches.
- **Selected Work** — Scroll to rotate five curved project previews around the avatar. Select a preview to open the project in a new tab.
- **Technical Skills** — Explore eight categories with an interactive mechanical keyboard. Select a category, scroll through the section or press the orange return key to advance.
- **Contact** — Open the contact dialog from the menu or footer to call or email me. The résumé is also available under Things I Build.

## Selected projects

| Project | What it does |
| --- | --- |
| [Huddle](https://huddle-gamma-mauve.vercel.app/) | Hosts small-group video meetings. |
| [KampusRath](https://frontend-delta-one-jz8r1mj9u8.vercel.app/) | Helps KIIT students find and share rides. |
| [Afterglow](https://afterglow-coral.vercel.app/) | Keeps a private journal and memory collection behind sign-in. |
| [AstroGuard AI](https://v0-astroguard.vercel.app/) | Presents astronaut health metrics in a monitoring dashboard. |
| [Sahaya](https://entrepreneur-scheme-advisor.vercel.app/) | Helps entrepreneurs discover government schemes. |

This repository contains the portfolio and its project previews. Each linked application runs separately.

## How the animation works

Next.js and React render the page, navigation and controls. Two Three.js canvases draw the sky and foreground. The sky shader blends photographic clouds with procedural stars and aurora curtains. The foreground contains a rigged GLB avatar, custom furniture, hardware and curved preview panels.

Lenis smooths scrolling. GSAP ScrollTrigger coordinates the page text with the 3D scene. A separate TypeScript timeline converts scroll position into character poses, camera angles and object positions. Its keyframes are anchored to page sections so the same sequence can play forward and backward.

The renderer adjusts resolution when frames take too long and skips the sky pass when an opaque section covers the viewport. Portrait layouts use separate camera framing. Reduced-motion preferences skip the opening snap and disable the workstation orbit.

## Run locally

Use Node.js 24 with npm and a WebGL-capable browser. The first build needs network access to fetch Space Grotesk and Space Mono through Next.js.

```sh
git clone https://github.com/sayanbanerjeeee/PORTFOLIO.git
cd PORTFOLIO
npm ci
npm run dev
```

Open [localhost on port 3000](http://localhost:3000/). The portfolio runs without a database or API keys.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run lint` | Check source files with ESLint. |
| `npm run build` | Compile and type-check the production site. |
| `npm start` | Serve the completed production build. |

## Source guide

| File | Responsibility |
| --- | --- |
| [content/site.ts](content/site.ts) | Biography, experience, project links and contact details |
| [content/skills.ts](content/skills.ts) | Skill groups, key labels and logo names |
| [components/Experience.tsx](components/Experience.tsx) | Page sections, navigation, sky controls and dialogs |
| [components/Stage.tsx](components/Stage.tsx) | Camera, lighting, rendering and project hit testing |
| [components/three/choreo.ts](components/three/choreo.ts) | Scroll keyframes and responsive scene positions |
| [lib/timeline.ts](lib/timeline.ts) | Interpolation between keyframes |
| [components/three/avatar.ts](components/three/avatar.ts) | Character poses and skeletal animation |
| [components/three/sky.ts](components/three/sky.ts) | Sky shader and atmosphere |
| [components/Skills.tsx](components/Skills.tsx) | Interactive skills keyboard |
| [lib/lofi.ts](lib/lofi.ts) | Web Audio soundtrack |

## Updating and publishing

To change a project, edit its entry in `content/site.ts` and place the matching WebP preview in `public/projects/` using the entry’s `art` value as its filename. To update the résumé, replace `public/resume.pdf` while keeping the filename unchanged.

Run lint and a production build before publishing. Check the intro, chair-to-landing transition, project links, skills keyboard and contact dialog at desktop and phone widths. The live site is hosted on Vercel using the Next.js preset and the repository root as the application directory.

## Credits

The visual concept draws inspiration from [CodeofSagar](https://codeofsagar.in/). Sky panoramas and material textures come from [Poly Haven](https://polyhaven.com/). Technology logos come from Devicon and SVG Logos via Iconify. See the [texture credits](public/textures/CREDITS.md) and [logo licenses](public/skills/CREDITS.txt) for details.
