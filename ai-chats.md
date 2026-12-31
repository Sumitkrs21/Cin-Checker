

CIN Checker and Decoder
https://gemini.google.com/app/f6fb72c2a8b3372d
Response: The folder structure and filenames match the ES module setup cleanly—every file is lowercase and in the right spot (index.html,
styles.css, and all five modules inside js/: constants.js, csv-parser.js, exporters.js, main.js, and validator.js).
One small catch before you push: README.md shows ↓M, which typically indicates it is both modified locally and behind an incoming change on
GitHub (for example, an edit made directly in the browser). Running git push right away is likely to be rejected until you pull and sync that file.
Safe Commands to Sync and Push
- Preview what changed on GitHub for README.md (replace main if your default branch has a different name):
git fetch
git diff HEAD..origin/main -- README.md
- Stage and commit your local changes (do a quick check with npx serve . or python -m http.server 8000 first if you haven't tested
the split files over HTTP yet):
git add index.html styles.css js/ README.md
git commit -m "Split single-file decoder into modular ES components"
- Pull with rebase, then push:
git pull --rebase origin main
git push origin main
If Git pauses on a README.md conflict, resolve it in VS Code (choose Current, Incoming, or Both), then run:
git add README.md
git rebase --continue
git push origin main
After pushing, wait about 15–30 seconds for Vercel to redeploy, hard-refresh [https://cin-checker-six-mauve.vercel.app]
(https://cin-checker-six-mauve.vercel.app) (Ctrl+Shift+R), and check the DevTools Network tab to confirm styles.css and all five
files under js/ return 200.
Want the updated README.md snippet reflecting the new styles.css + js/ layout and your live Vercel link so you can drop it in cleanly?
User prompt: not working on local server
Response: The address bar shows File | D:/filesure-cin-checker/index.html, which means the page is opened directly from disk
(file://) rather than through a local server. After splitting the code into ES modules (<script type="module" src="./js/main.js">),
browsers typically block module imports over file:// due to CORS rules—so styles.css loads, but js/main.js never executes, leaving
buttons unresponsive and preventing theme detection from running.
Option 1: Open with VS Code Live Server (Fastest)
Since filesure-cin-checker is already open in VS Code, this avoids typing commands each time:
- Press Ctrl+Shift+X to open Extensions, search for Live Server (by Ritwick Dey), and click Install. Verification: A Go Live button
appears in the bottom-right status bar of VS Code.
- In the Explorer sidebar, right-click index.html inside filesure-cin-checker and select Open with Live Server. Verification: Your
browser opens automatically to a URL starting with [http://127.0.0.1:5500/index.html](http://127.0.0.1:5500/index.html)
(with no File indicator in the address bar).
- Click Load Sample. Verification: The KPI strip appears with Total 14, Valid 6, Warnings 5, and Invalid 3.
Option 2: Run a Terminal Server (Python or Node.js)
- Open the integrated terminal in VS Code (Ctrl+ `) and make sure the path is D:\filesure-cin-checker. Verification: Running dir
shows index.html, styles.css, and the js folder.
- Start a static server using whichever runtime you have installed:
# Python (try "py" instead of "python" if Windows says python is not found)
python -m http.server 8000
## # Or Node.js
npx serve .
Verification: The terminal stays open and prints a local URL (such as http://localhost:8000 or usually http://localhost:3000 for
serve).
- Copy that http://localhost:... address into your browser instead of double-clicking index.html. Verification: The address bar shows
localhost, the dark/light theme syncs automatically with your system setting, and Load Sample populates all 14 sample rows.
(Keep the terminal running while testing; press Ctrl+C in the terminal when you're done.)

If anything still fails after loading over http://localhost or [http://127.0.0.1](http://127.0.0.1), open DevTools (F12) and check the
Console and Network tabs for a 404 or syntax error on any file inside js/.
User prompt: ok working now
Response: Everything looks cleanly deployed and running across Vercel, GitHub, and the live site:
Vercel deployment (8424PhJdX): All 7 static assets are live and properly pathed—/index.html (12.2 kB), /styles.css (19.7 kB), and
all five modules under /js/ (constants.js, csv-parser.js, exporters.js, main.js, and validator.js).
GitHub repo (Sumitkrs21/Cin-Checker): main is up to date at commit 35ec5a9 (4 commits total) with the refactored index.html,
styles.css, and js/ folder committed and cin-checker-six-mauve.vercel.app linked in the sidebar.
Live app ([https://cin-checker-six-mauve.vercel.app](https://cin-checker-six-mauve.vercel.app)): Loaded all 14 sample
lines with the expected KPI breakdown—Total 14, Valid 6, Warnings 5, Invalid 3, Companies 11, LLPs 2, Unknown 1—plus Copy
Unique Valid (5) and Copy Errors (3) matching the reconciliation text below.
Minor Cleanup Spotted in the Screenshots
GitHub About description: Still opens with "Single-file HTML/CSS/JS CIN & LLPIN batch decoder..."—changing "Single-
file" to "Zero-dependency modular" via the gear icon matches the current layout.
README.md: Still shows the earlier commit ("Remove Vercel deployment options from README") and describes a single-file utility;
updating the intro and Project Structure section keeps it in sync with js/ and styles.css while leaving deployment options out.
Toolbar button wrap (optional): On the live desktop view, Copy Unique Valid (5) shares a row with the search box while Copy
Errors (3), Export CSV, and Print wrap onto the next line; putting all four action buttons on one row will make the header strip look
slightly more balanced.
User prompt: Tweak styles.css so the search box and action buttons align cleanly on desktop.
Response: The wrap happens because .search-export currently has flex: 1 1 380px, so Flexbox tries to place it beside .filter-pills
on the same row and squeezes the search box plus all four buttons into roughly half the toolbar width. Moving .results-toolbar to a column
stack gives the filter pills, the search + action row, and the hint text their own full-width rows without touching index.html or any JS files.
Replace in styles.css
Swap the existing .results-toolbar, .search-export, #searchInput, and .copy-hint blocks with this:
## .results-toolbar {
padding: 14px 18px;
border-bottom: 1px solid var(--border);
display: flex;
flex-direction: column;
align-items: stretch;
gap: 10px;
background: var(--surface-alt);
## }
## .search-export {
display: flex;
flex-wrap: wrap;
align-items: center;
gap: 8px;
width: 100%;
## }
## .search-export .btn-sm {
min-height: 34px;
## }
#searchInput {
min-width: 200px;
flex: 1 1 240px;
max-width: 420px;
margin-right: auto;
min-height: 34px;
padding: 6px 11px;
border: 1px solid var(--border-strong);
border-radius: 8px;
background: var(--surface);
color: var(--text);
font-size: 0.85rem;
font-family: inherit;
outline: none;
## }

#searchInput:focus {
border-color: var(--brand);
box-shadow: 0 0 0 3px var(--brand-soft);
## }
## .copy-hint {
font-size: 0.78rem;
color: var(--muted);
line-height: 1.4;
text-align: left;
## }
And update the #searchInput line inside @media (max-width: 768px) so mobile stays full-width above the buttons just like your earlier
phone check:
#searchInput { flex: 1 1 100%; max-width: none; margin-right: 0; }
What changes
Two clean desktop rows: .filter-pills sits across the top, while #searchInput (capped at 420px) anchors left and margin-right:
auto keeps Copy Unique Valid, Copy Errors, Export CSV, and Print together flush right on one line.
Aligned heights: Adding min-height: 34px to both #searchInput and .search-export .btn-sm keeps the search input and buttons
lined up top-to-bottom across browsers.
No vertical bloat on .copy-hint: Removing flex: 1 0 100% is important here—under flex-direction: column, a 100% flex-basis
would apply vertically instead of horizontally. Leaving it left-aligned lets the reconciliation text fit cleanly on one desktop line.
Verify and push
Save styles.css, check the toolbar over Live Server / localhost at desktop width and 375px width (hard-refresh with Ctrl+Shift+R), then
push:
git add styles.css
git commit -m "Align search input and action buttons on desktop toolbar"
git push origin main
Vercel will usually redeploy within ~15–30 seconds; hard-refresh [https://cin-checker-six-mauve.vercel.app](https://cin-checker-
six-mauve.vercel.app) to confirm the updated stylesheet loaded cleanly.
Response: That toolbar looks much sharper now—all three rows sit cleanly with zero awkward wrapping:
Filter pills and Hide duplicates stay together on one top line.
The search box anchors flush left while Copy Unique Valid (5), Copy Errors (3), Export CSV, and Print sit together on the right at
matching heights.
The reconciliation note fits neatly on a single left-aligned line underneath.
The KPI strip (14 Total, 6 Valid, 5 Warnings, 3 Invalid, 11 Companies, 2 LLPs, 1 Unknown) matches the loaded sample batch.
One tiny visual detail peeking in at the bottom edge of the table: L17110MH1973PLC019786 wraps mid-code (L17110MH1973PL...) on desktop
because .id-cell has word-break: break-all. That doesn't break anything, though if you want 21-character CINs to stay unbroken on
desktop, change .id-cell in styles.css to white-space: nowrap; on desktop and keep word-break: break-all; only inside @media
## (max-width: 768px).
Aside from refreshing your README.md (and GitHub About line) so they say modular instead of single-file, this is in great shape to submit. Want
me to write the updated README.md for the js/ and styles.css layout or a concise FileSure submission note?
User prompt: yes give new readme
Response: Replace your current README.md with the version below—it reflects the modular index.html, styles.css, and js/ structure, live
URL, local HTTP server setup for ES modules, and aligned desktop toolbar, while keeping deployment options removed to match your earlier
commit.
# CIN & LLPIN Batch Decoder — FileSure
**Live Demo:** [cin-checker-six-mauve.vercel.app](https://cin-checker-six-mauve.vercel.app)
A zero-dependency, modular web utility (plain HTML, CSS, and native ES modules) designed for chartered accountants,
> **Important:** This tool validates **identifier syntax and embedded MCA code rules only**. It runs entirely client
## ---
## ## Features
- **Zero-dependency, modular architecture:** Clean separation across `index.html`, `styles.css`, and five native ES

- **Batch validation & decoding:** Handles single-column pastes, drag-and-drop uploads (`.csv`, `.txt`, `.tsv`), and
- **Per-position error diagnostics:** Flags exact 1-based failing positions, offending characters, and common lookal
- **Up-to-date ROC & company class tables:** Covers the five MCA split ROC codes notified effective **16 February 20
- **Safe exports & clipboard actions:**
- **Copy Unique Valid (N):** Copies unique `Valid` IDs only, explicitly excluding valid duplicates, warnings, and
- **Copy Errors (N):** Copies invalid rows as `lineNo<TAB>input<TAB>errors`, strips embedded tabs/newlines, neutra
- **Export CSV:** Exports all filtered rows with RFC 4180 quoting, formula-injection neutralization (`=`, `+`, `-`
- **Print:** Expands to print **all filtered rows across every page** in a repeating-header table (even from narro
- **Scale safeguards:** Auto-decodes up to **2,500** rows (`220 ms` debounce), pauses auto-decode above `2,500` rows
- **Responsive & keyboard-accessible UI:** Stacked desktop results toolbar keeps filter pills, search + action butto
## ---
## ## Project Structure
## ```text
Cin-Checker/
├── index.html          # Semantic HTML shell linking styles.css and js/main.js
├── styles.css          # Theme variables, stacked toolbar, responsive card table, print CSS
├── js/
│   ├── constants.js    # Limits, regexes, ROC/class/NIC dicts, header vocab, sample input
│   ├── validator.js    # Prefix stripping, entity classification, per-position decoder
│   ├── csv-parser.js   # BOM strip, delimiter detection, RFC 4180 parser, header rules
│   ├── exporters.js    # Formula-safe CSV/TSV builders and file download helper
│   └── main.js         # App state, DOM rendering, filters, pagination, print & events
└── README.md
## ```
**Module import graph (one-way, no circular imports):**
`constants.js` → `validator.js` → `csv-parser.js` → `main.js`, with `exporters.js` → `main.js`.
## ---
## ## Identifier Formats & Rules
## ### Entity Classification Precedence
Each trimmed input (after optional prefix stripping) is classified in order:
- **LLP (`LLPIN`):** Matches `/^[A-Z]{3}-?\d{4}$/` (hyphen standardized on output, e.g., `AAA1234` → `AAA-1234`).
- **Foreign Company (`FCRN`):** Matches `/^F\d{3,10}$/` and is flagged as **Warning** rather than `Invalid` (standa
- **Company (`CIN` or near-CIN):** Matches either the strict 21-character CIN skeleton or a 21-character string sta
- **Unknown:** Everything else (empty cells, wrong length, `10`-char PAN, `15`-char GSTIN, or 21-character strings
### 21-Character CIN Breakdown
## | Position | Length | Rule | Decoded Meaning |
## |---|---|---|---|
| `1` | 1 letter | `L` or `U` | Listing status (`Listed` or `Unlisted`) |
| `2–6` | 5 digits | Numeric NIC code | Industry code (8 common codes mapped explicitly; others show `Division XX`)
| `7–8` | 2 letters | MCA State/ROC code | Registrar of Companies jurisdiction (see below) |
| `9–12` | 4 digits | `1850` to system year | Year of incorporation (`new Date().getFullYear()`) |
| `13–15` | 3 letters | Company class code | Legal class (see below) |
| `16–21` | 6 digits | Numeric serial | Sequential ROC registration number |
### ROC / State Codes & February 2026 Splits
- **Feb 2026 split ROC codes (S.O. 4850(E), effective 16 Feb 2026):** `DC` (Delhi-II), `UW` (UP-II, Noida), `MR` (Mu
- **Sub-state & newer/older pairs:** `PN` (Pune), `TZ` (Coimbatore), `LH` (Ladakh), `OD`/`OR` (Odisha), `TS`/`TG` (T
- **Legacy code warnings:** `OR`, `TG`, and `UR` produce explicit explanations inside `row.warnings` recommending `O
## ### Company Class Codes
`PTC` (Private Limited), `PLC` (Public Limited), `OPC` (One Person Company), `NPL` (Section 8 Not-for-Profit), `FTC`
Pairing `L` (Listed) with a private/OPC class (`PTC`, `OPC`, `FTC`, `GAT`, `ULT`) emits a cross-field **Warning**.
## ### Prefix Stripping
Leading labels matching `CIN:`, `LLPIN -`, `FCRN:`, `ID:`, or `=` (with `:`, `=`, `-`, `–`, `—`, or whitespace) are
## ---
## ## Architecture & Key Design Decisions
## | Area | Decision | Why It Matters |
## |---|---|---|
| **CSV / TSV / Semicolon Parser** | Quote-aware RFC 4180 state-machine record parser (`parseCsvRecords`) + sample-b
| **Header & Column Detection** | Punctuation/parenthetical stripping + 3-tier priority (`score-3 header` > `actual

| **DOM & Clipboard Safety** | All dynamic DOM built with `document.createElement` + `textContent` (`el()` helper);
| **Large-Batch Performance** | Parse result caching, `400`-row chunked async decoding, `50`-row pagination with pag
| **Duplicate Tracking** | Normalized `Map` across case, whitespace, prefixes, and LLPIN hyphenation; skips empty ce
## ---
## ## Iterative Review & Steering Log
Built and refined across targeted review passes without redesigning the core UI:
- **Core bug fixes:** Replaced hardcoded `2026` with dynamic `new Date().getFullYear()` (and dynamic next-year samp
- **Input & CSV hardening:** Upgraded from first-column `.split(",")` to quote-aware multiline CSV parsing with `,`
- **Print, accessibility & clarity:** Added `beforeprint`/`afterprint` rendering for all filtered rows, native keyb
- **Regression restoration & safety:** Restored `CIN:`, `LLPIN -`, `FCRN:`, `ID:`, and `=` prefix stripping; restor
- **Modular refactor & toolbar polish:** Split the single-file build into `index.html`, `styles.css`, and five ES m
## ---
## ## Running Locally
Because the app uses native ES modules (`<script type="module">`), browsers generally block imports when `index.html
- **VS Code Live Server:** Install the **Live Server** extension, right-click `index.html`, and choose **Open with L
- **Python:**
## ```bash
python -m http.server 8000
## ```
- **Node.js:**
## ```bash
npx serve .
## ```
Open the printed `http://localhost:...` URL, paste CINs/LLPINs one per line, click **Load Sample**, or upload/drop a
## ### Manual Verification Cases
- **Sample batch (`Load Sample`):** `14` lines decoded — **Total** `14`, **Valid** `6`, **Warnings** `5`, **Invalid*
- **Header + 25,000 rows (`Name,CIN` + 25,000 data rows):** Header `"CIN"` skipped from column 2; **Total** `25,000`
- **Header + 25,001 rows:** Pre-decode banner reports `25,001 data rows, header skipped` and `skip 1`; post-decode *
- **Header false-positive guards:** `Acme,No ID`, `Acme,No Name`, and `Acme,ID not found` (line 1 followed by a vali
- **Responsive layout (`375 × 667`):** Tested a 60-row mixed batch (`Total 60`, `Valid 35`, `Warnings 15`, `Invalid
*(Automated unit/E2E tests are not bundled yet; a final manual check is recommended for multi-page `Ctrl+P` print pr
## ---
## ## Known Limitations & Potential Next Steps
- **No live MCA registry lookup:** Format validation only. To display live `Active`/`Struck Off` status and director
- **Partial NIC lookup table:** `KNOWN_NIC` maps 8 common codes (`62011`, `62013`, `72900`, `74999`, `64200`, `46900
- **Conservative header vocabulary:** Unusual unrecognised headers containing words outside `HEADER_VOCAB` or ending
- **Minor visual & feature gaps:** 21-character CINs can wrap mid-code in narrow desktop viewports due to `word-brea
## ---
## ## Author
**Sumit Kumar** — [GitHub (@Sumitkrs21)](https://github.com/Sumitkrs21) · [Repository](https://github.com/Sumitkrs21
After saving README.md, push it with:
git add README.md
git commit -m "Update README for modular ES structure and toolbar alignment"
git push origin main
Also swap "Single-file" for "Zero-dependency modular" in the GitHub About gear icon so the sidebar matches the updated structure.
User prompt: how want a really modern website like ui .like this one and also one more change is that where we paste our cin or llp dialog box
above the that box want a button that tell a new user what a cin and llp is describing its contents ,when we click on that button the cin dialog box
srinck to the left and to the right a dialog box and with demoo cin or llp decrribing its components to new user
Response: Here is the redesigned FileSure UI inspired by your reference’s atmospheric sky-blue glass aesthetic, sweeping curved backdrops,
clean sticky nav, crisp display typography, and sculpted dark-sapphire glowing orb, paired with the interactive What is a CIN & LLPIN? split-
screen anatomy guide placed right above the paste box.
Your other four modules (js/constants.js, js/validator.js, js/csv-parser.js, and js/exporters.js) stay completely unchanged.
You only need to replace index.html, styles.css, and js/main.js.

## What Was Added & Upgraded
Modern atmospheric UI (Light & Dark modes): Cool sky-blue and silver architectural backdrop in light mode (plus deep midnight
sapphire in dark mode), curved translucent horizon arcs, frosted glass cards (backdrop-filter: blur), vibrant sky-blue primary CTAs,
and a pure-CSS sculpted 3D glowing orb centerpiece inspired by your reference.
Interactive button directly above the paste box (#guideToggleBtn): Clicking What is a CIN & LLPIN? smoothly shrinks the paste
dialog card to the left while sliding open an interactive Anatomy Guide card on the right (closable with × or Escape, with focus restored).
On screens ≤ 980px, it stacks cleanly vertically.
Synced interactive demos inside the right-hand guide: Tabs let new users explore a listed CIN (L17110MH1973PLC019786), a Feb
2026 split ROC CIN (U62011UW2026PTC000001), an LLPIN (AAA-1234), and an FCRN (F01234). Clicking, hovering, or focusing any
segment highlights both the characters and its matching description card, and Try demo in decoder loads and decodes it immediately.
Bonus polish from earlier reviews: Desktop 21-char CINs stay on one unbroken line (white-space: nowrap), mobile KPI Total spans
full-width across the top (eliminating the orphan Unknown slot), and the hero/orb/guide automatically hide during printing so Ctrl+P stays
clean.
- index.html
<!DOCTYPE html>
<html lang="en">
## <head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>CIN &amp; LLPIN Batch Decoder — FileSure</title>
<link rel="stylesheet" href="./styles.css" />
## </head>
## <body>
<!-- Decorative atmospheric sky & curved architecture layer -->
<div class="bg-atmosphere" aria-hidden="true">
<svg class="hero-curves" viewBox="0 0 1440 720" preserveAspectRatio="xMidYMid slice">
## <defs>
<linearGradient id="arcGrad1" x1="0" y1="0" x2="1" y2="1">
<stop offset="0%" stop-color="rgba(255,255,255,0.42)" />
<stop offset="100%" stop-color="rgba(255,255,255,0.03)" />
</linearGradient>
<linearGradient id="arcGrad2" x1="1" y1="0" x2="0" y2="1">
<stop offset="0%" stop-color="rgba(96,165,250,0.28)" />
<stop offset="100%" stop-color="rgba(255,255,255,0.02)" />
</linearGradient>
## </defs>
<path d="M-80,470 C240,120 470,40 840,0 L-80,0 Z" fill="url(#arcGrad1)" opacity="0.52" />
<path d="M360,640 C690,410 1050,310 1520,410 L1520,720 L0,720 Z" fill="url(#arcGrad1)" opacity="0.46" />
<path d="M720,720 C940,460 1200,320 1520,250 L1520,720 Z" fill="url(#arcGrad2)" opacity="0.5" />
## </svg>
## </div>
<header class="topbar">
<div class="topbar-inner">
<a href="#top" class="brand">
<div class="brand-mark" aria-hidden="true">FS</div>
<div style="min-width:0;">
<div class="brand-title">FileSure</div>
<div class="brand-sub">Corporate Registry Utility</div>
## </div>
## </a>
<nav class="topnav" aria-label="Primary navigation">
<a href="#decoderWorkspace" class="nav-link">Batch Decoder</a>
<button type="button" id="navGuideBtn" class="nav-link nav-link-btn">CIN &amp; LLPIN Guide</button>
<a href="#resultsCard" class="nav-link">Results</a>
## </nav>
<div class="topbar-actions">
<span class="badge-quiet">Runs 100% locally</span>
<button type="button" id="themeBtn" class="btn btn-glass btn-sm">Dark mode</button>
## </div>
## </div>
## </header>
<main id="top" class="page-shell">
<!-- Modern atmospheric hero section -->
<section class="hero-section">
<div class="hero-inner">
<div class="hero-copy">
<div class="hero-eyebrow">Corporate Registry Intelligence &bull; Offline Utility</div>
<h1>Validate Every CIN &amp; LLPIN With Instant Clarity</h1>
<p class="hero-lead">
Decode batches of 21-character Indian Corporate Identity Numbers and LLPINs right in your browser—with p

## </p>
<div class="hero-cta-row">
<a href="#decoderWorkspace" id="heroStartBtn" class="btn btn-hero-primary">Start Decoding</a>
<button type="button" id="heroGuideBtn" class="btn btn-hero-ghost">What is a CIN &amp; LLPIN?</button>
## </div>
## </div>
<div class="hero-visual">
<div class="orb-stage">
<div class="orb-shadow" aria-hidden="true"></div>
<button type="button" id="heroOrbBtn" class="hero-orb" aria-label="Open interactive CIN and LLPIN guide"
<span class="orb-core" aria-hidden="true"></span>
<span class="orb-rim" aria-hidden="true"></span>
<span class="orb-label">
<span class="orb-pill-icon" aria-hidden="true"></span>
<span class="orb-pill-text">Explore Anatomy</span>
## </span>
## </button>
## </div>
## </div>
## </div>
## </section>
<!-- Workspace container -->
<div id="decoderWorkspace" class="container workspace-wrap">
<!-- Bar directly above the paste dialog box -->
<div class="workspace-top-bar">
<div class="workspace-heading">
<span class="workspace-kicker">Interactive Decoder</span>
<span class="workspace-note">Paste lists, drop CSV/TSV/semicolon files, or inspect format anatomy side by
## </div>
## <button
type="button"
id="guideToggleBtn"
class="btn guide-toggle-btn"
aria-expanded="false"
aria-controls="guideSlot"
## >
<span class="guide-btn-dot" aria-hidden="true">?</span>
<span id="guideToggleLabel">What is a CIN &amp; LLPIN?</span>
## </button>
## </div>
<!-- Split container: paste box shrinks left, interactive guide opens right -->
<div id="decoderSplit" class="decoder-split">
<section id="inputCard" class="card input-card glass-card">
<div class="card-body">
<div class="input-header">
<label for="batchInput" class="input-label">Paste CINs or LLPINs (one per line)</label>
<span id="lineMeta" class="line-meta">0 lines</span>
## </div>
<div id="dropZone" class="textarea-wrap">
## <textarea
id="batchInput"
spellcheck="false"
autocomplete="off"
placeholder="L17110MH1973PLC019786&#10;L85110KA1981PLC013115&#10;U62013MH2023PTC411571&#10;AAA-1234"
## ></textarea>
## </div>
<div class="toolbar">
<div class="btn-group">
<button type="button" id="decodeBtn" class="btn btn-primary">Decode List</button>
<button type="button" id="sampleBtn" class="btn">Load Sample</button>
<button type="button" id="pasteBtn" class="btn">Paste</button>
<button type="button" id="uploadBtn" class="btn">Upload CSV/TXT</button>
<input type="file" id="fileInput" accept=".csv,.txt,.tsv,text/csv,text/plain,text/tab-separated-valu
<button type="button" id="clearBtn" class="btn">Clear</button>
## </div>
<span class="toolbar-sub">
Auto-decodes up to 2,500 lines (processes first 25,000). Click any row or press Enter/Space on its b
## </span>
## </div>
<div id="largeInputBanner" class="banner warn hidden">
<span id="largeInputText"></span>
<button type="button" id="decodeNowBtn" class="btn btn-sm btn-primary">Decode Now</button>
## </div>

<div id="csvNoticeBanner" class="banner hidden">
<span id="csvNoticeText"></span>
## </div>
<div id="progressWrap" class="progress-wrap hidden">
<div class="progress-track">
<div id="progressFill" class="progress-fill"></div>
## </div>
<div id="progressLabel" class="progress-label">Decoding...</div>
## </div>
## </div>
## </section>
<!-- Right-hand interactive CIN & LLPIN anatomy guide dialog -->
<aside id="guideSlot" class="guide-slot" aria-hidden="true" inert>
<section class="card glass-card guide-card" aria-labelledby="guideHeading">
<div class="guide-head">
## <div>
<h2 id="guideHeading" class="guide-title">CIN &amp; LLPIN Anatomy Guide</h2>
<p class="guide-subtitle">Select or hover any segment to see what each character encodes.</p>
## </div>
<button type="button" id="guideCloseBtn" class="guide-close" aria-label="Close CIN and LLPIN guide">&t
## </div>
<div class="guide-tabs" id="guideTabs" role="tablist" aria-label="Identifier format examples">
<button type="button" class="guide-tab active" role="tab" aria-selected="true" data-demo="cin-listed">
<button type="button" class="guide-tab" role="tab" aria-selected="false" data-demo="cin-split">CIN (20
<button type="button" class="guide-tab" role="tab" aria-selected="false" data-demo="llpin">LLPIN</butt
<button type="button" class="guide-tab" role="tab" aria-selected="false" data-demo="fcrn">FCRN</button
## </div>
<div id="guidePanelBody" class="guide-body" role="tabpanel"></div>
<div class="guide-footer">
<button type="button" id="guideTryDemoBtn" class="btn btn-primary btn-sm">Try Demo in Decoder</button>
<span class="guide-tip">Tip: Press <kbd>Esc</kbd> anytime to close.</span>
## </div>
## </section>
## </aside>
## </div>
<div id="outdatedBanner" class="banner warn outdated-banner hidden" role="status" aria-live="polite">
<span id="outdatedBannerText"></span>
<button type="button" id="outdatedDecodeBtn" class="btn btn-sm btn-primary">Decode List</button>
## </div>
<section id="kpiStrip" class="kpi-grid hidden" role="group" aria-label="Batch summary filters">
<button type="button" class="kpi kpi-btn active" data-filter="all" aria-pressed="true" aria-controls="result
<span class="kpi-label">Total</span><span id="kpiTotal" class="kpi-value">0</span>
## </button>
<button type="button" class="kpi kpi-btn ok" data-filter="Valid" aria-pressed="false" aria-controls="results
<span class="kpi-label">Valid</span><span id="kpiValid" class="kpi-value">0</span>
## </button>
<button type="button" class="kpi kpi-btn warn" data-filter="Warning" aria-pressed="false" aria-controls="res
<span class="kpi-label">Warnings</span><span id="kpiWarnings" class="kpi-value">0</span>
## </button>
<button type="button" class="kpi kpi-btn err" data-filter="Invalid" aria-pressed="false" aria-controls="resu
<span class="kpi-label">Invalid</span><span id="kpiInvalid" class="kpi-value">0</span>
## </button>
<button type="button" class="kpi kpi-btn" data-filter="Company" aria-pressed="false" aria-controls="resultsT
<span class="kpi-label">Companies</span><span id="kpiCompanies" class="kpi-value">0</span>
## </button>
<button type="button" class="kpi kpi-btn" data-filter="LLP" aria-pressed="false" aria-controls="resultsTable
<span class="kpi-label">LLPs</span><span id="kpiLlps" class="kpi-value">0</span>
## </button>
<button type="button" class="kpi kpi-btn" data-filter="Unknown" aria-pressed="false" aria-controls="resultsT
<span class="kpi-label">Unknown</span><span id="kpiUnknown" class="kpi-value">0</span>
## </button>
## </section>
<section id="resultsCard" class="card glass-card">
<div id="resultsToolbar" class="results-toolbar hidden">
<div class="filter-pills" id="filterPills" role="group" aria-label="Filter decoded results">
<button type="button" class="pill-btn active" data-filter="all" aria-pressed="true" aria-controls="resul
<button type="button" class="pill-btn" data-filter="Valid" aria-pressed="false" aria-controls="resultsTa
<button type="button" class="pill-btn" data-filter="Warning" aria-pressed="false" aria-controls="results
<button type="button" class="pill-btn" data-filter="Invalid" aria-pressed="false" aria-controls="results
<button type="button" class="pill-btn" data-filter="Company" aria-pressed="false" aria-controls="results

<button type="button" class="pill-btn" data-filter="LLP" aria-pressed="false" aria-controls="resultsTabl
<button type="button" class="pill-btn" data-filter="Unknown" aria-pressed="false" aria-controls="results
<button type="button" class="pill-btn" data-filter="Duplicate" aria-pressed="false" aria-controls="resul
<label class="toggle-chip">
<input type="checkbox" id="hideDupToggle" />
<span>Hide duplicates</span>
## </label>
## </div>
<div class="search-export">
<input type="search" id="searchInput" aria-label="Search decoded results" placeholder="Search code, stat
<button type="button" id="copyValidBtn" class="btn btn-sm" title="Copies unique Valid IDs only — exclude
<button type="button" id="copyErrorsBtn" class="btn btn-sm" title="Copies invalid rows with line number
<button type="button" id="exportCsvBtn" class="btn btn-sm">Export CSV</button>
<button type="button" id="printBtn" class="btn btn-sm" title="Prints all filtered rows across every page
## </div>
<div id="copyHint" class="copy-hint"></div>
<span id="filterLiveStatus" class="sr-only" aria-live="polite"></span>
## </div>
<div id="emptyState" class="empty-state">
<h2>No identifiers decoded yet</h2>
## <p>
Paste CINs or LLPINs above to validate formatting, detect duplicates and lookalike characters (<span cla
## </p>
<button type="button" id="emptySampleBtn" class="btn btn-primary">Try Sample Batch</button>
## </div>
<div id="noMatchesState" class="empty-state hidden">
<h2>No rows match the current filter</h2>
<p>Try clearing your search query, toggling Hide duplicates, or switching back to the All filter.</p>
<button type="button" id="resetFiltersBtn" class="btn">Reset Filters</button>
## </div>
<div id="printMeta" class="print-only"></div>
<div id="tableWrap" class="table-wrap hidden">
<table id="resultsTable">
## <thead>
## <tr>
<th class="sortable" data-sort="lineNo" aria-sort="ascending">
<button type="button" class="sort-btn" data-sort="lineNo" data-label="line number"># <span class="
## </th>
<th class="sortable" data-sort="normalized" aria-sort="none">
<button type="button" class="sort-btn" data-sort="normalized" data-label="Identifier">Identifier <
## </th>
<th class="sortable" data-sort="status" aria-sort="none">
<button type="button" class="sort-btn" data-sort="status" data-label="Status">Status <span class="
## </th>
<th class="sortable" data-sort="entityType" aria-sort="none">
<button type="button" class="sort-btn" data-sort="entityType" data-label="Entity">Entity <span cla
## </th>
<th>Listed</th>
<th class="sortable" data-sort="state" aria-sort="none">
<button type="button" class="sort-btn" data-sort="state" data-label="State / ROC">State / ROC <spa
## </th>
<th class="sortable" data-sort="year" aria-sort="none">
<button type="button" class="sort-btn" data-sort="year" data-label="Year">Year <span class="sort-i
## </th>
<th class="sortable" data-sort="companyType" aria-sort="none">
<button type="button" class="sort-btn" data-sort="companyType" data-label="Company Type">Company T
## </th>
## </tr>
## </thead>
<tbody id="resultsBody"></tbody>
## </table>
## </div>
<div id="paginationBar" class="pagination hidden">
<span id="pageInfo"></span>
<div class="btn-group">
<button type="button" id="prevPageBtn" class="btn btn-sm">Previous</button>
<div class="page-jump">
<label for="pageJumpInput">Page</label>
<input type="number" id="pageJumpInput" class="page-jump-input" min="1" step="1" value="1" aria-label=
<button type="button" id="pageJumpBtn" class="btn btn-sm">Go</button>
## </div>
<button type="button" id="nextPageBtn" class="btn btn-sm">Next</button>

## </div>
## </div>
## </section>
## </div>
## </main>
## <footer>
<strong>Verification note:</strong> This decoder validates <em>structure and code rules only</em>—it does not co
## </footer>
<script type="module" src="./js/main.js"></script>
## </body>
## </html>
- styles.css
## :root {
## --bg: #edf3fa;
--hero-grad: linear-gradient(150deg, #2d517f 0%, #4e79ab 42%, #8fb1d4 76%, #dce8f5 100%);
--surface: rgba(255, 255, 255, 0.86);
## --surface-solid: #ffffff;
--surface-alt: rgba(241, 246, 253, 0.9);
--border: rgba(148, 174, 208, 0.34);
--border-strong: rgba(108, 138, 178, 0.44);
--glass-highlight: rgba(255, 255, 255, 0.85);
## --text: #0b1629;
## --text-secondary: #2e425f;
## --muted: #516582;
--topbar-bg: rgba(45, 81, 127, 0.56);
--topbar-border: rgba(255, 255, 255, 0.22);
## --topbar-text: #f8fbff;
--topbar-muted: rgba(235, 244, 255, 0.78);
## --brand: #1c7ed6;
## --brand-hover: #1864ab;
--brand-glow: rgba(56, 165, 240, 0.32);
## --brand-soft: #e7f3ff;
## --brand-border: #b6d8fa;
## --ok: #127939;
## --ok-bg: #e7f8ef;
## --ok-border: #9ee4be;
## --warn: #a64d07;
## --warn-bg: #fff6e6;
## --warn-border: #fad38c;
## --err: #b41d1d;
## --err-bg: #fef0f0;
## --err-border: #fababa;
## --info: #1659b5;
## --info-bg: #eaf3ff;
## --info-border: #bad5fa;
## --seg-1: #2563eb;
## --seg-2: #7c3aed;
## --seg-3: #0d9488;
## --seg-4: #d97706;
## --seg-5: #db2777;
## --seg-6: #475569;
--mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
--sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, "Helvetica Neue", Arial, sans-serif;
## --radius: 16px;
--shadow: 0 10px 30px rgba(24, 52, 92, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);
--shadow-hover: 0 16px 38px rgba(24, 52, 92, 0.12);
## }
## [data-theme="dark"] {
## --bg: #050b18;
--hero-grad: linear-gradient(155deg, #060f24 0%, #0d2148 45%, #113063 82%, #071229 100%);
--surface: rgba(13, 24, 48, 0.78);
## --surface-solid: #0f1c36;
--surface-alt: rgba(8, 16, 34, 0.86);
--border: rgba(125, 179, 255, 0.16);
--border-strong: rgba(125, 179, 255, 0.28);
--glass-highlight: rgba(186, 222, 255, 0.14);
## --text: #f1f6fd;
## --text-secondary: #c8d6eb;
## --muted: #8ea4c4;
--topbar-bg: rgba(5, 12, 28, 0.62);
--topbar-border: rgba(147, 197, 253, 0.16);
## --topbar-text: #f8fbff;
## --topbar-muted: #9eb4d6;
## --brand: #4da6ff;

## --brand-hover: #7cc0ff;
--brand-glow: rgba(77, 166, 255, 0.34);
--brand-soft: rgba(30, 64, 175, 0.32);
--brand-border: rgba(96, 165, 250, 0.42);
## --ok: #4ade80;
--ok-bg: rgba(6, 78, 59, 0.42);
--ok-border: rgba(34, 197, 94, 0.42);
## --warn: #fbbf24;
--warn-bg: rgba(120, 53, 15, 0.36);
--warn-border: rgba(245, 158, 11, 0.44);
## --err: #f87171;
--err-bg: rgba(127, 29, 29, 0.38);
--err-border: rgba(248, 113, 113, 0.44);
## --info: #93c5fd;
--info-bg: rgba(30, 58, 138, 0.36);
--info-border: rgba(96, 165, 250, 0.42);
## --seg-1: #60a5fa;
## --seg-2: #a78bfa;
## --seg-3: #2dd4bf;
## --seg-4: #fbbf24;
## --seg-5: #f472b6;
## --seg-6: #94a3b8;
--shadow: 0 14px 36px rgba(0, 0, 0, 0.42);
--shadow-hover: 0 20px 44px rgba(0, 0, 0, 0.56);
## }
- { box-sizing: border-box; }
html {
scroll-behavior: smooth;
## }
body {
margin: 0;
font-family: var(--sans);
background: var(--bg);
color: var(--text);
line-height: 1.5;
-webkit-font-smoothing: antialiased;
position: relative;
min-height: 100vh;
## }
## .sr-only {
position: absolute;
width: 1px;
height: 1px;
padding: 0;
margin: -1px;
overflow: hidden;
clip: rect(0, 0, 0, 0);
white-space: nowrap;
border: 0;
## }
## /* === ATMOSPHERIC BACKGROUND === */
## .bg-atmosphere {
position: absolute;
inset: 0 0 auto 0;
height: 600px;
background: var(--hero-grad);
overflow: hidden;
pointer-events: none;
z-index: 0;
## }
## .bg-atmosphere::after {
content: "";
position: absolute;
inset: auto 0 0 0;
height: 180px;
background: linear-gradient(to bottom, transparent, var(--bg));
## }
## .hero-curves {
position: absolute;
inset: 0;
width: 100%;
height: 100%;

## }
## /* === STICKY GLASS NAVBAR === */
## .topbar {
position: sticky;
top: 0;
z-index: 30;
background: var(--topbar-bg);
backdrop-filter: blur(16px);
-webkit-backdrop-filter: blur(16px);
border-bottom: 1px solid var(--topbar-border);
## }
## .topbar-inner {
max-width: 1240px;
margin: 0 auto;
padding: 12px 24px;
display: flex;
align-items: center;
justify-content: space-between;
gap: 16px;
## }
## .brand {
display: flex;
align-items: center;
gap: 11px;
min-width: 0;
text-decoration: none;
color: var(--topbar-text);
## }
## .brand-mark {
width: 36px;
height: 36px;
border-radius: 10px;
background: linear-gradient(135deg, #38a5f0 0%, #1c64d6 100%);
color: #fff;
font-weight: 800;
font-size: 0.92rem;
display: grid;
place-items: center;
flex-shrink: 0;
letter-spacing: -0.02em;
box-shadow: 0 4px 16px rgba(56, 165, 240, 0.4);
## }
## .brand-title {
font-size: 1.06rem;
font-weight: 750;
letter-spacing: -0.02em;
line-height: 1.15;
## }
## .brand-sub {
font-size: 0.74rem;
color: var(--topbar-muted);
white-space: nowrap;
overflow: hidden;
text-overflow: ellipsis;
## }
## .topnav {
display: flex;
align-items: center;
gap: 22px;
## }
## .nav-link {
color: var(--topbar-muted);
text-decoration: none;
font-size: 0.78rem;
font-weight: 600;
letter-spacing: 0.055em;
text-transform: uppercase;
transition: color 0.14s ease;
## }
## .nav-link:hover,

## .nav-link:focus-visible {
color: #ffffff;
## }
## .nav-link-btn {
background: none;
border: 0;
padding: 0;
font-family: inherit;
cursor: pointer;
## }
## .topbar-actions {
display: flex;
align-items: center;
gap: 8px;
flex-shrink: 0;
## }
## .badge-quiet {
font-size: 0.72rem;
font-weight: 600;
color: #e8f3ff;
background: rgba(255, 255, 255, 0.14);
border: 1px solid rgba(255, 255, 255, 0.25);
padding: 4px 10px;
border-radius: 999px;
## }
## .btn-glass {
background: rgba(255, 255, 255, 0.15) !important;
border-color: rgba(255, 255, 255, 0.28) !important;
color: #ffffff !important;
## }
## .btn-glass:hover:not(:disabled) {
background: rgba(255, 255, 255, 0.24) !important;
## }
## /* === PAGE SHELL & MODERN HERO === */
## .page-shell {
position: relative;
z-index: 1;
## }
## .hero-section {
max-width: 1240px;
margin: 0 auto;
padding: 46px 24px 36px;
## }
## .hero-inner {
display: grid;
grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
align-items: center;
gap: 36px;
## }
## .hero-eyebrow {
display: inline-block;
font-size: 0.74rem;
font-weight: 700;
letter-spacing: 0.12em;
text-transform: uppercase;
color: rgba(235, 246, 255, 0.92);
margin-bottom: 12px;
## }
.hero-copy h1 {
margin: 0;
font-size: clamp(2rem, 4.1vw, 3.25rem);
font-weight: 750;
line-height: 1.09;
letter-spacing: -0.03em;
color: #ffffff;
text-shadow: 0 2px 24px rgba(10, 30, 68, 0.22);
## }
## .hero-lead {

margin: 16px 0 26px;
font-size: 1rem;
line-height: 1.6;
color: rgba(240, 247, 255, 0.92);
max-width: 54ch;
text-shadow: 0 1px 12px rgba(10, 30, 68, 0.14);
## }
## .hero-cta-row {
display: flex;
flex-wrap: wrap;
gap: 12px;
align-items: center;
## }
## .btn-hero-primary {
background: linear-gradient(135deg, #32a0f6 0%, #1772d6 100%) !important;
border: 1px solid rgba(255, 255, 255, 0.34) !important;
color: #ffffff !important;
font-size: 0.86rem !important;
font-weight: 700 !important;
letter-spacing: 0.04em;
text-transform: uppercase;
padding: 12px 22px !important;
border-radius: 10px !important;
text-decoration: none;
box-shadow: 0 10px 26px rgba(23, 114, 214, 0.38);
## }
## .btn-hero-primary:hover {
filter: brightness(1.06);
transform: translateY(-1px);
## }
## .btn-hero-ghost {
background: rgba(255, 255, 255, 0.16) !important;
border: 1px solid rgba(255, 255, 255, 0.34) !important;
color: #ffffff !important;
font-size: 0.86rem !important;
font-weight: 600 !important;
padding: 12px 20px !important;
border-radius: 10px !important;
backdrop-filter: blur(10px);
## }
## .btn-hero-ghost:hover {
background: rgba(255, 255, 255, 0.25) !important;
## }
/* Sculpted glowing dark-sapphire orb inspired by reference */
## .hero-visual {
display: flex;
justify-content: center;
align-items: center;
## }
## .orb-stage {
position: relative;
width: clamp(220px, 24vw, 310px);
height: clamp(220px, 24vw, 310px);
display: grid;
place-items: center;
## }
## .orb-shadow {
position: absolute;
bottom: -24px;
left: 50%;
transform: translateX(-50%);
width: 78%;
height: 36px;
border-radius: 50%;
background: radial-gradient(ellipse at center, rgba(6, 20, 48, 0.45) 0%, rgba(56, 165, 240, 0.16) 45%, transparent
filter: blur(8px);
## }
## .hero-orb {
position: relative;
width: 100%;

height: 100%;
border-radius: 50%;
border: 1px solid rgba(147, 211, 255, 0.38);
padding: 0;
cursor: pointer;
overflow: hidden;
display: grid;
place-items: center;
background:
radial-gradient(circle at 28% 22%, rgba(84, 184, 255, 0.42) 0%, rgba(11, 28, 64, 0.1) 34%, transparent 60%),
radial-gradient(circle at 72% 76%, rgba(14, 116, 224, 0.45) 0%, transparent 50%),
radial-gradient(circle at 50% 48%, #020817 0%, #071735 58%, #020612 100%);
box-shadow:
inset 0 0 38px rgba(56, 189, 248, 0.28),
inset -14px -18px 40px rgba(0, 0, 0, 0.85),
0 24px 56px rgba(4, 18, 46, 0.45),
0 0 42px rgba(56, 165, 240, 0.22);
transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease;
## }
## .hero-orb:hover {
transform: scale(1.035) translateY(-3px);
box-shadow:
inset 0 0 48px rgba(96, 195, 255, 0.42),
inset -14px -18px 40px rgba(0, 0, 0, 0.85),
0 28px 64px rgba(4, 18, 46, 0.52),
0 0 58px rgba(56, 165, 240, 0.38);
## }
## .orb-core {
position: absolute;
inset: -12%;
border-radius: 50%;
background:
radial-gradient(ellipse at 32% 16%, rgba(125, 211, 252, 0.72) 0%, rgba(14, 116, 224, 0.14) 24%, transparent 50%)
radial-gradient(ellipse at 76% 64%, rgba(30, 64, 175, 0.6) 0%, transparent 45%),
conic-gradient(from 120deg at 50% 50%, transparent 0deg, rgba(56, 189, 248, 0.26) 65deg, transparent 140deg, rgb
filter: blur(10px);
animation: orbDrift 11s ease-in-out infinite alternate;
pointer-events: none;
## }
## .orb-rim {
position: absolute;
inset: 10px;
border-radius: 50%;
border: 1.5px solid transparent;
background: linear-gradient(135deg, rgba(186, 230, 253, 0.55), transparent 40%, rgba(56, 189, 248, 0.45)) border-b
-webkit-mask: linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0);
-webkit-mask-composite: xor;
mask-composite: exclude;
pointer-events: none;
## }
## .orb-label {
position: relative;
z-index: 2;
display: flex;
flex-direction: column;
align-items: center;
gap: 10px;
pointer-events: none;
## }
## .orb-pill-icon {
width: 46px;
height: 24px;
border-radius: 999px;
border: 2px solid #ffffff;
background: rgba(5, 14, 34, 0.5);
box-shadow: 0 0 18px rgba(125, 211, 252, 0.5);
position: relative;
## }
## .orb-pill-icon::before {
content: "";
position: absolute;
top: 4px;
left: 5px;

width: 12px;
height: 12px;
border-radius: 50%;
background: #ffffff;
transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
## }
## .hero-orb:hover .orb-pill-icon::before {
transform: translateX(20px);
## }
## .orb-pill-text {
font-size: 0.78rem;
font-weight: 700;
letter-spacing: 0.12em;
text-transform: uppercase;
color: #f8fbff;
text-shadow: 0 2px 10px rgba(0, 0, 0, 0.65);
## }
@keyframes orbDrift {
0% { transform: rotate(-10deg) scale(1); }
100% { transform: rotate(22deg) scale(1.06); }
## }
@media (prefers-reduced-motion: reduce) {
html { scroll-behavior: auto; }
.orb-core { animation: none; }
## .decoder-split,
.guide-slot { transition: none !important; }
## }
## /* === WORKSPACE & GUIDE BAR === */
## .container {
max-width: 1240px;
margin: 0 auto;
padding: 0 24px 64px;
## }
## .workspace-wrap {
scroll-margin-top: 76px;
## }
## .workspace-top-bar {
display: flex;
justify-content: space-between;
align-items: center;
flex-wrap: wrap;
gap: 12px;
margin-bottom: 12px;
padding: 0 2px;
## }
## .workspace-heading {
display: flex;
align-items: baseline;
flex-wrap: wrap;
gap: 10px;
## }
## .workspace-kicker {
font-size: 0.78rem;
font-weight: 750;
letter-spacing: 0.08em;
text-transform: uppercase;
color: var(--brand);
## }
## .workspace-note {
font-size: 0.85rem;
color: var(--text-secondary);
## }
## .guide-toggle-btn {
border-radius: 999px !important;
padding: 8px 16px !important;
background: var(--surface) !important;
border-color: var(--brand-border) !important;
color: var(--brand) !important;

font-weight: 650 !important;
box-shadow: 0 4px 14px rgba(28, 126, 214, 0.14);
## }
## .guide-toggle-btn:hover {
background: var(--brand-soft) !important;
border-color: var(--brand) !important;
## }
## .guide-toggle-btn.active {
background: linear-gradient(135deg, #2b9df4 0%, #1772d6 100%) !important;
border-color: transparent !important;
color: #ffffff !important;
## }
## .guide-btn-dot {
width: 20px;
height: 20px;
border-radius: 50%;
display: inline-grid;
place-items: center;
font-size: 0.74rem;
font-weight: 800;
background: var(--brand-soft);
color: var(--brand);
## }
## .guide-toggle-btn.active .guide-btn-dot {
background: rgba(255, 255, 255, 0.24);
color: #ffffff;
## }
## /* === SHRINK-LEFT SPLIT LAYOUT === */
## .decoder-split {
display: grid;
grid-template-columns: minmax(0, 1fr) minmax(0, 0fr);
gap: 0;
align-items: stretch;
margin-bottom: 18px;
transition: grid-template-columns 0.45s cubic-bezier(0.22, 1, 0.36, 1),
gap 0.45s cubic-bezier(0.22, 1, 0.36, 1);
## }
## .decoder-split.guide-open {
grid-template-columns: minmax(0, 1.04fr) minmax(0, 0.96fr);
gap: 18px;
## }
## .decoder-split > .input-card {
margin-bottom: 0;
min-width: 0;
## }
## .guide-slot {
min-width: 0;
overflow: hidden;
opacity: 0;
transform: translateX(22px);
pointer-events: none;
visibility: hidden;
transition: opacity 0.28s ease,
transform 0.45s cubic-bezier(0.22, 1, 0.36, 1),
visibility 0s linear 0.45s;
## }
## .decoder-split.guide-open .guide-slot {
opacity: 1;
transform: translateX(0);
pointer-events: auto;
visibility: visible;
transition: opacity 0.32s ease 0.08s,
transform 0.45s cubic-bezier(0.22, 1, 0.36, 1),
visibility 0s linear 0s;
## }
## /* === GLASS CARDS === */
## .card {
background: var(--surface);
border: 1px solid var(--border);

border-radius: var(--radius);
box-shadow: var(--shadow);
margin-bottom: 18px;
overflow: hidden;
## }
## .glass-card {
backdrop-filter: blur(18px);
-webkit-backdrop-filter: blur(18px);
box-shadow: inset 0 1px 0 var(--glass-highlight), var(--shadow);
## }
## .card-body {
padding: 20px;
## }
## .input-header {
display: flex;
justify-content: space-between;
align-items: center;
flex-wrap: wrap;
gap: 8px;
margin-bottom: 10px;
## }
## .input-label {
font-size: 0.9rem;
font-weight: 650;
color: var(--text);
## }
## .line-meta {
font-family: var(--mono);
font-size: 0.78rem;
color: var(--muted);
font-variant-numeric: tabular-nums;
## }
## .textarea-wrap {
position: relative;
border: 1.5px solid var(--border-strong);
border-radius: 12px;
background: var(--surface-alt);
transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
## }
## .textarea-wrap:focus-within,
## .textarea-wrap.dragover {
border-color: var(--brand);
box-shadow: 0 0 0 4px var(--brand-soft);
background: var(--surface-solid);
## }
#batchInput {
width: 100%;
min-height: 188px;
max-height: 360px;
resize: vertical;
border: 0;
background: transparent;
color: var(--text);
padding: 14px 16px;
font-family: var(--mono);
font-size: 0.91rem;
line-height: 1.65;
outline: none;
## }
#batchInput::placeholder {
color: var(--muted);
font-family: var(--mono);
## }
## .toolbar {
display: flex;
justify-content: space-between;
align-items: center;
flex-wrap: wrap;
gap: 10px;

margin-top: 12px;
## }
## .toolbar-sub {
font-size: 0.78rem;
color: var(--muted);
## }
## .btn-group {
display: flex;
flex-wrap: wrap;
gap: 8px;
align-items: center;
## }
## .btn {
display: inline-flex;
align-items: center;
justify-content: center;
gap: 6px;
padding: 8px 14px;
border-radius: 9px;
border: 1px solid var(--border-strong);
background: var(--surface-solid);
color: var(--text);
font-family: inherit;
font-size: 0.85rem;
font-weight: 550;
cursor: pointer;
transition: background 0.12s ease, border-color 0.12s ease, opacity 0.12s ease, transform 0.12s ease, filter 0.12s
white-space: nowrap;
## }
## .btn:hover:not(:disabled) {
background: var(--surface-alt);
border-color: var(--brand);
## }
## .btn:focus-visible,
## .pill-btn:focus-visible,
## .row-toggle:focus-visible,
## .kpi-btn:focus-visible,
## .sort-btn:focus-visible,
## .toggle-chip:has(input:focus-visible),
## .page-jump-input:focus-visible,
## .guide-tab:focus-visible,
## .guide-char-btn:focus-visible,
## .guide-close:focus-visible,
## .hero-orb:focus-visible,
## .nav-link:focus-visible {
outline: 2px solid var(--brand);
outline-offset: 2px;
## }
## .btn:disabled {
opacity: 0.45;
cursor: not-allowed;
## }
## .btn-primary {
background: linear-gradient(135deg, #2b9df4 0%, #1772d6 100%);
border-color: transparent;
color: #ffffff;
box-shadow: 0 4px 14px var(--brand-glow);
## }
## .btn-primary:hover:not(:disabled) {
background: linear-gradient(135deg, #38a8fb 0%, #1c7be3 100%);
border-color: transparent;
## }
## .btn-sm {
padding: 6px 11px;
font-size: 0.81rem;
## }
## /* === INTERACTIVE ANATOMY GUIDE CARD === */
## .guide-card {
margin-bottom: 0;

height: 100%;
display: flex;
flex-direction: column;
padding: 18px 20px;
## }
## .guide-head {
display: flex;
justify-content: space-between;
align-items: flex-start;
gap: 10px;
margin-bottom: 12px;
## }
## .guide-title {
margin: 0;
font-size: 1rem;
font-weight: 750;
letter-spacing: -0.015em;
color: var(--text);
## }
## .guide-subtitle {
margin: 2px 0 0;
font-size: 0.8rem;
color: var(--muted);
## }
## .guide-close {
width: 30px;
height: 30px;
border-radius: 50%;
border: 1px solid var(--border-strong);
background: var(--surface-solid);
color: var(--text-secondary);
font-size: 1.15rem;
line-height: 1;
cursor: pointer;
display: grid;
place-items: center;
flex-shrink: 0;
## }
## .guide-close:hover {
border-color: var(--brand);
color: var(--brand);
## }
## .guide-tabs {
display: flex;
flex-wrap: wrap;
gap: 6px;
margin-bottom: 12px;
## }
## .guide-tab {
border: 1px solid var(--border-strong);
background: var(--surface-solid);
color: var(--text-secondary);
border-radius: 999px;
padding: 5px 12px;
font-size: 0.77rem;
font-weight: 650;
cursor: pointer;
font-family: inherit;
transition: all 0.14s ease;
## }
## .guide-tab:hover {
border-color: var(--brand);
color: var(--brand);
## }
## .guide-tab.active {
background: var(--brand);
border-color: var(--brand);
color: #ffffff;
## }

[data-theme="dark"] .guide-tab.active { color: #051024; }
## .guide-body {
flex: 1 1 auto;
display: flex;
flex-direction: column;
gap: 11px;
## }
## .guide-summary {
margin: 0;
font-size: 0.82rem;
color: var(--text-secondary);
line-height: 1.48;
## }
## .guide-demo-strip {
display: flex;
flex-wrap: wrap;
gap: 5px;
padding: 10px;
border-radius: 11px;
background: var(--surface-alt);
border: 1px solid var(--border-strong);
## }
## .guide-char-btn {
display: flex;
flex-direction: column;
align-items: center;
border: 1.5px solid var(--border-strong);
border-top: 3px solid var(--seg-color, var(--brand));
background: var(--surface-solid);
color: var(--text);
border-radius: 8px;
padding: 6px 9px;
cursor: pointer;
font-family: var(--mono);
transition: transform 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease;
## }
## .guide-char-btn .gc-code {
font-size: 0.96rem;
font-weight: 750;
letter-spacing: 0.04em;
## }
## .guide-char-btn .gc-pos {
font-family: var(--sans);
font-size: 0.65rem;
font-weight: 600;
color: var(--muted);
margin-top: 1px;
white-space: nowrap;
## }
## .guide-char-btn:hover,
## .guide-char-btn.active {
border-color: var(--seg-color, var(--brand));
box-shadow: 0 0 0 2px color-mix(in srgb, var(--seg-color, var(--brand)) 22%, transparent);
transform: translateY(-1px);
## }
## .guide-seg-list {
display: grid;
grid-template-columns: repeat(2, minmax(0, 1fr));
gap: 7px;
## }
## .guide-seg-item {
border: 1px solid var(--border);
border-left: 3px solid var(--seg-color, var(--brand));
border-radius: 9px;
background: var(--surface-solid);
padding: 7px 10px;
cursor: pointer;
transition: border-color 0.12s ease, background 0.12s ease;
## }

## .guide-seg-item.active {
border-color: var(--seg-color, var(--brand));
background: var(--brand-soft);
## }
## .guide-seg-item-head {
display: flex;
justify-content: space-between;
align-items: baseline;
gap: 6px;
## }
## .guide-seg-item-title {
font-size: 0.72rem;
font-weight: 700;
text-transform: uppercase;
letter-spacing: 0.03em;
color: var(--text);
## }
## .guide-seg-item-val {
font-family: var(--mono);
font-size: 0.76rem;
font-weight: 700;
color: var(--seg-color, var(--brand));
## }
## .guide-seg-item-desc {
margin: 2px 0 0;
font-size: 0.74rem;
color: var(--text-secondary);
line-height: 1.38;
## }
## .guide-footer {
display: flex;
justify-content: space-between;
align-items: center;
flex-wrap: wrap;
gap: 8px;
margin-top: 12px;
padding-top: 10px;
border-top: 1px solid var(--border);
## }
## .guide-tip {
font-size: 0.75rem;
color: var(--muted);
## }
.guide-tip kbd {
font-family: var(--mono);
font-size: 0.7rem;
padding: 1px 5px;
border-radius: 4px;
border: 1px solid var(--border-strong);
background: var(--surface-solid);
color: var(--text-secondary);
## }
## /* === BANNERS & PROGRESS === */
## .banner {
margin-top: 12px;
padding: 10px 14px;
border-radius: 10px;
font-size: 0.85rem;
border: 1px solid var(--info-border);
background: var(--info-bg);
color: var(--info);
display: flex;
align-items: center;
justify-content: space-between;
gap: 10px;
flex-wrap: wrap;
## }
## .banner.warn {
background: var(--warn-bg);
border-color: var(--warn-border);

color: var(--warn);
## }
## .banner.err {
background: var(--err-bg);
border-color: var(--err-border);
color: var(--err);
## }
## .outdated-banner {
margin-top: 0;
margin-bottom: 14px;
## }
## .outdated {
opacity: 0.58;
transition: opacity 0.15s ease;
## }
## .progress-wrap {
margin-top: 12px;
## }
## .progress-track {
height: 6px;
background: var(--surface-alt);
border: 1px solid var(--border);
border-radius: 999px;
overflow: hidden;
## }
## .progress-fill {
height: 100%;
width: 0%;
background: linear-gradient(90deg, #38bdf8, #1d72d6);
transition: width 0.1s linear;
## }
## .progress-label {
font-size: 0.78rem;
color: var(--muted);
margin-top: 4px;
## }
## /* === KPI CARDS === */
## .kpi-grid {
display: grid;
grid-template-columns: repeat(7, minmax(0, 1fr));
gap: 10px;
margin-bottom: 18px;
transition: opacity 0.15s ease;
## }
## .kpi {
background: var(--surface);
backdrop-filter: blur(14px);
-webkit-backdrop-filter: blur(14px);
border: 1px solid var(--border);
border-radius: 13px;
padding: 13px 14px;
box-shadow: inset 0 1px 0 var(--glass-highlight), 0 4px 16px rgba(15, 35, 70, 0.05);
text-align: left;
font-family: inherit;
color: inherit;
width: 100%;
## }
## .kpi-btn {
cursor: pointer;
transition: border-color 0.14s ease, background 0.14s ease, box-shadow 0.14s ease, transform 0.14s ease;
## }
## .kpi-btn:hover {
border-color: var(--brand);
transform: translateY(-1px);
## }
## .kpi-btn.active {
border-color: var(--brand);

box-shadow: 0 0 0 2px var(--brand-soft), 0 6px 20px rgba(28, 126, 214, 0.14);
background: var(--brand-soft);
## }
## .kpi-label {
display: block;
font-size: 0.72rem;
font-weight: 650;
text-transform: uppercase;
letter-spacing: 0.045em;
color: var(--muted);
## }
## .kpi-value {
display: block;
font-size: 1.5rem;
font-weight: 780;
font-variant-numeric: tabular-nums;
margin-top: 2px;
letter-spacing: -0.025em;
## }
.kpi.ok .kpi-value { color: var(--ok); }
.kpi.warn .kpi-value { color: var(--warn); }
.kpi.err .kpi-value { color: var(--err); }
## /* === STACKED RESULTS TOOLBAR === */
## .results-toolbar {
padding: 14px 18px;
border-bottom: 1px solid var(--border);
display: flex;
flex-direction: column;
align-items: stretch;
gap: 10px;
background: var(--surface-alt);
## }
## .filter-pills {
display: flex;
flex-wrap: wrap;
gap: 6px;
align-items: center;
## }
## .pill-btn {
border: 1px solid var(--border-strong);
background: var(--surface-solid);
color: var(--text-secondary);
border-radius: 999px;
padding: 5px 12px;
font-size: 0.8rem;
font-weight: 600;
cursor: pointer;
font-family: inherit;
transition: all 0.12s ease;
## }
.pill-btn:hover { border-color: var(--brand); color: var(--brand); }
## .pill-btn.active {
background: var(--brand);
border-color: var(--brand);
color: #fff;
## }
[data-theme="dark"] .pill-btn.active { color: #051024; }
## .toggle-chip {
display: inline-flex;
align-items: center;
gap: 6px;
padding: 4px 10px;
border: 1px solid var(--border-strong);
border-radius: 999px;
background: var(--surface-solid);
color: var(--text-secondary);
font-size: 0.79rem;
font-weight: 550;
cursor: pointer;

user-select: none;
white-space: nowrap;
## }
.toggle-chip input {
margin: 0;
accent-color: var(--brand);
cursor: pointer;
## }
## .search-export {
display: flex;
flex-wrap: wrap;
align-items: center;
gap: 8px;
width: 100%;
## }
## .search-export .btn-sm {
min-height: 34px;
## }
#searchInput {
min-width: 200px;
flex: 1 1 240px;
max-width: 420px;
margin-right: auto;
min-height: 34px;
padding: 6px 12px;
border: 1px solid var(--border-strong);
border-radius: 9px;
background: var(--surface-solid);
color: var(--text);
font-size: 0.85rem;
font-family: inherit;
outline: none;
## }
#searchInput:focus {
border-color: var(--brand);
box-shadow: 0 0 0 3px var(--brand-soft);
## }
## .copy-hint {
font-size: 0.78rem;
color: var(--muted);
line-height: 1.4;
text-align: left;
## }
## .print-only {
display: none;
## }
## /* === TABLE === */
## .table-wrap {
width: 100%;
overflow-x: auto;
transition: opacity 0.15s ease;
## }
table {
width: 100%;
border-collapse: collapse;
font-size: 0.86rem;
## }
thead th {
text-align: left;
padding: 11px 12px;
font-size: 0.72rem;
font-weight: 700;
text-transform: uppercase;
letter-spacing: 0.045em;
color: var(--muted);
border-bottom: 1px solid var(--border);
background: var(--surface-solid);
white-space: nowrap;
user-select: none;

## }
## .sort-btn {
display: inline-flex;
align-items: center;
gap: 4px;
background: transparent;
border: 0;
padding: 2px 4px;
margin: -2px -4px;
border-radius: 4px;
font: inherit;
letter-spacing: inherit;
text-transform: inherit;
color: inherit;
cursor: pointer;
## }
.sort-btn:hover { color: var(--brand); }
## .sort-ind {
font-size: 0.7rem;
opacity: 0.55;
## }
thead th[aria-sort="ascending"] .sort-btn,
thead th[aria-sort="descending"] .sort-btn {
color: var(--brand);
## }
thead th[aria-sort="ascending"] .sort-ind,
thead th[aria-sort="descending"] .sort-ind {
opacity: 1;
## }
tbody tr.data-row {
border-bottom: 1px solid var(--border);
cursor: pointer;
transition: background 0.1s ease;
## }
tbody tr.data-row:hover { background: var(--surface-alt); }
tbody tr.data-row.expanded { background: var(--brand-soft); }
tbody td {
padding: 11px 12px;
vertical-align: top;
color: var(--text-secondary);
## }
## .row-toggle {
display: inline-flex;
align-items: center;
gap: 6px;
background: transparent;
border: 0;
padding: 2px 4px;
margin: -2px -4px;
border-radius: 5px;
font-family: var(--mono);
font-size: 0.86rem;
font-variant-numeric: tabular-nums;
color: var(--text-secondary);
cursor: pointer;
line-height: 1.4;
## }
## .row-toggle:hover {
color: var(--brand);
background: var(--brand-soft);
## }
## .row-chevron {
display: inline-block;
font-size: 0.72rem;
color: var(--muted);
transition: transform 0.14s ease, color 0.14s ease;
## }

## .row-toggle[aria-expanded="true"] .row-chevron {
transform: rotate(90deg);
color: var(--brand);
## }
## .mono {
font-family: var(--mono);
font-variant-numeric: tabular-nums;
## }
## .id-cell {
font-family: var(--mono);
font-weight: 600;
color: var(--text);
font-size: 0.84rem;
white-space: nowrap;
## }
## .id-sub {
font-family: var(--sans);
font-size: 0.74rem;
color: var(--muted);
font-weight: 400;
margin-top: 2px;
white-space: normal;
## }
## .status-pill {
display: inline-flex;
align-items: center;
padding: 2px 9px;
border-radius: 999px;
font-size: 0.73rem;
font-weight: 700;
border: 1px solid transparent;
white-space: nowrap;
## }
.status-pill.valid { background: var(--ok-bg); color: var(--ok); border-color: var(--ok-border); }
.status-pill.warning { background: var(--warn-bg); color: var(--warn); border-color: var(--warn-border); }
.status-pill.invalid { background: var(--err-bg); color: var(--err); border-color: var(--err-border); }
.status-pill.dup { background: var(--info-bg); color: var(--info); border-color: var(--info-border); margin-left: 4p
## .entity-tag {
display: inline-block;
padding: 2px 8px;
border-radius: 6px;
font-size: 0.74rem;
font-weight: 600;
background: var(--surface-alt);
border: 1px solid var(--border);
color: var(--text);
white-space: nowrap;
## }
## .entity-tag.unknown {
color: var(--muted);
border-style: dashed;
## }
## .issue-text {
font-size: 0.78rem;
line-height: 1.4;
margin-top: 3px;
## }
.issue-text.err { color: var(--err); }
.issue-text.warn { color: var(--warn); }
tr.detail-row td {
padding: 0;
background: var(--surface-alt);
border-bottom: 1px solid var(--border-strong);
## }
## .detail-panel {
padding: 16px 20px;
## }

## .seg-grid {
display: flex;
flex-wrap: wrap;
gap: 8px;
margin-bottom: 14px;
## }
## .seg-chip {
border: 1px solid var(--border-strong);
border-top-width: 3px;
border-radius: 9px;
background: var(--surface-solid);
padding: 8px 11px;
min-width: 112px;
flex: 1 1 130px;
## }
## .seg-chip.bad {
border-color: var(--err);
background: var(--err-bg);
## }
## .seg-chip.legacy {
border-color: var(--warn);
background: var(--warn-bg);
## }
.seg-chip[data-seg="listing"] { border-top-color: var(--seg-1); }
.seg-chip[data-seg="nic"] { border-top-color: var(--seg-2); }
.seg-chip[data-seg="roc"] { border-top-color: var(--seg-3); }
.seg-chip[data-seg="year"] { border-top-color: var(--seg-4); }
.seg-chip[data-seg="companyClass"] { border-top-color: var(--seg-5); }
.seg-chip[data-seg="regNo"] { border-top-color: var(--seg-6); }
## .seg-val {
font-family: var(--mono);
font-size: 1rem;
font-weight: 700;
color: var(--text);
## }
## .seg-name {
font-size: 0.7rem;
font-weight: 600;
text-transform: uppercase;
letter-spacing: 0.03em;
color: var(--muted);
margin-top: 2px;
## }
## .seg-desc {
font-size: 0.78rem;
color: var(--text-secondary);
margin-top: 3px;
## }
## .msg-list {
margin: 0;
padding-left: 18px;
font-size: 0.84rem;
## }
.msg-list li { margin-bottom: 4px; }
.msg-list li.err { color: var(--err); }
.msg-list li.warn { color: var(--warn); }
.msg-list li.note { color: var(--text-secondary); }
## /* === EMPTY STATE & PAGINATION === */
## .empty-state {
padding: 46px 20px;
text-align: center;
color: var(--muted);
## }
.empty-state h2 {
margin: 0 0 6px;
font-size: 1.08rem;
color: var(--text);
## }

.empty-state p {
margin: 0 auto 16px;
font-size: 0.9rem;
max-width: 48ch;
## }
## .pagination {
padding: 12px 18px;
border-top: 1px solid var(--border);
display: flex;
justify-content: space-between;
align-items: center;
flex-wrap: wrap;
gap: 10px;
font-size: 0.82rem;
color: var(--muted);
## }
## .page-jump {
display: inline-flex;
align-items: center;
gap: 6px;
## }
## .page-jump-input {
width: 64px;
padding: 5px 7px;
border: 1px solid var(--border-strong);
border-radius: 7px;
background: var(--surface-solid);
color: var(--text);
font-family: var(--mono);
font-size: 0.81rem;
font-variant-numeric: tabular-nums;
## }
footer {
max-width: 1240px;
margin: 0 auto;
padding: 0 24px 36px;
color: var(--muted);
font-size: 0.8rem;
line-height: 1.6;
## }
footer strong { color: var(--text-secondary); }
.hidden { display: none !important; }
## /* === RESPONSIVE === */
## @media (max-width: 1024px) {
## .kpi-grid {
grid-template-columns: repeat(4, minmax(0, 1fr));
## }
## .topnav {
display: none;
## }
## }
## @media (max-width: 980px) {
## .hero-section {
padding: 32px 20px 26px;
## }
## .hero-inner {
grid-template-columns: 1fr;
gap: 24px;
## }
## .orb-stage {
width: 196px;
height: 196px;
## }
## .decoder-split,
## .decoder-split.guide-open {
display: flex;
flex-direction: column;
gap: 0;
## }
## .decoder-split.guide-open {

gap: 16px;
## }
## .guide-slot {
display: none;
transform: translateY(12px);
## }
## .decoder-split.guide-open .guide-slot {
display: block;
transform: translateY(0);
## }
## .guide-seg-list {
grid-template-columns: 1fr;
## }
## }
## @media (max-width: 768px) {
.topbar-inner { padding: 11px 14px; }
## .badge-quiet,
.brand-sub { display: none; }
.container { padding: 0 12px 48px; }
.hero-section { padding: 24px 14px 22px; }
.card-body { padding: 14px; }
## .kpi-grid {
grid-template-columns: repeat(2, minmax(0, 1fr));
gap: 8px;
## }
.kpi-grid .kpi:first-child { grid-column: 1 / -1; }
.kpi { padding: 11px 12px; }
.kpi-value { font-size: 1.3rem; }
.results-toolbar { padding: 12px 14px; }
#searchInput { flex: 1 1 100%; max-width: none; margin-right: 0; }
.id-cell { white-space: normal; word-break: break-all; }
.table-wrap { overflow-x: visible; }
table, tbody { display: block; width: 100%; }
thead { display: none; }
tbody tr.data-row {
display: block;
border: 1px solid var(--border);
border-radius: 11px;
margin: 10px 12px;
padding: 10px 12px;
background: var(--surface-solid);
## }
tbody tr.data-row td {
display: flex;
justify-content: space-between;
align-items: flex-start;
gap: 12px;
padding: 5px 0;
border-bottom: 1px dashed var(--border);
text-align: right;
## }
tbody tr.data-row td:last-child { border-bottom: none; }
tbody tr.data-row td::before {
content: attr(data-label);
font-size: 0.72rem;
font-weight: 700;
text-transform: uppercase;
letter-spacing: 0.04em;
color: var(--muted);
text-align: left;
flex-shrink: 0;
## }
tr.detail-row {
display: block;
margin: -6px 12px 12px;
## }
tr.detail-row td {
display: block;
border: 1px solid var(--border-strong);
border-top: 0;
border-radius: 0 0 11px 11px;
## }
.detail-panel { padding: 12px; }
## }
## /* === PRINT === */
@media print {

body { background: #fff; color: #000; }
## .bg-atmosphere,
## .topbar,
## .hero-section,
## .workspace-top-bar,
## .decoder-split,
## .results-toolbar,
## .pagination,
## .no-print,
## .row-chevron,
.sort-ind { display: none !important; }
.container { max-width: none; padding: 0; }
.card { box-shadow: none; border: 1px solid #cbd5e1; overflow: visible !important; background: #fff; }
.table-wrap { overflow: visible !important; }
## .print-only {
display: block !important;
padding: 8px 12px;
border-bottom: 1px solid #cbd5e1;
font-size: 0.78rem;
color: #334155;
## }
.kpi-grid { grid-template-columns: repeat(7, 1fr); gap: 6px; }
.kpi { border: 1px solid #cbd5e1; padding: 6px 8px; background: #fff; box-shadow: none; }
.kpi-value { font-size: 1.05rem; }
table { display: table !important; width: 100% !important; font-size: 0.78rem; }
thead { display: table-header-group !important; }
tbody { display: table-row-group !important; }
tbody tr.data-row {
display: table-row !important;
margin: 0 !important;
padding: 0 !important;
border: 0 !important;
page-break-inside: avoid;
## }
tbody tr.data-row td {
display: table-cell !important;
text-align: left !important;
padding: 6px 8px !important;
border-bottom: 1px solid #cbd5e1 !important;
## }
tbody tr.data-row td::before { display: none !important; }
tr.detail-row { display: table-row !important; margin: 0 !important; page-break-inside: avoid; }
tr.detail-row td { display: table-cell !important; border: 1px solid #cbd5e1 !important; }
.row-toggle, .sort-btn { padding: 0; margin: 0; color: #000; }
## }
- js/main.js
import {
## CURRENT_YEAR,
## AUTO_DECODE_LIMIT,
## MAX_INPUT_LINES,
## CHUNK_SIZE,
## PAGE_SIZE,
## DELIMITER_LABELS,
## SAMPLE_INPUT
} from "./constants.js";
import {
countPhysicalLines,
parseCsvRecords,
detectDelimiter,
detectCsvStructure
} from "./csv-parser.js";
import { parseRow } from "./validator.js";
import { downloadCsv, buildErrorsTsv } from "./exporters.js";
const GUIDE_DEMOS = {
## "cin-listed": {
code: "L17110MH1973PLC019786",
summary: "A CIN (Corporate Identity Number) is a 21-character code issued by India’s MCA to every registered com
segments: [
{ value: "L", pos: "Pos 1", title: "Listing Status", color: "var(--seg-1)", desc: "L = Listed on a stock excha
{ value: "17110", pos: "Pos 2–6", title: "NIC Industry Code", color: "var(--seg-2)", desc: "5-digit economic a
{ value: "MH", pos: "Pos 7–8", title: "State / ROC", color: "var(--seg-3)", desc: "Jurisdiction code: MH = Mah
{ value: "1973", pos: "Pos 9–12", title: "Incorporation Year", color: "var(--seg-4)", desc: `4-digit year regi
{ value: "PLC", pos: "Pos 13–15", title: "Company Class", color: "var(--seg-5)", desc: "PLC = Public Limited,
{ value: "019786", pos: "Pos 16–21", title: "Serial Number", color: "var(--seg-6)", desc: "6-digit sequential
## ]
## },

## "cin-split": {
code: "U62011UW2026PTC000001",
summary: "Effective 16 Feb 2026 (S.O. 4850(E)), MCA added five split ROC codes: DC (Delhi-II), UW (UP-II, Noida)
segments: [
{ value: "U", pos: "Pos 1", title: "Listing Status", color: "var(--seg-1)", desc: "U = Unlisted company (share
{ value: "62011", pos: "Pos 2–6", title: "NIC Industry Code", color: "var(--seg-2)", desc: "Custom software de
{ value: "UW", pos: "Pos 7–8", title: "2026 Split ROC", color: "var(--seg-3)", desc: "UW = Uttar Pradesh (ROC
{ value: "2026", pos: "Pos 9–12", title: "Incorporation Year", color: "var(--seg-4)", desc: "4-digit incorpora
{ value: "PTC", pos: "Pos 13–15", title: "Company Class", color: "var(--seg-5)", desc: "PTC = Private Limited
{ value: "000001", pos: "Pos 16–21", title: "Serial Number", color: "var(--seg-6)", desc: "6-digit sequential
## ]
## },
## "llpin": {
code: "AAA-1234",
summary: "An LLPIN (Limited Liability Partnership Identification Number) is a sequential 7-character alphanumeri
segments: [
{ value: "AAA", pos: "Pos 1–3", title: "Letter Prefix", color: "var(--seg-1)", desc: "3 uppercase letters assi
{ value: "-", pos: "Separator", title: "Optional Hyphen", color: "var(--seg-3)", desc: "Optional on paste—inpu
{ value: "1234", pos: "Pos 4–7", title: "Sequential Digits", color: "var(--seg-4)", desc: "4-digit serial numb
## ]
## },
## "fcrn": {
code: "F01234",
summary: "An FCRN identifies a foreign company operating a place of business in India. The decoder treats it as
segments: [
{ value: "F", pos: "Pos 1", title: "Foreign Marker", color: "var(--seg-5)", desc: "Leading letter F flags a Fo
{ value: "01234", pos: "Digits", title: "Serial Number", color: "var(--seg-6)", desc: "Typically 5 digits (dec
## ]
## }
## };
const state = {
allRows: [],
summary: { total: 0, valid: 0, validUnique: 0, validDuplicates: 0, warnings: 0, invalid: 0, companies: 0, llps: 0,
filter: "all",
hideDuplicates: false,
search: "",
sortKey: "lineNo",
sortDir: "asc",
page: 1,
expandedIds: new Set(),
runId: 0,
debounceTimer: null,
lastDecodedText: "",
isOutdated: false,
skippedOverLimit: 0,
isDecoding: false,
isPrinting: false,
copyFeedbackTimer: null,
copyErrFeedbackTimer: null,
guideDemoTimer: null,
guideOpen: false,
guideTab: "cin-listed",
guideActiveSeg: 0,
csvMeta: null,
parseCache: { raw: null, result: null }
## };
const els = {
themeBtn: document.getElementById("themeBtn"),
navGuideBtn: document.getElementById("navGuideBtn"),
heroGuideBtn: document.getElementById("heroGuideBtn"),
heroOrbBtn: document.getElementById("heroOrbBtn"),
heroStartBtn: document.getElementById("heroStartBtn"),
decoderWorkspace: document.getElementById("decoderWorkspace"),
decoderSplit: document.getElementById("decoderSplit"),
guideToggleBtn: document.getElementById("guideToggleBtn"),
guideToggleLabel: document.getElementById("guideToggleLabel"),
guideSlot: document.getElementById("guideSlot"),
guideCloseBtn: document.getElementById("guideCloseBtn"),
guideTabs: document.getElementById("guideTabs"),
guidePanelBody: document.getElementById("guidePanelBody"),
guideTryDemoBtn: document.getElementById("guideTryDemoBtn"),
batchInput: document.getElementById("batchInput"),
dropZone: document.getElementById("dropZone"),
lineMeta: document.getElementById("lineMeta"),
decodeBtn: document.getElementById("decodeBtn"),
decodeNowBtn: document.getElementById("decodeNowBtn"),
outdatedDecodeBtn: document.getElementById("outdatedDecodeBtn"),

sampleBtn: document.getElementById("sampleBtn"),
emptySampleBtn: document.getElementById("emptySampleBtn"),
pasteBtn: document.getElementById("pasteBtn"),
uploadBtn: document.getElementById("uploadBtn"),
fileInput: document.getElementById("fileInput"),
clearBtn: document.getElementById("clearBtn"),
largeInputBanner: document.getElementById("largeInputBanner"),
largeInputText: document.getElementById("largeInputText"),
csvNoticeBanner: document.getElementById("csvNoticeBanner"),
csvNoticeText: document.getElementById("csvNoticeText"),
outdatedBanner: document.getElementById("outdatedBanner"),
outdatedBannerText: document.getElementById("outdatedBannerText"),
progressWrap: document.getElementById("progressWrap"),
progressFill: document.getElementById("progressFill"),
progressLabel: document.getElementById("progressLabel"),
kpiStrip: document.getElementById("kpiStrip"),
kpiTotal: document.getElementById("kpiTotal"),
kpiValid: document.getElementById("kpiValid"),
kpiWarnings: document.getElementById("kpiWarnings"),
kpiInvalid: document.getElementById("kpiInvalid"),
kpiCompanies: document.getElementById("kpiCompanies"),
kpiLlps: document.getElementById("kpiLlps"),
kpiUnknown: document.getElementById("kpiUnknown"),
resultsToolbar: document.getElementById("resultsToolbar"),
filterPills: document.getElementById("filterPills"),
hideDupToggle: document.getElementById("hideDupToggle"),
searchInput: document.getElementById("searchInput"),
copyValidBtn: document.getElementById("copyValidBtn"),
copyErrorsBtn: document.getElementById("copyErrorsBtn"),
copyHint: document.getElementById("copyHint"),
filterLiveStatus: document.getElementById("filterLiveStatus"),
exportCsvBtn: document.getElementById("exportCsvBtn"),
printBtn: document.getElementById("printBtn"),
printMeta: document.getElementById("printMeta"),
emptyState: document.getElementById("emptyState"),
noMatchesState: document.getElementById("noMatchesState"),
resetFiltersBtn: document.getElementById("resetFiltersBtn"),
tableWrap: document.getElementById("tableWrap"),
resultsBody: document.getElementById("resultsBody"),
paginationBar: document.getElementById("paginationBar"),
pageInfo: document.getElementById("pageInfo"),
prevPageBtn: document.getElementById("prevPageBtn"),
pageJumpInput: document.getElementById("pageJumpInput"),
pageJumpBtn: document.getElementById("pageJumpBtn"),
nextPageBtn: document.getElementById("nextPageBtn")
## };
function el(tag, attrs = {}, children = []) {
const node = document.createElement(tag);
for (const [k, v] of Object.entries(attrs)) {
if (v === null || v === undefined) continue;
if (k === "className") node.className = v;
else if (k === "text") node.textContent = v;
else node.setAttribute(k, v);
## }
for (const c of children) {
if (c) node.appendChild(c);
## }
return node;
## }
## // === THEME ===
function applyTheme(mode) {
document.documentElement.setAttribute("data-theme", mode);
els.themeBtn.textContent = mode === "dark" ? "Light mode" : "Dark mode";
## }
const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
applyTheme(prefersDark ? "dark" : "light");
els.themeBtn.addEventListener("click", () => {
applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
## });
## // === INTERACTIVE CIN & LLPIN GUIDE ===
function renderGuidePanel() {
const demo = GUIDE_DEMOS[state.guideTab] || GUIDE_DEMOS["cin-listed"];
els.guideTabs.querySelectorAll(".guide-tab").forEach((tab) => {
const active = tab.dataset.demo === state.guideTab;
tab.classList.toggle("active", active);

tab.setAttribute("aria-selected", String(active));
## });
const strip = el("div", { className: "guide-demo-strip" });
const list = el("div", { className: "guide-seg-list" });
function setActiveSegment(idx) {
state.guideActiveSeg = idx;
strip.querySelectorAll(".guide-char-btn").forEach((b, i) => {
b.classList.toggle("active", i === idx);
b.setAttribute("aria-pressed", String(i === idx));
## });
list.querySelectorAll(".guide-seg-item").forEach((card, i) => {
card.classList.toggle("active", i === idx);
## });
## }
demo.segments.forEach((seg, idx) => {
const charBtn = el("button", {
type: "button",
className: `guide-char-btn${idx === state.guideActiveSeg ? " active" : ""}`,
style: `--seg-color:${seg.color};`,
"aria-pressed": String(idx === state.guideActiveSeg)
## }, [
el("span", { className: "gc-code", text: seg.value }),
el("span", { className: "gc-pos", text: seg.pos })
## ]);
charBtn.addEventListener("click", () => setActiveSegment(idx));
charBtn.addEventListener("mouseenter", () => setActiveSegment(idx));
charBtn.addEventListener("focus", () => setActiveSegment(idx));
strip.appendChild(charBtn);
const segCard = el("div", {
className: `guide-seg-item${idx === state.guideActiveSeg ? " active" : ""}`,
style: `--seg-color:${seg.color};`
## }, [
el("div", { className: "guide-seg-item-head" }, [
el("span", { className: "guide-seg-item-title", text: seg.title }),
el("span", { className: "guide-seg-item-val", text: seg.value })
## ]),
el("p", { className: "guide-seg-item-desc", text: seg.desc })
## ]);
segCard.addEventListener("click", () => setActiveSegment(idx));
segCard.addEventListener("mouseenter", () => setActiveSegment(idx));
list.appendChild(segCard);
## });
els.guidePanelBody.replaceChildren(
el("p", { className: "guide-summary", text: demo.summary }),
strip,
list
## );
## }
function setGuideOpen(open, { scrollIntoView = false, focusClose = false, returnFocus = false } = {}) {
state.guideOpen = open;
els.decoderSplit.classList.toggle("guide-open", open);
els.guideToggleBtn.setAttribute("aria-expanded", String(open));
els.guideToggleBtn.classList.toggle("active", open);
els.guideToggleLabel.textContent = open
? "Hide CIN & LLPIN Guide"
: "What is a CIN & LLPIN?";
els.guideSlot.setAttribute("aria-hidden", String(!open));
if (open) {
els.guideSlot.removeAttribute("inert");
renderGuidePanel();
if (scrollIntoView) {
els.decoderWorkspace.scrollIntoView({ behavior: "smooth", block: "start" });
## }
if (focusClose) {
setTimeout(() => els.guideCloseBtn.focus({ preventScroll: true }), 120);
## }
} else {
els.guideSlot.setAttribute("inert", "");
if (returnFocus) els.guideToggleBtn.focus();
## }

## }
els.guideToggleBtn.addEventListener("click", () => {
setGuideOpen(!state.guideOpen);
## });
els.guideCloseBtn.addEventListener("click", () => {
setGuideOpen(false, { returnFocus: true });
## });
[els.navGuideBtn, els.heroGuideBtn, els.heroOrbBtn].forEach((btn) => {
btn.addEventListener("click", () => {
setGuideOpen(true, { scrollIntoView: true, focusClose: true });
## });
## });
els.heroStartBtn.addEventListener("click", (e) => {
e.preventDefault();
els.decoderWorkspace.scrollIntoView({ behavior: "smooth", block: "start" });
setTimeout(() => els.batchInput.focus({ preventScroll: true }), 320);
## });
els.guideTabs.addEventListener("click", (e) => {
const tab = e.target.closest(".guide-tab");
if (!tab) return;
state.guideTab = tab.dataset.demo;
state.guideActiveSeg = 0;
renderGuidePanel();
## });
els.guideTryDemoBtn.addEventListener("click", () => {
const demo = GUIDE_DEMOS[state.guideTab] || GUIDE_DEMOS["cin-listed"];
els.batchInput.value = demo.code;
runDecode();
if (state.guideDemoTimer) clearTimeout(state.guideDemoTimer);
els.guideTryDemoBtn.textContent = "Decoded below!";
state.guideDemoTimer = setTimeout(() => {
els.guideDemoTimer = null;
els.guideTryDemoBtn.textContent = "Try Demo in Decoder";
## }, 1500);
## });
document.addEventListener("keydown", (e) => {
if (e.key === "Escape" && state.guideOpen) {
setGuideOpen(false, { returnFocus: true });
## }
## });
## // === DECODER PIPELINE ===
function parseInputCached(rawText) {
if (state.parseCache.raw === rawText && state.parseCache.result) {
return state.parseCache.result;
## }
const delimiter = detectDelimiter(rawText);
const parsed = parseCsvRecords(rawText, delimiter);
const hasMultiline = parsed.records.some((r) => r.endLineNo > r.lineNo);
const result = {
## ...parsed,
hasMultiline,
physicalLineCount: countPhysicalLines(rawText)
## };
state.parseCache = { raw: rawText, result };
return result;
## }
function syncFilterButtons() {
els.filterPills.querySelectorAll(".pill-btn").forEach((btn) => {
const isActive = btn.dataset.filter === state.filter;
btn.classList.toggle("active", isActive);
btn.setAttribute("aria-pressed", String(isActive));
## });
els.kpiStrip.querySelectorAll(".kpi-btn").forEach((btn) => {
const isActive = btn.dataset.filter === state.filter;
btn.classList.toggle("active", isActive);
btn.setAttribute("aria-pressed", String(isActive));
## });
## }
function syncSortHeaders() {
document.querySelectorAll("thead th.sortable").forEach((th) => {
const key = th.dataset.sort;
const ind = th.querySelector(".sort-ind");
if (key === state.sortKey) {
th.setAttribute("aria-sort", state.sortDir === "asc" ? "ascending" : "descending");
if (ind) ind.textContent = state.sortDir === "asc" ? "↑" : "↓";

} else {
th.setAttribute("aria-sort", "none");
if (ind) ind.textContent = "↕";
## }
## });
## }
function announceFilterStatus(count) {
const filterLabel = state.filter === "all" ? "All" : state.filter;
const dupPart = state.hideDuplicates ? ", hiding duplicates" : "";
const queryPart = state.search.trim() ? ` matching "${state.search.trim()}"` : "";
els.filterLiveStatus.textContent =
`Showing ${count.toLocaleString()} ${count === 1 ? "row" : "rows"} for filter ${filterLabel}${dupPart}${queryPar
## }
function getErrorRowsForCopy() {
return state.allRows.filter((r) => r.status === "Invalid" && (!state.hideDuplicates || !r.isDuplicate));
## }
function syncActionButtons() {
const s = state.summary;
const locked = state.isOutdated || state.isDecoding || state.allRows.length === 0;
const hasUniqueValid = s.validUnique > 0;
const errorRows = getErrorRowsForCopy();
els.decodeBtn.disabled = state.isDecoding;
els.decodeNowBtn.disabled = state.isDecoding;
els.outdatedDecodeBtn.disabled = state.isDecoding;
els.copyValidBtn.disabled = locked || !hasUniqueValid;
els.copyErrorsBtn.disabled = locked || errorRows.length === 0;
els.exportCsvBtn.disabled = locked;
els.printBtn.disabled = locked;
if (!state.copyFeedbackTimer) {
els.copyValidBtn.textContent = state.allRows.length > 0
? `Copy Unique Valid (${s.validUnique.toLocaleString()})`
: "Copy Unique Valid";
## }
if (!state.copyErrFeedbackTimer) {
els.copyErrorsBtn.textContent = state.allRows.length > 0
? `Copy Errors (${errorRows.length.toLocaleString()})`
: "Copy Errors";
## }
els.copyValidBtn.setAttribute(
## "aria-label",
`Copy ${s.validUnique.toLocaleString()} unique valid identifiers (excludes duplicates, warnings, and invalid row
## );
els.copyErrorsBtn.setAttribute(
## "aria-label",
`Copy ${errorRows.length.toLocaleString()} invalid rows with line numbers and error reasons`
## );
if (state.allRows.length > 0) {
const dupScope = state.hideDuplicates ? " (duplicates hidden)" : "";
els.copyHint.textContent =
`Copy Unique Valid copies ${s.validUnique.toLocaleString()} Valid ${s.validUnique === 1 ? "ID" : "IDs"} only —
} else {
els.copyHint.textContent = "";
## }
els.kpiStrip.classList.toggle("outdated", state.isOutdated);
els.tableWrap.classList.toggle("outdated", state.isOutdated);
if (state.isOutdated && state.allRows.length > 0) {
els.outdatedBannerText.textContent =
`Outdated results — showing the previous decoded batch (${s.total.toLocaleString()} row${s.total === 1 ? "" :
els.outdatedBanner.classList.remove("hidden");
} else {
els.outdatedBanner.classList.add("hidden");
## }
## }
function updateLineMeta() {
const parsed = parseInputCached(els.batchInput.value);
const recordCount = parsed.records.length;
const differsFromDecoded = els.batchInput.value !== state.lastDecodedText;
const isLarge = recordCount > AUTO_DECODE_LIMIT;

const headerRows = !differsFromDecoded
? (state.csvMeta?.skipHeader ? 1 : 0)
: (isLarge && detectCsvStructure(parsed.records, parsed.delimiter, parsed.unclosedQuote).skipHeader ? 1 : 0);
const dataRowCount = Math.max(0, recordCount - headerRows);
const isOverLimit = dataRowCount > MAX_INPUT_LINES;
const unit = parsed.hasMultiline ? (recordCount === 1 ? "record" : "records") : (recordCount === 1 ? "line" : "lin
const dataUnit = dataRowCount === 1 ? "data row" : "data rows";
const countLabel = headerRows > 0
? `${dataRowCount.toLocaleString()} ${dataUnit}`
: `${recordCount.toLocaleString()} ${unit}`;
if (parsed.hasMultiline && recordCount > 0) {
els.lineMeta.textContent = headerRows > 0
? `${dataRowCount.toLocaleString()} ${dataUnit} (1 header, ${parsed.physicalLineCount.toLocaleString()} lines)
: `${recordCount.toLocaleString()} ${unit} (${parsed.physicalLineCount.toLocaleString()} lines)`;
} else {
els.lineMeta.textContent = headerRows > 0
? `${dataRowCount.toLocaleString()} ${dataUnit} (${recordCount.toLocaleString()} lines)`
: `${recordCount.toLocaleString()} ${unit}`;
## }
if (isOverLimit) {
const skipped = dataRowCount - MAX_INPUT_LINES;
els.largeInputBanner.className = "banner warn";
if (differsFromDecoded) {
els.largeInputText.textContent =
`Large input (${countLabel}${headerRows > 0 ? ", header skipped" : ""}). Auto-decode pauses above ${AUTO_DEC
els.decodeNowBtn.classList.remove("hidden");
} else {
const processedLabel = headerRows > 0
? `${MAX_INPUT_LINES.toLocaleString()} data rows (header skipped)`
: `${MAX_INPUT_LINES.toLocaleString()} ${unit}`;
els.largeInputText.textContent =
`Limit reached — processed the first ${processedLabel} and skipped ${state.skippedOverLimit.toLocaleString()
els.decodeNowBtn.classList.add("hidden");
## }
els.largeInputBanner.classList.remove("hidden");
} else if (isLarge) {
if (differsFromDecoded) {
els.largeInputBanner.className = "banner warn";
els.largeInputText.textContent =
`Large input (${countLabel}${headerRows > 0 ? ", header skipped" : ""}). Auto-decode pauses above ${AUTO_DEC
els.decodeNowBtn.classList.remove("hidden");
} else {
els.largeInputBanner.className = "banner";
els.largeInputText.textContent = headerRows > 0
? `Decoded ${countLabel} (header skipped; auto-decode stays paused above ${AUTO_DECODE_LIMIT.toLocaleString(
: `Decoded ${countLabel} (auto-decode stays paused above ${AUTO_DECODE_LIMIT.toLocaleString()} lines).`;
els.decodeNowBtn.classList.add("hidden");
## }
els.largeInputBanner.classList.remove("hidden");
} else {
els.largeInputBanner.classList.add("hidden");
## }
return parsed;
## }
function updateCsvNotice(meta) {
if (!meta || (!meta.isMultiCol && !meta.skipHeader && !meta.unclosedQuote)) {
els.csvNoticeBanner.classList.add("hidden");
return;
## }
const parts = [];
if (meta.isMultiCol) {
const formatLabel = DELIMITER_LABELS[meta.delimiter] || "CSV";
const colLabel = meta.headerName
? `column ${meta.targetCol + 1} ("${meta.headerName}")`
: `column ${meta.targetCol + 1}`;
parts.push(`Detected ${formatLabel} input — reading identifiers from ${colLabel}.`);
## }
if (meta.skipHeader) {
const hdr = meta.skippedHeaderLabel ? `"${meta.skippedHeaderLabel}"` : "line 1";
parts.push(
meta.inferredHeader
? `Skipped unrecognised header row (${hdr}) because later rows contain identifiers.`
: `Skipped header row (${hdr}).`
## );

## }
if (meta.unclosedQuote) {
parts.push("Warning: unclosed quotation mark detected — check quoted fields.");
## }
els.csvNoticeBanner.className = meta.unclosedQuote ? "banner warn" : "banner";
els.csvNoticeText.textContent = parts.join(" ");
els.csvNoticeBanner.classList.remove("hidden");
## }
function handleInputChange() {
if (state.debounceTimer) {
clearTimeout(state.debounceTimer);
state.debounceTimer = null;
## }
const parsed = updateLineMeta();
if (parsed.records.length > AUTO_DECODE_LIMIT) {
state.isOutdated = state.allRows.length > 0 && els.batchInput.value !== state.lastDecodedText;
syncActionButtons();
} else {
state.isOutdated = false;
syncActionButtons();
state.debounceTimer = setTimeout(runDecode, 220);
## }
## }
function computeSummary(rows) {
const s = {
total: rows.length,
valid: 0,
validUnique: 0,
validDuplicates: 0,
warnings: 0,
invalid: 0,
companies: 0,
llps: 0,
unknown: 0,
duplicates: 0
## };
for (const r of rows) {
if (r.status === "Valid") {
s.valid += 1;
if (r.isDuplicate) s.validDuplicates += 1;
else s.validUnique += 1;
} else if (r.status === "Warning") {
s.warnings += 1;
} else {
s.invalid += 1;
## }
if (r.entityType === "Company" || r.entityType === "Foreign Company") s.companies += 1;
else if (r.entityType === "LLP") s.llps += 1;
else s.unknown += 1;
if (r.isDuplicate) s.duplicates += 1;
## }
return s;
## }
async function runDecode() {
if (state.debounceTimer) {
clearTimeout(state.debounceTimer);
state.debounceTimer = null;
## }
const myRun = ++state.runId;
const inputSnapshot = els.batchInput.value;
const parsed = parseInputCached(inputSnapshot);
const allRecords = parsed.records;
state.expandedIds.clear();
state.page = 1;
if (allRecords.length === 0) {
state.allRows = [];
state.summary = computeSummary([]);
state.lastDecodedText = "";
state.isOutdated = false;
state.skippedOverLimit = 0;
state.isDecoding = false;
state.csvMeta = null;

els.progressWrap.classList.add("hidden");
updateLineMeta();
updateCsvNotice(null);
renderAll();
return;
## }
const csvMeta = detectCsvStructure(allRecords, parsed.delimiter, parsed.unclosedQuote);
const headerOffset = csvMeta.skipHeader ? 1 : 0;
const limit = MAX_INPUT_LINES + headerOffset;
const records = allRecords.slice(0, limit);
const skippedOverLimit = allRecords.length - records.length;
const dataRowCount = Math.max(0, records.length - headerOffset);
state.isDecoding = true;
syncActionButtons();
state.csvMeta = csvMeta;
updateCsvNotice(csvMeta);
const rows = [];
const seen = new Map();
const showProgress = dataRowCount > CHUNK_SIZE;
const progressSuffix = csvMeta.skipHeader
? ` data ${dataRowCount === 1 ? "row" : "rows"} (header skipped)...`
## : "...";
if (showProgress) {
els.progressWrap.classList.remove("hidden");
els.progressFill.style.width = "0%";
els.progressLabel.textContent = `Decoding 0 / ${dataRowCount.toLocaleString()}${progressSuffix}`;
## }
for (let i = 0; i < records.length; i += CHUNK_SIZE) {
if (myRun !== state.runId) return;
const end = Math.min(i + CHUNK_SIZE, records.length);
for (let j = i; j < end; j++) {
if (j === 0 && csvMeta.skipHeader) continue;
const item = records[j];
const cellValue = item.cells[csvMeta.targetCol] ?? "";
const row = parseRow(cellValue, item.lineNo, csvMeta.targetCol);
if (row.normalized !== "") {
if (seen.has(row.normalized)) {
row.isDuplicate = true;
row.duplicateOf = seen.get(row.normalized);
row.notes.push(`Duplicate of line ${row.duplicateOf}.`);
} else {
seen.set(row.normalized, row.lineNo);
## }
## }
rows.push(row);
## }
if (showProgress) {
const pct = Math.round((rows.length / dataRowCount) * 100);
els.progressFill.style.width = `${pct}%`;
els.progressLabel.textContent = `Decoding ${rows.length.toLocaleString()} / ${dataRowCount.toLocaleString()}${
await new Promise((resolve) => setTimeout(resolve, 0));
## }
## }
if (myRun !== state.runId) return;
state.allRows = rows;
state.summary = computeSummary(rows);
state.lastDecodedText = inputSnapshot;
state.skippedOverLimit = skippedOverLimit;
state.isOutdated = els.batchInput.value !== state.lastDecodedText;
state.isDecoding = false;
els.progressWrap.classList.add("hidden");
updateLineMeta();
renderAll();
## }
function getFilteredRows() {
const q = state.search.trim().toLowerCase();
const filtered = state.allRows.filter((r) => {

if (state.hideDuplicates && r.isDuplicate) return false;
if (state.filter === "Valid" && r.status !== "Valid") return false;
if (state.filter === "Warning" && r.status !== "Warning") return false;
if (state.filter === "Invalid" && r.status !== "Invalid") return false;
if (state.filter === "Company" && r.entityType !== "Company" && r.entityType !== "Foreign Company") return false
if (state.filter === "LLP" && r.entityType !== "LLP") return false;
if (state.filter === "Unknown" && r.entityType !== "Unknown") return false;
if (state.filter === "Duplicate" && !r.isDuplicate) return false;
if (!q) return true;
const haystack = [
r.raw, r.normalized, r.entityType, r.status, r.listed, r.state,
r.year, r.companyType, r.nic, r.regNo,
## ...r.errors, ...r.warnings, ...r.notes
].join(" ").toLowerCase();
return haystack.includes(q);
## });
const dir = state.sortDir === "asc" ? 1 : -1;
const key = state.sortKey;
filtered.sort((a, b) => {
const av = a[key];
const bv = b[key];
if (key === "lineNo") return (av - bv) * dir;
if (key === "year") {
const an = /^\d{4}$/.test(av) ? Number(av) : -1;
const bn = /^\d{4}$/.test(bv) ? Number(bv) : -1;
return (an - bn) * dir;
## }
return String(av).localeCompare(String(bv)) * dir;
## });
return filtered;
## }
function buildDetailRow(r) {
const children = [];
if (r.segments.length > 0) {
const segGrid = el("div", { className: "seg-grid" });
for (const s of r.segments) {
const cls = `seg-chip${!s.ok ? " bad" : s.legacy ? " legacy" : ""}`;
segGrid.appendChild(
el("div", { className: cls, "data-seg": s.key }, [
el("div", { className: "seg-val", text: s.value }),
el("div", { className: "seg-name", text: s.name }),
el("div", { className: "seg-desc", text: s.desc })
## ])
## );
## }
children.push(segGrid);
## }
if (r.errors.length > 0 || r.warnings.length > 0 || r.notes.length > 0) {
const ul = el("ul", { className: "msg-list" });
for (const m of r.errors) ul.appendChild(el("li", { className: "err", text: `Error: ${m}` }));
for (const m of r.warnings) ul.appendChild(el("li", { className: "warn", text: `Warning: ${m}` }));
for (const m of r.notes) ul.appendChild(el("li", { className: "note", text: m }));
children.push(ul);
} else {
children.push(el("div", { style: "font-size:0.84rem;color:var(--ok);", text: "All format checks passed." }));
## }
return el("tr", { id: `detail-${r.id}`, className: "detail-row" }, [
el("td", { colspan: "8" }, [
el("div", {
className: "detail-panel",
role: "region",
"aria-label": `Segment details for line ${r.lineNo}${r.normalized ? `: ${r.normalized}` : ""}`
}, children)
## ])
## ]);
## }
function toggleRowExpand(rowId, restoreFocus) {
if (state.expandedIds.has(rowId)) state.expandedIds.delete(rowId);
else state.expandedIds.add(rowId);
renderAll({ focusRowId: restoreFocus ? rowId : null });
## }

function renderRowsIntoBody(rows) {
els.resultsBody.replaceChildren();
for (const r of rows) {
const isExpanded = state.expandedIds.has(r.id);
const toggleLabel = `${isExpanded ? "Collapse" : "Expand"} details for line ${r.lineNo}${r.normalized ? `: ${r.n
const toggleBtn = el("button", {
type: "button",
className: "row-toggle",
## "data-row-toggle": String(r.id),
"aria-expanded": String(isExpanded),
"aria-controls": isExpanded ? `detail-${r.id}` : null,
"aria-label": toggleLabel
## }, [
el("span", { className: "row-chevron", "aria-hidden": "true", text: "▸" }),
el("span", { text: String(r.lineNo) })
## ]);
toggleBtn.addEventListener("click", (e) => {
e.stopPropagation();
toggleRowExpand(r.id, true);
## });
const idContainer = [el("div", { text: r.normalized || "—" })];
if (r.raw && r.raw.toUpperCase() !== r.normalized) {
idContainer.push(el("div", { className: "id-sub", text: `Input: ${r.raw}` }));
## }
const statusChildren = [
el("span", { className: `status-pill ${r.status.toLowerCase()}`, text: r.status })
## ];
if (r.isDuplicate) {
statusChildren.push(el("span", { className: "status-pill dup", text: `Dup #${r.duplicateOf}` }));
## }
if (r.errors.length > 0) {
statusChildren.push(el("div", { className: "issue-text err", text: r.errors[0] }));
} else if (r.warnings.length > 0) {
statusChildren.push(el("div", { className: "issue-text warn", text: r.warnings[0] }));
## }
const tr = el("tr", { className: `data-row${isExpanded ? " expanded" : ""}` }, [
el("td", { "data-label": "#", className: "mono" }, [toggleBtn]),
el("td", { "data-label": "Identifier", className: "id-cell" }, idContainer),
el("td", { "data-label": "Status" }, statusChildren),
el("td", { "data-label": "Entity" }, [
el("span", {
className: `entity-tag${r.entityType === "Unknown" ? " unknown" : ""}`,
text: r.entityType
## })
## ]),
el("td", { "data-label": "Listed", text: r.listed }),
el("td", { "data-label": "State / ROC", text: r.state }),
el("td", { "data-label": "Year", className: "mono", text: r.year }),
el("td", { "data-label": "Company Type", text: r.companyType })
## ]);
tr.addEventListener("click", () => {
const selection = window.getSelection ? String(window.getSelection()) : "";
if (selection.trim().length > 0) return;
toggleRowExpand(r.id, false);
## });
els.resultsBody.appendChild(tr);
if (isExpanded) {
els.resultsBody.appendChild(buildDetailRow(r));
## }
## }
## }
function renderAll({ focusRowId = null, announce = false } = {}) {
state.isPrinting = false;
const s = state.summary;
const hasRows = state.allRows.length > 0;
els.kpiStrip.classList.toggle("hidden", !hasRows);
els.resultsToolbar.classList.toggle("hidden", !hasRows);
els.emptyState.classList.toggle("hidden", hasRows);
els.kpiTotal.textContent = s.total.toLocaleString();

els.kpiValid.textContent = s.valid.toLocaleString();
els.kpiWarnings.textContent = s.warnings.toLocaleString();
els.kpiInvalid.textContent = s.invalid.toLocaleString();
els.kpiCompanies.textContent = s.companies.toLocaleString();
els.kpiLlps.textContent = s.llps.toLocaleString();
els.kpiUnknown.textContent = s.unknown.toLocaleString();
syncFilterButtons();
syncSortHeaders();
if (!hasRows) {
els.noMatchesState.classList.add("hidden");
els.tableWrap.classList.add("hidden");
els.paginationBar.classList.add("hidden");
els.printMeta.textContent = "";
els.filterLiveStatus.textContent = "";
syncActionButtons();
return;
## }
const filtered = getFilteredRows();
const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
if (state.page > totalPages) state.page = totalPages;
if (announce) announceFilterStatus(filtered.length);
if (filtered.length === 0) {
els.noMatchesState.classList.remove("hidden");
els.tableWrap.classList.add("hidden");
els.paginationBar.classList.add("hidden");
syncActionButtons();
return;
## }
els.noMatchesState.classList.add("hidden");
els.tableWrap.classList.remove("hidden");
const start = (state.page - 1) * PAGE_SIZE;
const pageRows = filtered.slice(start, start + PAGE_SIZE);
renderRowsIntoBody(pageRows);
if (focusRowId !== null) {
const targetBtn = els.resultsBody.querySelector(`[data-row-toggle="${focusRowId}"]`);
if (targetBtn) targetBtn.focus();
## }
if (filtered.length > PAGE_SIZE) {
els.paginationBar.classList.remove("hidden");
els.pageInfo.textContent = `Showing ${(start + 1).toLocaleString()}–${Math.min(start + PAGE_SIZE, filtered.lengt
els.prevPageBtn.disabled = state.page <= 1;
els.nextPageBtn.disabled = state.page >= totalPages;
els.pageJumpInput.max = String(totalPages);
els.pageJumpInput.value = String(state.page);
} else {
els.paginationBar.classList.add("hidden");
## }
syncActionButtons();
## }
function enterPrintMode() {
if (state.isPrinting || state.allRows.length === 0) return;
state.isPrinting = true;
const filtered = getFilteredRows();
const filterLabel = state.filter === "all" ? "All" : state.filter;
const dupPart = state.hideDuplicates ? " · Duplicates hidden" : "";
const searchPart = state.search.trim() ? ` · Search: "${state.search.trim()}"` : "";
const skipPart = state.skippedOverLimit > 0
? ` · Skipped ${state.skippedOverLimit.toLocaleString()} over ${MAX_INPUT_LINES.toLocaleString()}-line limit`
## : "";
const stalePart = state.isOutdated ? " · OUTDATED RESULTS" : "";
els.printMeta.textContent =
`Printed view: all ${filtered.length.toLocaleString()} matching ${filtered.length === 1 ? "row" : "rows"} (Filte
if (filtered.length > 0) {
renderRowsIntoBody(filtered);
## }
## }
function exitPrintMode() {

if (!state.isPrinting) return;
state.isPrinting = false;
renderAll();
## }
function setFilter(nextFilter) {
state.filter = nextFilter;
if (nextFilter === "Duplicate" && state.hideDuplicates) {
state.hideDuplicates = false;
els.hideDupToggle.checked = false;
## }
state.page = 1;
syncFilterButtons();
renderAll({ announce: true });
## }
function jumpToPage() {
const filtered = getFilteredRows();
const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
const requested = parseInt(els.pageJumpInput.value, 10);
if (!Number.isFinite(requested)) {
els.pageJumpInput.value = String(state.page);
return;
## }
state.page = Math.min(totalPages, Math.max(1, requested));
renderAll({ announce: true });
## }
function loadSample() {
els.batchInput.value = SAMPLE_INPUT;
runDecode();
## }
async function handleFile(file) {
if (!file) return;
const text = await file.text();
els.batchInput.value = text;
handleInputChange();
## }
## // === EVENTS ===
window.addEventListener("beforeprint", enterPrintMode);
window.addEventListener("afterprint", exitPrintMode);
els.batchInput.addEventListener("input", handleInputChange);
els.decodeBtn.addEventListener("click", runDecode);
els.decodeNowBtn.addEventListener("click", runDecode);
els.outdatedDecodeBtn.addEventListener("click", runDecode);
els.sampleBtn.addEventListener("click", loadSample);
els.emptySampleBtn.addEventListener("click", loadSample);
els.pasteBtn.addEventListener("click", async () => {
try {
const text = await navigator.clipboard.readText();
els.batchInput.value = text;
handleInputChange();
} catch {
els.batchInput.focus();
## }
## });
els.uploadBtn.addEventListener("click", () => els.fileInput.click());
els.clearBtn.addEventListener("click", () => {
els.batchInput.value = "";
state.filter = "all";
state.hideDuplicates = false;
els.hideDupToggle.checked = false;
state.search = "";
els.searchInput.value = "";
syncFilterButtons();
runDecode();
els.batchInput.focus();
## });
els.fileInput.addEventListener("change", async (e) => {
const file = e.target.files?.[0];
await handleFile(file);
els.fileInput.value = "";

## });
["dragenter", "dragover"].forEach((evt) => {
els.dropZone.addEventListener(evt, (e) => {
e.preventDefault();
els.dropZone.classList.add("dragover");
## });
## });
["dragleave", "drop"].forEach((evt) => {
els.dropZone.addEventListener(evt, (e) => {
e.preventDefault();
els.dropZone.classList.remove("dragover");
## });
## });
els.dropZone.addEventListener("drop", async (e) => {
const file = e.dataTransfer?.files?.[0];
if (file) await handleFile(file);
## });
els.kpiStrip.addEventListener("click", (e) => {
const btn = e.target.closest(".kpi-btn");
if (!btn) return;
setFilter(btn.dataset.filter);
## });
els.filterPills.addEventListener("click", (e) => {
const btn = e.target.closest(".pill-btn");
if (!btn) return;
setFilter(btn.dataset.filter);
## });
els.hideDupToggle.addEventListener("change", () => {
state.hideDuplicates = els.hideDupToggle.checked;
if (state.hideDuplicates && state.filter === "Duplicate") {
state.filter = "all";
## }
state.page = 1;
syncFilterButtons();
renderAll({ announce: true });
## });
els.searchInput.addEventListener("input", () => {
state.search = els.searchInput.value;
state.page = 1;
renderAll({ announce: true });
## });
els.resetFiltersBtn.addEventListener("click", () => {
state.filter = "all";
state.hideDuplicates = false;
els.hideDupToggle.checked = false;
state.search = "";
els.searchInput.value = "";
state.page = 1;
syncFilterButtons();
renderAll({ announce: true });
## });
document.querySelectorAll(".sort-btn").forEach((btn) => {
btn.addEventListener("click", () => {
const key = btn.dataset.sort;
const label = btn.dataset.label || key;
if (state.sortKey === key) state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
else { state.sortKey = key; state.sortDir = "asc"; }
renderAll();
els.filterLiveStatus.textContent =
`Sorted by ${label}, ${state.sortDir === "asc" ? "ascending" : "descending"}.`;
## });
## });
els.prevPageBtn.addEventListener("click", () => {
if (state.page > 1) { state.page -= 1; renderAll(); }
## });
els.nextPageBtn.addEventListener("click", () => {
state.page += 1;
renderAll();
## });

els.pageJumpBtn.addEventListener("click", jumpToPage);
els.pageJumpInput.addEventListener("keydown", (e) => {
if (e.key === "Enter") {
e.preventDefault();
jumpToPage();
## }
## });
els.copyValidBtn.addEventListener("click", async () => {
if (state.isOutdated || state.isDecoding) return;
const validIds = state.allRows
.filter((r) => r.status === "Valid" && !r.isDuplicate)
.map((r) => r.normalized);
if (validIds.length === 0) return;
if (state.copyFeedbackTimer) {
clearTimeout(state.copyFeedbackTimer);
state.copyFeedbackTimer = null;
## }
try {
await navigator.clipboard.writeText(validIds.join("\n"));
els.copyValidBtn.textContent = `Copied ${validIds.length.toLocaleString()} unique`;
els.filterLiveStatus.textContent =
`Copied ${validIds.length.toLocaleString()} unique valid identifiers to clipboard.`;
} catch {
els.copyValidBtn.textContent = "Copy failed";
els.filterLiveStatus.textContent = "Clipboard copy was blocked by the browser.";
## }
state.copyFeedbackTimer = setTimeout(() => {
state.copyFeedbackTimer = null;
syncActionButtons();
## }, 1500);
## });
els.copyErrorsBtn.addEventListener("click", async () => {
if (state.isOutdated || state.isDecoding) return;
const errorRows = getErrorRowsForCopy();
if (errorRows.length === 0) return;
if (state.copyErrFeedbackTimer) {
clearTimeout(state.copyErrFeedbackTimer);
state.copyErrFeedbackTimer = null;
## }
try {
await navigator.clipboard.writeText(buildErrorsTsv(errorRows));
els.copyErrorsBtn.textContent = `Copied ${errorRows.length.toLocaleString()} errors`;
els.filterLiveStatus.textContent =
`Copied ${errorRows.length.toLocaleString()} invalid rows with line numbers and error reasons to clipboard.`;
} catch {
els.copyErrorsBtn.textContent = "Copy failed";
els.filterLiveStatus.textContent = "Clipboard copy was blocked by the browser.";
## }
state.copyErrFeedbackTimer = setTimeout(() => {
state.copyErrFeedbackTimer = null;
syncActionButtons();
## }, 1500);
## });
els.exportCsvBtn.addEventListener("click", () => {
if (state.allRows.length === 0 || state.isOutdated || state.isDecoding) return;
downloadCsv(getFilteredRows());
## });
els.printBtn.addEventListener("click", () => {
if (state.isOutdated || state.isDecoding || state.allRows.length === 0) return;
enterPrintMode();
window.print();
## });
## Test Locally & Push
- Open index.html through Live Server (or python -m http.server 8000 / npx serve .) and hard-refresh (Ctrl+Shift+R).
- Test both Light mode and Dark mode, click the glowing Explore Anatomy orb in the hero, toggle What is a CIN & LLPIN? directly
above the paste box, switch tabs (CIN (Listed), CIN (2026 Split), LLPIN, FCRN), hover/click segments, and hit Try Demo in

## Decoder.
- Verify responsive stacking at 375px width and multi-page Ctrl+P print preview (confirming the hero, orb, and guide stay hidden on print).
- Once satisfied, push to redeploy on Vercel:
git add index.html styles.css js/main.js
git commit -m "Modernize glass UI with hero orb and interactive CIN/LLPIN split guide"
git push origin main
Let me know if you want the hero toned tighter so more of the paste box shows above the fold on smaller laptop screens, or if you want any
tweaks to the orb or guide colors after you preview it!
User prompt: one problem is when we close the anatomy box the cin box extend to the last you can see that in the screenshort
Response: The screenshot shows the classic CSS Grid 0fr collapse bug: when you close the anatomy guide, #guideSlot shrinks to 0px wide,
but its rendered content stays in the layout (visibility: hidden still reserves space). All of that hidden text wraps down to about one
character per line, making the invisible right column thousands of pixels tall—and align-items: stretch pulls the CIN paste card down to
match it.
You only need to update styles.css (no changes to index.html or any JS files).
Fix in styles.css
- Replace the existing .decoder-split and .guide-slot blocks with this:
## /* === SHRINK-LEFT SPLIT LAYOUT === */
## .decoder-split {
display: grid;
grid-template-columns: minmax(0, 1fr) minmax(0, 0fr);
gap: 0;
align-items: start;
margin-bottom: 18px;
transition: grid-template-columns 0.4s cubic-bezier(0.22, 1, 0.36, 1),
gap 0.4s cubic-bezier(0.22, 1, 0.36, 1);
## }
## .decoder-split.guide-open {
grid-template-columns: minmax(0, 1.04fr) minmax(0, 0.96fr);
gap: 18px;
## }
## .decoder-split > .input-card {
margin-bottom: 0;
min-width: 0;
## }
## .guide-slot {
min-width: 0;
max-height: 0;
overflow: hidden;
opacity: 0;
transform: translateX(22px);
pointer-events: none;
visibility: hidden;
transition: opacity 0.22s ease,
transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
max-height 0.35s cubic-bezier(0.22, 1, 0.36, 1),
visibility 0s linear 0.35s;
## }
## .decoder-split.guide-open .guide-slot {
max-height: 1200px;
opacity: 1;
transform: translateX(0);
pointer-events: auto;
visibility: visible;
transition: opacity 0.28s ease 0.06s,
transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
max-height 0.45s cubic-bezier(0.22, 1, 0.36, 1),
visibility 0s linear 0s;
## }
- Replace the existing .guide-card block (removing height: 100%; and adding min-width: 400px; so the text doesn't squish into 1-
letter columns while sliding closed):
## .guide-card {
margin-bottom: 0;
display: flex;

flex-direction: column;
padding: 18px 20px;
min-width: 400px;
## }
- Inside @media (max-width: 980px), replace the .guide-slot / .decoder-split.guide-open .guide-slot lines and add .guide-
card { min-width: 0; } so mobile and tablet stacking aren't clipped:
## .guide-slot {
display: none;
max-height: none;
transform: translateY(12px);
## }
## .decoder-split.guide-open .guide-slot {
display: block;
max-height: none;
transform: translateY(0);
## }
## .guide-card {
min-width: 0;
## }
Why this fixes it
align-items: start keeps the CIN paste box at its natural height instead of stretching vertically to match the guide column.
max-height: 0 collapses the closed guide column vertically so no empty gap stays between the paste box and the results card below.
min-width: 400px on .guide-card (inside overflow: hidden .guide-slot) stops the text inside from wrapping vertically during the
close animation, while resetting to min-width: 0 below 980px keeps mobile clean.
Verify and push
Hard-refresh on Live Server (Ctrl+Shift+R), open What is a CIN & LLPIN?, switch through a tab or two, then close it with × or Esc—the paste
box should slide back to full width at its normal height with the results card sitting right underneath it. Once it looks right:
git add styles.css
git commit -m "Fix paste card vertical stretch when anatomy guide closes"
git push origin main
User prompt: now this is happining
Response: Switching .decoder-split to align-items: start fixed the tall closed state, but while the anatomy guide is open it stops the two
cards from matching heights—so the paste box ends much higher than the guide and leaves empty space underneath it.
You can fix both states at once by stretching the cards only when .guide-open is active on desktop, and letting the textarea expand to fill that
matching height. Only styles.css needs this change.
Drop-In Fix for styles.css
Paste this block right before /* === PRINT === */ in styles.css:
/* Equal-height cards only while the anatomy guide is open on desktop */
## @media (min-width: 981px) {
## .decoder-split.guide-open {
align-items: stretch;
## }
## .decoder-split.guide-open > .input-card {
display: flex;
flex-direction: column;
## }
## .decoder-split.guide-open > .input-card > .card-body {
flex: 1 1 auto;
display: flex;
flex-direction: column;
## }
## .decoder-split.guide-open .textarea-wrap {
flex: 1 1 auto;
display: flex;
flex-direction: column;
## }
.decoder-split.guide-open #batchInput {
flex: 1 1 auto;
min-height: 188px;

max-height: none;
## }
## .decoder-split.guide-open .guide-card {
height: 100%;
## }
## }
(Because this lives inside @media (min-width: 981px), tablet and mobile stacking below 980px stay unchanged.)
## What This Gives You
Guide open (desktop): Both cards align along the top and bottom edges, and the paste textarea grows cleanly to fill the left card—so
more pasted CINs stay visible instead of showing blank space below the card.
Shorter guide tabs (LLPIN / FCRN): height: 100% on .decoder-split.guide-open .guide-card keeps the guide card matched to the
paste box if the left side is taller, with Try Demo in Decoder anchored to the bottom.
Guide closed: .guide-open is removed, so align-items snaps back to start, #batchInput returns to its compact min-height:
188px; max-height: 360px;, and the .guide-slot max-height: 0 collapse keeps the card from stretching vertically.
## Quick Check & Push
- Save styles.css and hard-refresh over Live Server (Ctrl+Shift+R). Verification: With What is a CIN & LLPIN? open, both cards align
flush at the bottom with no dead gap under the paste card; switching to the FCRN tab keeps both edges even.
- Close the guide using × or Esc. Verification: The paste box smoothly widens back to full width at its normal compact height, with the KPI
row tucked right underneath it.
- Push the update:
git add styles.css
git commit -m "Match paste card and anatomy guide heights while open"
git push origin main
User prompt: commiting all three give comit message for each
Response: Here are separate commit messages matched to your repo's imperative style for the three modified files shown in Source Control
(index.html, styles.css, and js/main.js):
index.html
Add hero section, atmospheric backdrop, and anatomy guide markup
styles.css
Style glass UI, hero orb, and split-screen guide with equal heights
js/main.js
Add interactive CIN/LLPIN anatomy guide logic and demo loader
Terminal Commands (Commit Separately, Push Once)
Running git push once after all three commits keeps Vercel from deploying a partial intermediate state:
git add index.html
git commit -m "Add hero section, atmospheric backdrop, and anatomy guide markup"
git add styles.css
git commit -m "Style glass UI, hero orb, and split-screen guide with equal heights"
git add js/main.js
git commit -m "Add interactive CIN/LLPIN anatomy guide logic and demo loader"
git push origin main
Before staging styles.css, you might glance at the 1 indicator next to 1, M in VS Code just in case an extension or linter is flagging a notice or
change hunk. Also note that if you kept any extra local edits inside js/main.js (like the lineMeta header label or shortened Copy Errors
hint), you can mention that in the commit body or leave it under the message above.
