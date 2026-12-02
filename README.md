# A Little Gallery of Aisyah

A small, local photo gallery made with HTML, CSS, and JavaScript. No database or photo hosting is used.

## Run it

Open this folder in VS Code and launch `index.html` with the Live Server extension. The page uses relative paths, so it also works from another local static server.

## Publish with GitHub Pages

This repository includes an automatic publishing workflow in `.github/workflows/deploy.yml`. To use it, put the project in a GitHub repository, set the repository visibility to **Public**, and under **Settings → Pages → Build and deployment → Source**, select **GitHub Actions**. Push the `main` branch; the Actions tab will show the deployment and public URL. Each later push to `main` updates the site.

GitHub Pages on the free plan requires a public repository. That makes the project source and the photos in `assets/aisyah/` publicly accessible as well. The workflow creates a sitemap and `robots.txt` for the published URL. To ask Google to discover the site, add it in Google Search Console and submit `/sitemap.xml`; Google controls crawling and indexing timing, so appearing in search results is not immediate or guaranteed.

## Add photos

1. Copy a `.jpg`, `.jpeg`, `.png`, or `.webp` photo, or an `.mp4` video, into `assets/aisyah/`.
2. Open `photos.js` and add an entry to `window.AISYAH_PHOTOS`, matching the example at the top of that file:

   ```js
   { src: "assets/aisyah/beach.webp", alt: "Aisyah by the sea", date: "12 Aug 2026", caption: "A slow afternoon by the water" }
   ```

   For video, mark the entry with `type: "video"`:

   ```js
   { src: "assets/aisyah/memory.mp4", type: "video", alt: "A short moment with Aisyah", date: "12 Aug 2026", caption: "A day to remember" }
   ```

3. Save the file and refresh the page. Put entries in the order you want them to appear.

The gallery uses the browser's `localStorage` to remember favorites on this device. Favorites are keyed by photo path, so they stay associated with the same photo when you add more entries.

## Files

- `index.html` — page structure and the photo viewer.
- `styles.css` — layout, colors, typography, and responsive styles.
- `app.js` — gallery rendering, navigation, fullscreen viewer, and favorites.
- `photos.js` — editable photo list and captions.
- `assets/aisyah/` — local photos shown in the gallery.
