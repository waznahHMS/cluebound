# Cluebound V2 — update guide

This is a local source update, not a live GitHub commit.

## Upgrade the existing repository
Back up or commit current team work first. Apply the changed files from the patch, preserving folder paths. If Hashir has edited any of the same files, compare/merge the changes before replacing them.

- New: `.nojekyll`, `src/theme.js`, `src/polish.css`, `src/case-energy.js`, `assets/logo-light.png`, `assets/cases/*.svg`.
- Updated: `index.html`, `src/app.js`, `src/cases.js`, `README.md`, `server.js` and two test files.
- Keep all other existing files.

Commit after reviewing the diff. Ensure Settings > Pages publishes from main / (root), then wait for the deployment. Open https://waznahhms.github.io/closebound/index.html if a cached root page is still visible.

## Check
1. Open both subjects in the library.
2. Test light/dark switching, search and subject filters.
3. Play each case and verify that XP totals 240 across both without replay duplication.
4. Reload after the first clue and resume.
5. Test on a narrow screen and verify navigation and text fit.

No backend, AI service, API keys or npm installation needed. Old game progress remains in the same browser storage key.
