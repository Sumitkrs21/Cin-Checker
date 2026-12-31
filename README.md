# CIN & LLPIN Batch Decoder — FileSure

**Live Demo:** [cin-checker-six-mauve.vercel.app](https://cin-checker-six-mauve.vercel.app)

A zero-dependency, modular web utility (plain HTML, CSS, and native ES modules) designed for chartered accountants, corporate lawyers, and business owners to validate and decode batches of Indian **Corporate Identity Numbers (CIN)** and **Limited Liability Partnership Identification Numbers (LLPIN)** locally in the browser.

> **Important:** This tool validates **identifier syntax and embedded MCA code rules only**. It runs entirely client-side with no backend requests, so it does not confirm whether an entity is currently `Active`, `Struck Off`, or filing on time. Always verify live corporate status, directors, and charges on [mca.gov.in](https://www.mca.gov.in/) (*MCA Services → FO Services → Find CIN / Master Data Services*).

---

## Features

- **Zero-dependency, modular architecture:** Clean separation across `index.html`, `styles.css`, and five native ES modules under `js/` with no framework, bundler, CDN dependencies, or outbound network calls—sensitive client spreadsheets stay on the user's device.
- **Batch validation & decoding:** Handles single-column pastes, drag-and-drop uploads (`.csv`, `.txt`, `.tsv`), and multi-column delimited files with automatic delimiter detection (`,`, `\t`, `;`).
- **Per-position error diagnostics:** Flags exact 1-based failing positions, offending characters, and common lookalike substitutions (`O`/`Q`/`D` → `0`, `I`/`L` → `1`, `Z` → `2`, `S` → `5`, `B` → `8`) for 21-character near-CIN strings starting with `L` or `U`.
- **Up-to-date ROC & company class tables:** Covers the five MCA split ROC codes notified effective **16 February 2026** under **S.O. 4850(E)**, legacy ROC warnings (`OR`, `TG`, `UR`), and all 12 domestic company class codes.
- **Safe exports & clipboard actions:**
  - **Copy Unique Valid (N):** Copies unique `Valid` IDs only, explicitly excluding valid duplicates, warnings, and invalid rows with an on-screen reconciliation note.
  - **Copy Errors (N):** Copies invalid rows as `lineNo<TAB>input<TAB>errors`, strips embedded tabs/newlines, neutralizes leading formula characters (`=`, `+`, `-`, `@`), and respects the **Hide duplicates** toggle.
  - **Export CSV:** Exports all filtered rows with RFC 4180 quoting, formula-injection neutralization (`=`, `+`, `-`, `@`, `\t`, `\r`), and a UTF-8 BOM (`\uFEFF`) for Excel compatibility.
  - **Print:** Expands to print **all filtered rows across every page** in a repeating-header table (even from narrow mobile viewports), then restores the paginated view after print preview closes.
- **Scale safeguards:** Auto-decodes up to **2,500** rows (`220 ms` debounce), pauses auto-decode above `2,500` rows while dimming stale results and locking copy/export/print until **Decode List** is clicked, processes chunks of `400` rows with a progress bar, and caps decoding at **25,000 data rows** (excluding any skipped header row) while reporting how many extra records were skipped.
- **Responsive & keyboard-accessible UI:** Stacked desktop results toolbar keeps filter pills, search + action buttons (matched heights), and the reconciliation note on three clean rows; below `768px`, the table switches to stacked cards; light/dark theme follows system preference with a manual toggle; clickable KPI cards sync with filter pills (`aria-pressed`, `aria-controls`); and Upload, column sorting (`aria-sort`), and row expansion (`aria-expanded`, focus retention, `role="region"` drawers) operate via native `<button>` controls with `aria-live="polite"` status announcements.

---

## Project Structure

```text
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
```

**Module import graph (one-way, no circular imports):**
`constants.js` → `validator.js` → `csv-parser.js` → `main.js`, with `exporters.js` → `main.js`.

---

## Identifier Formats & Rules

### Entity Classification Precedence

Each trimmed input (after optional prefix stripping) is classified in order:

1. **LLP (`LLPIN`):** Matches `/^[A-Z]{3}-?\d{4}$/` (hyphen standardized on output, e.g., `AAA1234` → `AAA-1234`).
2. **Foreign Company (`FCRN`):** Matches `/^F\d{3,10}$/` and is flagged as **Warning** rather than `Invalid` (standard MCA FCRNs are typically `F` followed by 5 digits; counted under the **Companies** KPI so totals reconcile).
3. **Company (`CIN` or near-CIN):** Matches either the strict 21-character CIN skeleton or a 21-character string starting with `L` or `U`, triggering full segment breakdown and per-position error reporting.
4. **Unknown:** Everything else (empty cells, wrong length, `10`-char PAN, `15`-char GSTIN, or 21-character strings not starting with `L`/`U`).

### 21-Character CIN Breakdown

| Position | Length | Rule | Decoded Meaning |
|---|---|---|---|
| `1` | 1 letter | `L` or `U` | Listing status (`Listed` or `Unlisted`) |
| `2–6` | 5 digits | Numeric NIC code | Industry code (8 common codes mapped explicitly; others show `Division XX`) |
| `7–8` | 2 letters | MCA State/ROC code | Registrar of Companies jurisdiction (see below) |
| `9–12` | 4 digits | `1850` to system year | Year of incorporation (`new Date().getFullYear()`) |
| `13–15` | 3 letters | Company class code | Legal class (see below) |
| `16–21` | 6 digits | Numeric serial | Sequential ROC registration number |

### ROC / State Codes & February 2026 Splits

- **Feb 2026 split ROC codes (S.O. 4850(E), effective 16 Feb 2026):** `DC` (Delhi-II), `UW` (UP-II, Noida), `MR` (Mumbai-II, Navi Mumbai), `ME` (Nagpur), and `WR` (Kolkata-II).
- **Sub-state & newer/older pairs:** `PN` (Pune), `TZ` (Coimbatore), `LH` (Ladakh), `OD`/`OR` (Odisha), `TS`/`TG` (Telangana), `UT`/`UR` (Uttarakhand).
- **Legacy code warnings:** `OR`, `TG`, and `UR` produce explicit explanations inside `row.warnings` recommending `OD`, `TS`, and `UT` for newer filings.

### Company Class Codes

`PTC` (Private Limited), `PLC` (Public Limited), `OPC` (One Person Company), `NPL` (Section 8 Not-for-Profit), `FTC` (Foreign Subsidiary — Private), `FLC` (Foreign Subsidiary — Public), `GOI` (Central Govt Company), `SGC` (State Govt Company), `GAP` (Public Guarantee), `GAT` (Private Guarantee), `ULL` (Public Unlimited), `ULT` (Private Unlimited).

Pairing `L` (Listed) with a private/OPC class (`PTC`, `OPC`, `FTC`, `GAT`, `ULT`) emits a cross-field **Warning**.

### Prefix Stripping

Leading labels matching `CIN:`, `LLPIN -`, `FCRN:`, `ID:`, or `=` (with `:`, `=`, `-`, `–`, `—`, or whitespace) are stripped prior to validation and duplicate tracking, while preserving the raw input underneath and noting the stripped prefix in the row drawer.

---

## Architecture & Key Design Decisions

| Area | Decision | Why It Matters |
|---|---|---|
| **CSV / TSV / Semicolon Parser** | Quote-aware RFC 4180 state-machine record parser (`parseCsvRecords`) + sample-based delimiter detector (`detectDelimiter`) | Preserves embedded newlines and commas inside quoted fields, keeps true 1-based starting `lineNo` for `Dup #N` references, strips UTF-8 BOM, and warns on unclosed quotes |
| **Header & Column Detection** | Punctuation/parenthetical stripping + 3-tier priority (`score-3 header` > `actual ID matches in first 200 data rows` > `score-2/1 header`) + `HEADER_VOCAB` check | Recognizes `"CIN (21 chars)"`, `"COMPANY CIN"`, and `"Entity, CIN"`; lets real CIN columns override ambiguous `"REG NO"` columns holding invoice IDs; prevents data rows like `"No ID"`, `"No Name"`, or `"ID not found"` from being skipped as headers |
| **DOM & Clipboard Safety** | All dynamic DOM built with `document.createElement` + `textContent` (`el()` helper); CSV/TSV formula neutralization | Avoids `innerHTML` injection from untrusted CSV cells and protects Excel/Sheets users from formula execution on exported or copied cells |
| **Large-Batch Performance** | Parse result caching, `400`-row chunked async decoding, `50`-row pagination with page jump, and header-excluded `25,000`-row cap | Keeps the browser responsive on large pastes without dropping a valid data row to a CSV header or silently serving stale exports |
| **Duplicate Tracking** | Normalized `Map` across case, whitespace, prefixes, and LLPIN hyphenation; skips empty cells | Flags duplicates accurately without treating multiple missing CSV cells as duplicates of each other |

---

## Iterative Review & Steering Log

Built and refined across targeted review passes without redesigning the core UI:

1. **Core bug fixes:** Replaced hardcoded `2026` with dynamic `new Date().getFullYear()` (and dynamic next-year sample), added explicit warning reasons for legacy ROC codes (`OR`, `TG`, `UR`), and switched junk strings like `SHORT123` from `Company` to `Unknown`.
2. **Input & CSV hardening:** Upgraded from first-column `.split(",")` to quote-aware multiline CSV parsing with `,`/`\t`/`;` detection, spaced/punctuated/parenthetical header matching, data-column priority over score-2 `REG NO` headers, and the `> 2,500`-line outdated-results lock.
3. **Print, accessibility & clarity:** Added `beforeprint`/`afterprint` rendering for all filtered rows, native keyboard row-toggle buttons with `aria-expanded` / `aria-controls` / focus restoration, `role="group"` + `aria-pressed` filter pills, `aria-live` status updates, and `Copy Unique Valid (N)` reconciliation copy.
4. **Regression restoration & safety:** Restored `CIN:`, `LLPIN -`, `FCRN:`, `ID:`, and `=` prefix stripping; restored near-CIN per-position errors and segment chips; restored clickable KPI filters, `Hide duplicates`, `Copy Errors`, page jump, UTF-8 CSV BOM, `FCRN` as Warning, and keyboard Upload/sort buttons; added TSV formula/tab/newline sanitization and `HEADER_VOCAB` word-level checks (excluding `NO`); updated the `25,000`-row cap, banners, and progress bar to report data rows excluding any skipped header.
5. **Modular refactor & toolbar polish:** Split the single-file build into `index.html`, `styles.css`, and five ES modules under `js/`, and stacked `.results-toolbar` into clean rows so the search input and all four action buttons align on desktop.

---

## Running Locally

Because the app uses native ES modules (`<script type="module">`), browsers generally block imports when `index.html` is opened directly via `file://` due to CORS rules. Serve the folder over local HTTP instead:

- **VS Code Live Server:** Install the **Live Server** extension, right-click `index.html`, and choose **Open with Live Server** (opens at `http://127.0.0.1:5500/index.html`).
- **Python:**
  ```bash
  python -m http.server 8000
  ```
- **Node.js:**
  ```bash
  npx serve .
  ```

Open the printed `http://localhost:...` URL, paste CINs/LLPINs one per line, click **Load Sample**, or upload/drop a `.csv`, `.txt`, or `.tsv` file. Click any row (or press `Enter`/`Space` on its `#` toggle button) to inspect the 6 decoded segments, errors, warnings, and notes.

### Manual Verification Cases

- **Sample batch (`Load Sample`):** `14` lines decoded — **Total** `14`, **Valid** `6`, **Warnings** `5`, **Invalid** `3`, **Companies** `11`, **LLPs** `2`, **Unknown** `1`, with `Copy Unique Valid (5)` and `Copy Errors (3)`.
- **Header + 25,000 rows (`Name,CIN` + 25,000 data rows):** Header `"CIN"` skipped from column 2; **Total** `25,000`, `0` skipped, banner reads `Decoded 25,000 data rows (header skipped; auto-decode stays paused above 2,500 lines).`
- **Header + 25,001 rows:** Pre-decode banner reports `25,001 data rows, header skipped` and `skip 1`; post-decode **Total** is `25,000` with `skipped 1`.
- **Header false-positive guards:** `Acme,No ID`, `Acme,No Name`, and `Acme,ID not found` (line 1 followed by a valid CIN on line 2) are retained as Invalid `Unknown` rows (`NOID`, `NONAME`, and `NOTFOUND` with `ID` prefix stripped), while `Client Name,MCA Ref` and `Client Name,CIN No` skip line 1 cleanly.
- **Responsive layout (`375 × 667`):** Tested a 60-row mixed batch (`Total 60`, `Valid 35`, `Warnings 15`, `Invalid 10`, `Companies 40`, `LLPs 10`, `Unknown 10`) with no horizontal overflow and no DevTools console errors observed.

*(Automated unit/E2E tests are not bundled yet; a final manual check is recommended for multi-page `Ctrl+P` print preview, scrolled mobile cards/drawer, and pasting `Copy Errors` output into Excel or Google Sheets.)*

---

## Known Limitations & Potential Next Steps

- **No live MCA registry lookup:** Format validation only. To display live `Active`/`Struck Off` status and directors in production, add a server-side proxy calling an authorized MCA API or the `data.gov.in` RoC-wise Company Master Data dataset so API keys remain server-side.
- **Partial NIC lookup table:** `KNOWN_NIC` maps 8 common codes (`62011`, `62013`, `72900`, `74999`, `64200`, `46900`, `47110`, `85110`); other valid 5-digit codes display their division prefix only.
- **Conservative header vocabulary:** Unusual unrecognised headers containing words outside `HEADER_VOCAB` or ending in `No` (e.g., `"MCA Ref No"`) stay as one Invalid row rather than risking silently dropping a real entity.
- **Minor visual & feature gaps:** 21-character CINs can wrap mid-code in narrow desktop viewports due to `word-break: break-all` on `.id-cell`; also not included in this build are a manual CSV column override dropdown, `localStorage` persistence for the dark/light toggle, a per-row copy button, and automated unit/E2E tests.

---

## Author

**Sumit Kumar** — [GitHub (@Sumitkrs21)](https://github.com/Sumitkrs21) · [Repository](https://github.com/Sumitkrs21/Cin-Checker)