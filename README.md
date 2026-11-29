# Digital Photobooth

A browser photobooth built with **Next.js (App Router) + TypeScript**, ready for **Vercel**.

## Features
- **9 themes** – 5 girly (Bubblegum, Lavender Dream, Cherry Coquette, Peach Fizz, Y2K Holo) and 4 classic (Cobalt, Sunshine, Midnight, Matcha)
- **4 layouts** – classic strip, 2×2 grid, triple, polaroid
- **7 filters** – Natural, Bubblegum, Lavender, Soft glow, Blue halftone, Warm gold, Noir (live camera preview, and changeable after shooting)
- Countdown timer (3/5/8s), front/back camera switch, photo upload fallback, retake a single shot
- Editor: draggable stickers (girly SVG pack, cute & fun emoji, paper cut-outs) with size/rotate, 10+ border colours + custom, patterns, caption + date
- Export PNG / PDF, save to a private in-browser gallery (IndexedDB), native share sheet on mobile
- Optional **share link** via `/api/share` + Vercel Blob (enabled when `BLOB_READ_WRITE_TOKEN` is set)
- Responsive: mobile, tablet and desktop. Respects `prefers-reduced-motion`.

## Develop
```bash
npm install
npm run dev      # http://localhost:3000
```
The camera needs HTTPS or `localhost`.

## Deploy to Vercel
1. Import the repo at <https://vercel.com/new> (framework: Next.js, no settings needed).
2. *(Optional)* In the project → **Storage**, create a **Blob** store to enable share links.
