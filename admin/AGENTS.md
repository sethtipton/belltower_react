# Editors & Content Team Notes

1. **Upload Location**: Use Decap CMS media library (`public/uploads/`). Do not add files directly to git.
2. **Alt Text**: Fill the provided Hero/Image alt fields for every upload.
3. **Master Quality**: Prefer lightly compressed JPG/PNG masters (4–8 MB max, 3000px max edge). The build will compress further.
4. **Auto Derivatives**: Each deployment runs `npm run generate:images` to produce WebP/AVIF derivatives in `public/images/derivatives/` with cache-busting filenames. These files are ignored by git.
5. **Social Cards**: Populate the OG Image + Social Description fields so marketing cards render correctly.
6. **Contact Dev**: If a derivative looks wrong, keep the master untouched and open an issue; never edit `public/images/derivatives/` manually.
