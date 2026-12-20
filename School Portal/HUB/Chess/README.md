# Checkmate — School Chess Platform

A mobile-first, multi-screen front-end project for the school chess platform. The entry point is `index.html`; the page content is rendered by `js/app.js`, styled by `css/styles.css`, and the fully playable chessboard lives in `chess-board.html`.

> **Important:** `index.html` is intentionally the application shell, not the whole application in one large HTML file. Its navigation, dashboard and feature pages are rendered by the JavaScript module. Open it through a local web server so the module and the JSON files can load.

## Start it in VS Code

1. Extract the ZIP and open the `school-chess-platform` folder in VS Code.
2. Install the **Live Server** extension if you do not already have it.
3. Right-click `index.html` and select **Open with Live Server**.
4. Keep `chess-board.html`, `js/`, `css/` and `data/` in the same project folder. Do not move the board file away from the app; the Play screen embeds it using a same-origin iframe.

Alternative, from a terminal in the project root:

```bash
python -m http.server 5500
```

Then open `http://localhost:5500`.

Do not open the app directly using `file://`. JavaScript modules and `fetch()` for the JSON files require a local HTTP server.

## App navigation and screens

The app uses a mobile-first app bar, bottom tabs (Home, Play, Learn, Compete, Me), and a drawer for the full navigation. Focused screens such as a game, lesson, puzzle, coach session and article hide the bottom tabs and provide a back control.

The page content is contextual rather than a list of links. It includes:

- **Home:** player/school context, progress, quick actions, next learning and competition information.
- **Player onboarding and profile:** display name, school code, year group, house, playing experience, avatar, games, stats and awards.
- **Play:** choose pass-and-play or coach practice, choose a coach, time control, colour and game purpose, then enter the playable board.
- **Coaches:** searchable coach roster, filters and individual coach profiles showing playstyle, teaching focus, opening repertoire and policy/settings details supplied by JSON.
- **Learn:** learning hub, module/lesson path, lesson detail, block content, quizzes, prerequisite locks, puzzle links and glossary definitions.
- **Training:** puzzle bank, puzzle detail, openings and opening detail, endgame positions and custom drill surfaces.
- **Compete:** competition hub, school/house/inter-school leaderboard views, clubs/houses, tournaments and over-the-board result drafts.
- **School:** classroom student/teacher preview, member directory, Chess Today, articles, school admin and data status.

Preview names, ratings, fixtures and sample content are marked as examples. They are not school records or official results.

## Playing a game

`index.html` and `chess-board.html` are connected. The Play screen creates a game configuration and passes it into the board, including the player/opponent names, selected mode, time control, player colour, coach ID and available coach settings. The board is embedded in the app's focused game view; the **Open board separately** option is also available.

The board supports:

- Legal move generation and move highlighting.
- Check, checkmate and stalemate.
- Castling (including checking the rook and transit squares), en passant and promotion choice.
- Timed games with increment, plus untimed practice.
- Move list, captured pieces, clocks and last-move highlights.
- Undo/takeback controls, pause/resume clock, flip board, claimable draws, agreed draw offers in local two-player games, resignation and new game.
- Coach-only hint and threat-scan controls; the coach `hintPolicy` and `takebackPolicy` are passed from the selected coach profile into the board.
- PGN export.
- A lightweight local coach opponent for coach practice. Its rating, randomness and blunder settings influence the starter bot's move selection; this is **not** Stockfish or a full-strength chess engine.

Moves are sent from the board back to the app. The app saves the move list, UCI sequence, final FEN, result and game details in browser storage. An unfinished game can be restored after leaving the game page or refreshing. Completed local games appear in the player's Games tab and Game Review page. The board also archives a finished game when opened in its own tab; the app picks this up through browser storage.

These are local practice games. They do not create verified friend challenges, house fixtures, inter-school pairings or official ratings. The player can fully play a game locally, but online play and official competition require the backend described below.

## JSON files expected in `data/`

```text
data/
  chess-coaches.json
  chess-lessons.json
  chess-puzzles.json
  chess-openings.json
  chess-endgames.json
  chess-drills.json
  chess-glossary.json
  chess-achievements.json
  chess-articles.json
  chess-chess_today.json
  chess-avatars.json
```

The loader reads the files from `data/` when the app starts. It supports root arrays or the documented wrapper structures (for example `coaches`, `curriculum`, `puzzles`, `openings`, `endgames`, `drills`, `achievements`, `articles`, `avatars`, `glossary` / `terms`). The lesson renderer expects modules with a `lessons` array and lesson blocks of type `text`, `board` or `quiz`.

If a file is absent, clearly labelled preview content appears where available. The app never writes student progress into your JSON content files. Preserve all IDs once progress is stored, because lessons refer to puzzle IDs and achievements, profiles and history may refer to coach and lesson IDs.

## Validate the JSON files

With Node.js installed, run from the project root:

```bash
node scripts/validate-data.mjs
```

The validator checks JSON parsing, expected record counts where configured, duplicate IDs, lesson prerequisites, lesson-to-puzzle references, drill puzzle references, endgame lesson references, coach opening-repertoire names and Kudi's required profile details. Missing JSON files are reported so you can add the datasets incrementally.

## What is still prototype-only

This folder is a **front-end prototype**, not a deployed school service. Browser storage is local to one browser/device and is not a shared database. The lightweight coach bot is not a full chess engine. Leaderboard rows, house fixtures and some rosters are illustrative samples until connected to real school data.

Before students use the service for official activity, implement:

- Secure authentication and school-code enrolment, with server-enforced student/teacher/admin permissions and school data separation.
- A backend and database for players, schools, houses, friendships, lessons, progress, games, fixtures, tournaments and assignments.
- A production chess engine adapter for coach play, analysis, hint generation and game review.
- Real-time multiplayer transport for approved friendlies, inter-house and inter-school games.
- Verified result submission, pairing services, tie-breaks, audit history and Glicko-2 rating calculations.
- Fair-play review, teacher moderation, safeguarding, privacy, data-retention, backup and deployment controls.

Do not treat fictional rosters, sample ratings, preview fixtures or local form drafts as real school information or official competition results.

## Why `index.html` is relatively small

That is intentional: `index.html` is the entry shell and persistent navigation, not a single-file website. The contextual page templates and routing are in `js/app.js` (about 146 KB in this build), and the presentation rules are in `css/styles.css` (about 33 KB). The playable game itself is in `chess-board.html` (about 68 KB). Keeping these parts separate makes the project easier to maintain in VS Code; it does not mean the rest of the screens are missing.

The shell contains 40 tested route targets in this build, including the dashboard, player onboarding/profile, play and game flow, individual coach/lesson/puzzle/opening/endgame screens, stats/review, house detail, tournament detail, classroom and school pages. Tournament and house cards link into their contextual detail views.

## Checks run on this project build

- JavaScript syntax checks passed for `js/app.js` and the inline game-board script.
- A route-rendering smoke harness rendered 40 app views without a renderer exception, and verified that the game route embeds `chess-board.html` with a game ID.
- Board simulation checked the 64-square starting board, e2-e4, move history/turn consistency, undo, save-and-restore after reload, castling, en passant and Fool's Mate checkmate recognition.
- Static HTML parsing found no duplicate element IDs in `index.html` or `chess-board.html`.
- A local HTTP server returned 200 for the entry page, app module, stylesheet and game-board file.

A full interactive browser visual pass was not available in the build environment, so run the project using Live Server and check the layout on your own desktop and mobile browser before a school pilot. The 11 actual JSON datasets have not been supplied in this project yet; current data-backed screens use labelled preview content until those files are added.
