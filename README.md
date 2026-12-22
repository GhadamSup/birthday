# A Little Birthday

An interactive birthday website styled as an iOS-inspired launcher. Built with React, TypeScript, Vite, and Motion.

## Run locally

Use Node.js 22.12 or newer in the Node 22 release line.

```powershell
npm ci
npm run dev
```

Open the address printed by Vite. The site uses the `/birthday/` base path.

## Check the production build

```powershell
npm run lint
npm run build
npm run preview
```

The production files are generated in `dist/`.

## Personalize the experience

- Edit messages, captions, the letter, and the signature in `src/config/texts.ts`.
- Replace gallery images in `public/gallery/`. The filenames are listed in `src/apps/GalleryApp.tsx`.
- Replace the audio and cover in `public/music/`.
- Update launcher images in `public/app_icons/` and the mapping in `src/components/AppIcon.tsx`.
- The wallpaper lives in `public/launcher-wallpaper.svg`. Launcher and app styling lives in the CSS files under `src/`.

## Using the launcher

Swipe up on the lock screen or activate the unlock control with Enter. Select an app to open it. All apps are on one home screen. Hold an icon, right-click it, or press Shift+F10 to open its menu. Use the home indicator to return home. Control Center opens from the top-right status area.

## GitHub Pages

The workflow in `.github/workflows/deploy.yml` runs on pushes to `main`. It checks linting, builds the site, and publishes `dist/` to GitHub Pages. In the repository settings, set the Pages source to GitHub Actions.

The default base path in `vite.config.ts` is `/birthday/`. Change it if the hosting path differs. The separate `npm run deploy` script publishes through the `gh-pages` package and requires a compatible Pages configuration. The Actions workflow is the recommended path for this repository.

Before publishing, review the letter, images, and audio for privacy and usage rights. Files in `public/` are included in the published site.
