# Abarata — Website

A cinematic, scroll-driven website for **Abarata Agro Ventures** (Ngora, Teso — Uganda):
healthy, vaccinated, one-month-old birds for the farmer families of Teso.

The hero is a scroll-told story: **an egg grows → cracks → a chick hatches → it grows strong, disease-free** — then the page continues through the promise, the hard first month, the birds, ordering and the founder.

## Tech
- **React 19** + **GSAP / ScrollTrigger** (scene choreography) + **Lenis** (smooth scroll) + **Framer Motion** (reveals).
- Bundled and served with **esbuild** (this machine's Application Control policy blocks the native Rollup/Vite addons, so esbuild — a standalone binary — is used instead).

## Run it
```bash
npm install
npm run dev     # dev server at http://localhost:5190
npm run build   # production build into ./www  (open www/index.html)
```

## Structure
```
src/
  main.jsx      entry
  App.jsx       all sections + GSAP/Lenis choreography
  ui.jsx        shared bits (Reveal, SplitHead, icons)
  index.css     the design system
public/img/     photos (hero farmer, founder)
build.mjs       esbuild dev-server / build script
```

## Contact
WhatsApp / Call 0761 328957 · jessica.aanyu97@gmail.com · Tilling Gawa, Kobwin, Ngora District, Teso, Uganda.
