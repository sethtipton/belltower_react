# Bell Tower Brewing · Image Upload Guide

- Upload **master** images via Decap CMS (`/admin`) — the media folder is `public/uploads/`.
- Recommended max master size: **4–8 MB** and roughly **3000px** on the longest edge.
- Keep filenames descriptive (no spaces / special characters) and avoid renaming files after publishing.
- Always provide meaningful **alt text** in the CMS fields for accessibility.
- When naming files, think about the slug you want to reference in code (e.g., `home-hero.jpg` → `<LqipImage slug="home-hero" />`). Stick to lowercase, numbers, and dashes.
- During deploy, CI runs `npm run generate:images` which creates multiple responsive AVIF/WebP/JPEG sizes and a `manifest.json` in `public/images/derivatives/`; you do not need to crop or optimize manually.
- Masters stay in `public/uploads/`; derivatives are generated automatically and should not be edited by hand. The manifest is rebuilt every deploy to reflect the latest masters.
