# A Little Birthday

An interactive birthday launcher built with React, TypeScript, Vite, and Motion.

## Run locally

Use Node.js 22.12 or newer in the Node 22 release line.

```powershell
npm ci
npm run dev
```

## Prepare for hosting

```powershell
npm run lint
npm run build
npm run preview
```

The generated `dist/` directory is the complete static site. Upload its **contents** to the directory you want to serve over HTTPS. The build uses relative asset paths and works at the domain root or in a subdirectory. Preview is intended for local verification. Configure your web server to serve `index.html` for the directory URL and to serve the other files normally.

## Keeping the site private

The app is entirely client-side. Put authentication or access control on your web server or hosting provider before serving the site if only invited people should see it. The in-app passcode and easter eggs are part of the experience and can be inspected in the downloaded JavaScript. The search-engine directives request no indexing and do not restrict access.

Maps requests tiles from OpenStreetMap when opened. Review that service's usage policy and privacy implications before hosting. The site includes its images and music in the downloadable files. Confirm permission to publish them and review personal content first.

The supplied SF Pro font files in `public/fonts/` are included in the build. Confirm you have permission to distribute these web fonts before uploading. System fonts provide a fallback for other scripts.

## Personalize

All display text, the puzzle code, and the map locations live in a single YAML file: `src/config/settings.yaml`.

- `texts:` — every string the app shows (lock screen, app content, captions, aria labels).
- `metadata:` — the birthday date, the puzzle code (`birthdayCode`), and the clues. The clue count must equal the number of digits in `birthdayCode` (clue N reveals digit N).
- `places:` — the searchable map locations.

After editing, run `npm run generate` to regenerate the TypeScript files in `src/config/`. This also runs automatically before `npm run dev` and `npm run build`, so it is usually just a matter of editing the YAML and re-running dev/build. Do not hand-edit the generated `.ts` files.

- Replace images in `public/gallery/`, audio and cover art in `public/music/`, and launcher artwork in `public/app_icons/`.
- The wallpaper is in `public/img/`.

## Controls

Swipe up or press Enter to unlock. Select an app to open it. Use the home indicator to return home. Control Center opens from the top-right status area. Hold an installed app icon, right-click it, or press Shift+F10 to manage it.

## Automated checks

GitHub Actions runs lint and the production build on pushes and pull requests. It does not publish the site.
