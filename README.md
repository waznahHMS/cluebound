# Cluebound

![Cluebound logo](assets/logo.png)

**Don't memorize. Investigate.**

Built by [@waznahHMS](https://github.com/waznahHMS) and [@hashir2022](https://github.com/hashir2022) as Team Case Closed for Aenox Sprint #02 — Boring Is Dead.

## About

Cluebound transforms academic revision into interactive, evidence-led investigations. Players solve academic challenges, uncover clues, connect the evidence and deliver a reasoned verdict.

## Problem and solution

Repetitive revision can feel passive and disengaging. Cluebound makes retrieval and reasoning the core gameplay loop rather than adding points to a conventional quiz.

## Play the MVP

1. Open the case library and select **The Road to War** or **The Vanishing Energy**.
2. Read the assignment and learning objectives.
3. Answer the three challenges. Incorrect attempts and hints do not block progress.
4. Review unlocked evidence on the evidence board.
5. Optionally open the Evidence Lab: reconstruct the sequence, match clues to their interpretations and record field notes. Solve both activities to earn a mastery badge.
6. Select a conclusion, attach supporting evidence and write a short explanation.
7. Submit your verdict, review the debrief and replay or resume a saved case.

![Screen map of proposed UI](docs/screen-map.png)

## Implemented features

- Two complete curated investigations (History and Physics), with three academic challenges each
- Hint, retry, clue reveal, locked evidence and final verdict states
- Evidence board and model-answer debrief
- Local saved progress and resume
- Unique clue XP that does not duplicate when replayed
- Responsive desktop/mobile interface, accessible native form controls and reduced-motion support
- Searchable case library with subject filters and modular case data
- Persistent light/dark mode and illustrated case covers
- Visual stage tracker and responsive interaction polish
- Interactive Evidence Lab with case-specific sequencing and evidence-matching puzzles
- One unique mastery badge per case, saved alongside existing XP
- Auto-saving field notebook with private device-local notes
- Document Detective: generate three source-recall questions and a case from a public HTTPS PDF, local PDF upload or pasted text; preserve source page references

The verdict checks the selected conclusion and supporting evidence. Written reasoning is saved for review; it is not AI-graded.

## Import a document
In the case library, select **Import a document**. Paste a direct public HTTPS PDF link, upload a PDF, or paste English study text. The site must permit cross-origin requests for URL imports; otherwise download and upload the file. The local importer reads text-based PDFs up to 12 MB and the first 20 pages. Image-only/scanned PDFs require OCR first. Preview three cloze questions before saving. Imported examples are snapshots, not live synchronization. Up to ten imported cases are stored locally. No AI service, API keys or dependency installation needed. Curated cases retain the Evidence Lab; imported cases use source-reconstruction challenges. Try the included `docs/sample-study-notes.pdf`.

Bundled PDF.js 5.6.205 (Apache-2.0), including its worker and license, is in `vendor/pdfjs/`. No PDF content is sent to an AI service.

## Run locally

No third-party package installation or API keys are required. Use Node.js 22+:

```bash
npm start
```

Open http://127.0.0.1:8080.

Alternatively, serve the directory with any static HTTP server. Do not double-click index.html from Finder or Explorer because ES modules need HTTP.

## Testing

```bash
npm test
```

## Deploy

Push these files to a GitHub repository. In Settings → Pages, select Deploy from a branch, main, and / (root). Use the published Pages URL to play. No backend required. The empty `.nojekyll` file bypasses GitHub Pages’ default Jekyll processing. Do not commit private notes, API keys or secrets.

## Technical structure

```
index.html          Semantic app shell
src/styles.css      Brand tokens and responsive layouts
src/polish.css      Visual refinements and dark mode
src/app.js          Screens, navigation and UI events
src/cases.js        Case definitions and reading links
src/case-energy.js  Second investigation
src/theme.js        Light/dark mode preference
src/lab.js          Case-specific evidence puzzles and mastery logic
src/document-case.js Source-based case generation and local persistence
src/pdf-import.js   Public PDF retrieval and local text extraction
vendor/pdfjs/       Bundled PDF.js and worker (Apache-2.0)
src/interactive.css Interactive lab layout and feedback
src/engine.js       Game transitions, answer/verdict evaluation and XP
src/storage.js      Versioned browser-local persistence
tests/              Engine regression tests
assets/             Original Cluebound logo and licensed font files
docs/               Branded wireframe screen map
server.js           Local development server
```

This sprint starter uses dependency-free JavaScript ES modules, HTML and CSS. The earlier React/TypeScript plan remains an option for a later refactor. Data is stored on the current browser; it is not a multiuser backend.

## Brand identity

Modern Academic Noir: contemporary academic archives, warm coffee tones and editorial structure.

| Color | Hex |
| --- | --- |
| Espresso | #38251F |
| Midnight Roast | #211612 |
| Parchment | #F6F0E6 |
| Oat Latte | #D9C5AA |
| Burnished Copper | #A85E37 |
| Antique Gold | #C18A60 |

Headings: Fraunces. UI: DM Sans, bundled as a fallback for the preferred Plus Jakarta Sans.

## Roadmap

- Additional subject cases and educator-authored case libraries
- AI-assisted case drafting with source checks and human review
- Authenticated cross-device progress and personalized pathways
- Multiplayer investigations

These are future features, not part of the current prototype. No AI generation or account system is implemented.

## Team — Case Closed

| Member | GitHub |
| --- | --- |
| Waznah — Team Leader | [@waznahHMS](https://github.com/waznahHMS) |
| Hashir — Team Member | [@hashir2022](https://github.com/hashir2022) |

Hackathon prototype • Aenox Sprint #02 • 51-hour sprint.

**Every lesson holds a clue.**

## Verification

Engine tests and screen-render smoke tests are included. Full browser interaction and visual checks should be performed on the deployed build before submission.
