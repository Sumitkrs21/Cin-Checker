import {
  CURRENT_YEAR,
  AUTO_DECODE_LIMIT,
  MAX_INPUT_LINES,
  CHUNK_SIZE,
  PAGE_SIZE,
  DELIMITER_LABELS,
  SAMPLE_INPUT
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
  "cin-listed": {
    code: "L17110MH1973PLC019786",
    summary: "A CIN (Corporate Identity Number) is a 21-character code issued by India’s MCA to every registered company. Click or hover any part below to decode it.",
    segments: [
      { value: "L", pos: "Pos 1", title: "Listing Status", color: "var(--seg-1)", desc: "L = Listed on a stock exchange; U = Unlisted." },
      { value: "17110", pos: "Pos 2–6", title: "NIC Industry Code", color: "var(--seg-2)", desc: "5-digit economic activity code (Division 17 here; confirm exact label on MCA)." },
      { value: "MH", pos: "Pos 7–8", title: "State / ROC", color: "var(--seg-3)", desc: "Jurisdiction code: MH = Maharashtra (ROC Mumbai-I)." },
      { value: "1973", pos: "Pos 9–12", title: "Incorporation Year", color: "var(--seg-4)", desc: `4-digit year registered (valid range 1850–${CURRENT_YEAR}).` },
      { value: "PLC", pos: "Pos 13–15", title: "Company Class", color: "var(--seg-5)", desc: "PLC = Public Limited, PTC = Private, OPC = One Person, NPL = Section 8." },
      { value: "019786", pos: "Pos 16–21", title: "Serial Number", color: "var(--seg-6)", desc: "6-digit sequential registration number assigned by that ROC." }
    ]
  },
  "cin-split": {
    code: "U62011UW2026PTC000001",
    summary: "Effective 16 Feb 2026 (S.O. 4850(E)), MCA added five split ROC codes: DC (Delhi-II), UW (UP-II, Noida), MR (Mumbai-II), ME (Nagpur), and WR (Kolkata-II).",
    segments: [
      { value: "U", pos: "Pos 1", title: "Listing Status", color: "var(--seg-1)", desc: "U = Unlisted company (shares not traded publicly)." },
      { value: "62011", pos: "Pos 2–6", title: "NIC Industry Code", color: "var(--seg-2)", desc: "Custom software development (NIC-2008)." },
      { value: "UW", pos: "Pos 7–8", title: "2026 Split ROC", color: "var(--seg-3)", desc: "UW = Uttar Pradesh (ROC UP-II, Noida), split code effective 16 Feb 2026." },
      { value: "2026", pos: "Pos 9–12", title: "Incorporation Year", color: "var(--seg-4)", desc: "4-digit incorporation year." },
      { value: "PTC", pos: "Pos 13–15", title: "Company Class", color: "var(--seg-5)", desc: "PTC = Private Limited Company (generally cannot be Listed)." },
      { value: "000001", pos: "Pos 16–21", title: "Serial Number", color: "var(--seg-6)", desc: "6-digit sequential ROC registration serial." }
    ]
  },
  "llpin": {
    code: "AAA-1234",
    summary: "An LLPIN (Limited Liability Partnership Identification Number) is a sequential 7-character alphanumeric code—it does not encode state, year, listing, or industry.",
    segments: [
      { value: "AAA", pos: "Pos 1–3", title: "Letter Prefix", color: "var(--seg-1)", desc: "3 uppercase letters assigned sequentially across India." },
      { value: "-", pos: "Separator", title: "Optional Hyphen", color: "var(--seg-3)", desc: "Optional on paste—inputs like AAA1234 normalize automatically to AAA-1234." },
      { value: "1234", pos: "Pos 4–7", title: "Sequential Digits", color: "var(--seg-4)", desc: "4-digit serial number (0001–9999 per prefix)." }
    ]
  },
  "fcrn": {
    code: "F01234",
    summary: "An FCRN identifies a foreign company operating a place of business in India. The decoder treats it as a Warning rather than Invalid because it isn’t a domestic CIN or LLPIN.",
    segments: [
      { value: "F", pos: "Pos 1", title: "Foreign Marker", color: "var(--seg-5)", desc: "Leading letter F flags a Foreign Company Registration Number." },
      { value: "01234", pos: "Digits", title: "Serial Number", color: "var(--seg-6)", desc: "Typically 5 digits (decoder recognizes F followed by 3–10 digits)." }
    ]
  }
};

const state = {
  allRows: [],
  summary: { total: 0, valid: 0, validUnique: 0, validDuplicates: 0, warnings: 0, invalid: 0, companies: 0, llps: 0, unknown: 0, duplicates: 0 },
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
};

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
};

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined) continue;
    if (k === "className") node.className = v;
    else if (k === "text") node.textContent = v;
    else node.setAttribute(k, v);
  }
  for (const c of children) {
    if (c) node.appendChild(c);
  }
  return node;
}

// === THEME ===
function applyTheme(mode) {
  document.documentElement.setAttribute("data-theme", mode);
  els.themeBtn.textContent = mode === "dark" ? "Light mode" : "Dark mode";
}
const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
applyTheme(prefersDark ? "dark" : "light");
els.themeBtn.addEventListener("click", () => {
  applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
});

// === INTERACTIVE CIN & LLPIN GUIDE ===
function renderGuidePanel() {
  const demo = GUIDE_DEMOS[state.guideTab] || GUIDE_DEMOS["cin-listed"];

  els.guideTabs.querySelectorAll(".guide-tab").forEach((tab) => {
    const active = tab.dataset.demo === state.guideTab;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });

  const strip = el("div", { className: "guide-demo-strip" });
  const list = el("div", { className: "guide-seg-list" });

  function setActiveSegment(idx) {
    state.guideActiveSeg = idx;
    strip.querySelectorAll(".guide-char-btn").forEach((b, i) => {
      b.classList.toggle("active", i === idx);
      b.setAttribute("aria-pressed", String(i === idx));
    });
    list.querySelectorAll(".guide-seg-item").forEach((card, i) => {
      card.classList.toggle("active", i === idx);
    });
  }

  demo.segments.forEach((seg, idx) => {
    const charBtn = el("button", {
      type: "button",
      className: `guide-char-btn${idx === state.guideActiveSeg ? " active" : ""}`,
      style: `--seg-color:${seg.color};`,
      "aria-pressed": String(idx === state.guideActiveSeg)
    }, [
      el("span", { className: "gc-code", text: seg.value }),
      el("span", { className: "gc-pos", text: seg.pos })
    ]);

    charBtn.addEventListener("click", () => setActiveSegment(idx));
    charBtn.addEventListener("mouseenter", () => setActiveSegment(idx));
    charBtn.addEventListener("focus", () => setActiveSegment(idx));
    strip.appendChild(charBtn);

    const segCard = el("div", {
      className: `guide-seg-item${idx === state.guideActiveSeg ? " active" : ""}`,
      style: `--seg-color:${seg.color};`
    }, [
      el("div", { className: "guide-seg-item-head" }, [
        el("span", { className: "guide-seg-item-title", text: seg.title }),
        el("span", { className: "guide-seg-item-val", text: seg.value })
      ]),
      el("p", { className: "guide-seg-item-desc", text: seg.desc })
    ]);

    segCard.addEventListener("click", () => setActiveSegment(idx));
    segCard.addEventListener("mouseenter", () => setActiveSegment(idx));
    list.appendChild(segCard);
  });

  els.guidePanelBody.replaceChildren(
    el("p", { className: "guide-summary", text: demo.summary }),
    strip,
    list
  );
}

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
    }
    if (focusClose) {
      setTimeout(() => els.guideCloseBtn.focus({ preventScroll: true }), 120);
    }
  } else {
    els.guideSlot.setAttribute("inert", "");
    if (returnFocus) els.guideToggleBtn.focus();
  }
}

els.guideToggleBtn.addEventListener("click", () => {
  setGuideOpen(!state.guideOpen);
});
els.guideCloseBtn.addEventListener("click", () => {
  setGuideOpen(false, { returnFocus: true });
});
[els.navGuideBtn, els.heroGuideBtn, els.heroOrbBtn].forEach((btn) => {
  btn.addEventListener("click", () => {
    setGuideOpen(true, { scrollIntoView: true, focusClose: true });
  });
});
els.heroStartBtn.addEventListener("click", (e) => {
  e.preventDefault();
  els.decoderWorkspace.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(() => els.batchInput.focus({ preventScroll: true }), 320);
});
els.guideTabs.addEventListener("click", (e) => {
  const tab = e.target.closest(".guide-tab");
  if (!tab) return;
  state.guideTab = tab.dataset.demo;
  state.guideActiveSeg = 0;
  renderGuidePanel();
});
els.guideTryDemoBtn.addEventListener("click", () => {
  const demo = GUIDE_DEMOS[state.guideTab] || GUIDE_DEMOS["cin-listed"];
  els.batchInput.value = demo.code;
  runDecode();
  if (state.guideDemoTimer) clearTimeout(state.guideDemoTimer);
  els.guideTryDemoBtn.textContent = "Decoded below!";
  state.guideDemoTimer = setTimeout(() => {
    els.guideDemoTimer = null;
    els.guideTryDemoBtn.textContent = "Try Demo in Decoder";
  }, 1500);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && state.guideOpen) {
    setGuideOpen(false, { returnFocus: true });
  }
});

// === DECODER PIPELINE ===
function parseInputCached(rawText) {
  if (state.parseCache.raw === rawText && state.parseCache.result) {
    return state.parseCache.result;
  }
  const delimiter = detectDelimiter(rawText);
  const parsed = parseCsvRecords(rawText, delimiter);
  const hasMultiline = parsed.records.some((r) => r.endLineNo > r.lineNo);
  const result = {
    ...parsed,
    hasMultiline,
    physicalLineCount: countPhysicalLines(rawText)
  };
  state.parseCache = { raw: rawText, result };
  return result;
}

function syncFilterButtons() {
  els.filterPills.querySelectorAll(".pill-btn").forEach((btn) => {
    const isActive = btn.dataset.filter === state.filter;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });
  els.kpiStrip.querySelectorAll(".kpi-btn").forEach((btn) => {
    const isActive = btn.dataset.filter === state.filter;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });
}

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
    }
  });
}

function announceFilterStatus(count) {
  const filterLabel = state.filter === "all" ? "All" : state.filter;
  const dupPart = state.hideDuplicates ? ", hiding duplicates" : "";
  const queryPart = state.search.trim() ? ` matching "${state.search.trim()}"` : "";
  els.filterLiveStatus.textContent =
    `Showing ${count.toLocaleString()} ${count === 1 ? "row" : "rows"} for filter ${filterLabel}${dupPart}${queryPart}.`;
}

function getErrorRowsForCopy() {
  return state.allRows.filter((r) => r.status === "Invalid" && (!state.hideDuplicates || !r.isDuplicate));
}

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
  }
  if (!state.copyErrFeedbackTimer) {
    els.copyErrorsBtn.textContent = state.allRows.length > 0
      ? `Copy Errors (${errorRows.length.toLocaleString()})`
      : "Copy Errors";
  }

  els.copyValidBtn.setAttribute(
    "aria-label",
    `Copy ${s.validUnique.toLocaleString()} unique valid identifiers (excludes duplicates, warnings, and invalid rows)`
  );
  els.copyErrorsBtn.setAttribute(
    "aria-label",
    `Copy ${errorRows.length.toLocaleString()} invalid rows with line numbers and error reasons`
  );

  if (state.allRows.length > 0) {
    const dupScope = state.hideDuplicates ? " (duplicates hidden)" : "";
    els.copyHint.textContent =
      `Copy Unique Valid copies ${s.validUnique.toLocaleString()} Valid ${s.validUnique === 1 ? "ID" : "IDs"} only — excludes ${s.validDuplicates.toLocaleString()} valid ${s.validDuplicates === 1 ? "duplicate" : "duplicates"}, ${s.warnings.toLocaleString()} ${s.warnings === 1 ? "warning" : "warnings"}, and ${s.invalid.toLocaleString()} invalid. Copy Errors copies ${errorRows.length.toLocaleString()} invalid ${errorRows.length === 1 ? "row" : "rows"}${dupScope} as formula-safe TSV (line, input, errors).`;
  } else {
    els.copyHint.textContent = "";
  }

  els.kpiStrip.classList.toggle("outdated", state.isOutdated);
  els.tableWrap.classList.toggle("outdated", state.isOutdated);

  if (state.isOutdated && state.allRows.length > 0) {
    els.outdatedBannerText.textContent =
      `Outdated results — showing the previous decoded batch (${s.total.toLocaleString()} row${s.total === 1 ? "" : "s"}). Click Decode List to refresh; copy, export, and print are disabled until then.`;
    els.outdatedBanner.classList.remove("hidden");
  } else {
    els.outdatedBanner.classList.add("hidden");
  }
}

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
  const unit = parsed.hasMultiline ? (recordCount === 1 ? "record" : "records") : (recordCount === 1 ? "line" : "lines");
  const dataUnit = dataRowCount === 1 ? "data row" : "data rows";
  const countLabel = headerRows > 0
    ? `${dataRowCount.toLocaleString()} ${dataUnit}`
    : `${recordCount.toLocaleString()} ${unit}`;

  if (parsed.hasMultiline && recordCount > 0) {
    els.lineMeta.textContent = headerRows > 0
      ? `${dataRowCount.toLocaleString()} ${dataUnit} (1 header, ${parsed.physicalLineCount.toLocaleString()} lines)`
      : `${recordCount.toLocaleString()} ${unit} (${parsed.physicalLineCount.toLocaleString()} lines)`;
  } else {
    els.lineMeta.textContent = headerRows > 0
      ? `${dataRowCount.toLocaleString()} ${dataUnit} (${recordCount.toLocaleString()} lines)`
      : `${recordCount.toLocaleString()} ${unit}`;
  }

  if (isOverLimit) {
    const skipped = dataRowCount - MAX_INPUT_LINES;
    els.largeInputBanner.className = "banner warn";
    if (differsFromDecoded) {
      els.largeInputText.textContent =
        `Large input (${countLabel}${headerRows > 0 ? ", header skipped" : ""}). Auto-decode pauses above ${AUTO_DECODE_LIMIT.toLocaleString()} lines — clicking Decode List will process the first ${MAX_INPUT_LINES.toLocaleString()} and skip ${skipped.toLocaleString()}.`;
      els.decodeNowBtn.classList.remove("hidden");
    } else {
      const processedLabel = headerRows > 0
        ? `${MAX_INPUT_LINES.toLocaleString()} data rows (header skipped)`
        : `${MAX_INPUT_LINES.toLocaleString()} ${unit}`;
      els.largeInputText.textContent =
        `Limit reached — processed the first ${processedLabel} and skipped ${state.skippedOverLimit.toLocaleString()}. Split your list to decode the rest.`;
      els.decodeNowBtn.classList.add("hidden");
    }
    els.largeInputBanner.classList.remove("hidden");
  } else if (isLarge) {
    if (differsFromDecoded) {
      els.largeInputBanner.className = "banner warn";
      els.largeInputText.textContent =
        `Large input (${countLabel}${headerRows > 0 ? ", header skipped" : ""}). Auto-decode pauses above ${AUTO_DECODE_LIMIT.toLocaleString()} lines — click Decode List to process.`;
      els.decodeNowBtn.classList.remove("hidden");
    } else {
      els.largeInputBanner.className = "banner";
      els.largeInputText.textContent = headerRows > 0
        ? `Decoded ${countLabel} (header skipped; auto-decode stays paused above ${AUTO_DECODE_LIMIT.toLocaleString()} lines).`
        : `Decoded ${countLabel} (auto-decode stays paused above ${AUTO_DECODE_LIMIT.toLocaleString()} lines).`;
      els.decodeNowBtn.classList.add("hidden");
    }
    els.largeInputBanner.classList.remove("hidden");
  } else {
    els.largeInputBanner.classList.add("hidden");
  }

  return parsed;
}

function updateCsvNotice(meta) {
  if (!meta || (!meta.isMultiCol && !meta.skipHeader && !meta.unclosedQuote)) {
    els.csvNoticeBanner.classList.add("hidden");
    return;
  }
  const parts = [];
  if (meta.isMultiCol) {
    const formatLabel = DELIMITER_LABELS[meta.delimiter] || "CSV";
    const colLabel = meta.headerName
      ? `column ${meta.targetCol + 1} ("${meta.headerName}")`
      : `column ${meta.targetCol + 1}`;
    parts.push(`Detected ${formatLabel} input — reading identifiers from ${colLabel}.`);
  }
  if (meta.skipHeader) {
    const hdr = meta.skippedHeaderLabel ? `"${meta.skippedHeaderLabel}"` : "line 1";
    parts.push(
      meta.inferredHeader
        ? `Skipped unrecognised header row (${hdr}) because later rows contain identifiers.`
        : `Skipped header row (${hdr}).`
    );
  }
  if (meta.unclosedQuote) {
    parts.push("Warning: unclosed quotation mark detected — check quoted fields.");
  }
  els.csvNoticeBanner.className = meta.unclosedQuote ? "banner warn" : "banner";
  els.csvNoticeText.textContent = parts.join(" ");
  els.csvNoticeBanner.classList.remove("hidden");
}

function handleInputChange() {
  if (state.debounceTimer) {
    clearTimeout(state.debounceTimer);
    state.debounceTimer = null;
  }
  const parsed = updateLineMeta();
  if (parsed.records.length > AUTO_DECODE_LIMIT) {
    state.isOutdated = state.allRows.length > 0 && els.batchInput.value !== state.lastDecodedText;
    syncActionButtons();
  } else {
    state.isOutdated = false;
    syncActionButtons();
    state.debounceTimer = setTimeout(runDecode, 220);
  }
}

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
  };
  for (const r of rows) {
    if (r.status === "Valid") {
      s.valid += 1;
      if (r.isDuplicate) s.validDuplicates += 1;
      else s.validUnique += 1;
    } else if (r.status === "Warning") {
      s.warnings += 1;
    } else {
      s.invalid += 1;
    }

    if (r.entityType === "Company" || r.entityType === "Foreign Company") s.companies += 1;
    else if (r.entityType === "LLP") s.llps += 1;
    else s.unknown += 1;

    if (r.isDuplicate) s.duplicates += 1;
  }
  return s;
}

async function runDecode() {
  if (state.debounceTimer) {
    clearTimeout(state.debounceTimer);
    state.debounceTimer = null;
  }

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
  }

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
    ? ` data ${dataRowCount === 1 ? "row" : "rows"} (header skipped)…`
    : "…";

  if (showProgress) {
    els.progressWrap.classList.remove("hidden");
    els.progressFill.style.width = "0%";
    els.progressLabel.textContent = `Decoding 0 / ${dataRowCount.toLocaleString()}${progressSuffix}`;
  }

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
        }
      }
      rows.push(row);
    }

    if (showProgress) {
      const pct = Math.round((rows.length / dataRowCount) * 100);
      els.progressFill.style.width = `${pct}%`;
      els.progressLabel.textContent = `Decoding ${rows.length.toLocaleString()} / ${dataRowCount.toLocaleString()}${progressSuffix}`;
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }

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
}

function getFilteredRows() {
  const q = state.search.trim().toLowerCase();
  const filtered = state.allRows.filter((r) => {
    if (state.hideDuplicates && r.isDuplicate) return false;
    if (state.filter === "Valid" && r.status !== "Valid") return false;
    if (state.filter === "Warning" && r.status !== "Warning") return false;
    if (state.filter === "Invalid" && r.status !== "Invalid") return false;
    if (state.filter === "Company" && r.entityType !== "Company" && r.entityType !== "Foreign Company") return false;
    if (state.filter === "LLP" && r.entityType !== "LLP") return false;
    if (state.filter === "Unknown" && r.entityType !== "Unknown") return false;
    if (state.filter === "Duplicate" && !r.isDuplicate) return false;

    if (!q) return true;
    const haystack = [
      r.raw, r.normalized, r.entityType, r.status, r.listed, r.state,
      r.year, r.companyType, r.nic, r.regNo,
      ...r.errors, ...r.warnings, ...r.notes
    ].join(" ").toLowerCase();
    return haystack.includes(q);
  });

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
    }
    return String(av).localeCompare(String(bv)) * dir;
  });
  return filtered;
}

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
        ])
      );
    }
    children.push(segGrid);
  }

  if (r.errors.length > 0 || r.warnings.length > 0 || r.notes.length > 0) {
    const ul = el("ul", { className: "msg-list" });
    for (const m of r.errors) ul.appendChild(el("li", { className: "err", text: `Error: ${m}` }));
    for (const m of r.warnings) ul.appendChild(el("li", { className: "warn", text: `Warning: ${m}` }));
    for (const m of r.notes) ul.appendChild(el("li", { className: "note", text: m }));
    children.push(ul);
  } else {
    children.push(el("div", { style: "font-size:0.84rem;color:var(--ok);", text: "All format checks passed." }));
  }

  return el("tr", { id: `detail-${r.id}`, className: "detail-row" }, [
    el("td", { colspan: "8" }, [
      el("div", {
        className: "detail-panel",
        role: "region",
        "aria-label": `Segment details for line ${r.lineNo}${r.normalized ? `: ${r.normalized}` : ""}`
      }, children)
    ])
  ]);
}

function toggleRowExpand(rowId, restoreFocus) {
  if (state.expandedIds.has(rowId)) state.expandedIds.delete(rowId);
  else state.expandedIds.add(rowId);
  renderAll({ focusRowId: restoreFocus ? rowId : null });
}

function renderRowsIntoBody(rows) {
  els.resultsBody.replaceChildren();
  for (const r of rows) {
    const isExpanded = state.expandedIds.has(r.id);
    const toggleLabel = `${isExpanded ? "Collapse" : "Expand"} details for line ${r.lineNo}${r.normalized ? `: ${r.normalized}` : ""}`;

    const toggleBtn = el("button", {
      type: "button",
      className: "row-toggle",
      "data-row-toggle": String(r.id),
      "aria-expanded": String(isExpanded),
      "aria-controls": isExpanded ? `detail-${r.id}` : null,
      "aria-label": toggleLabel
    }, [
      el("span", { className: "row-chevron", "aria-hidden": "true", text: "▸" }),
      el("span", { text: String(r.lineNo) })
    ]);

    toggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleRowExpand(r.id, true);
    });

    const idContainer = [el("div", { text: r.normalized || "—" })];
    if (r.raw && r.raw.toUpperCase() !== r.normalized) {
      idContainer.push(el("div", { className: "id-sub", text: `Input: ${r.raw}` }));
    }

    const statusChildren = [
      el("span", { className: `status-pill ${r.status.toLowerCase()}`, text: r.status })
    ];
    if (r.isDuplicate) {
      statusChildren.push(el("span", { className: "status-pill dup", text: `Dup #${r.duplicateOf}` }));
    }
    if (r.errors.length > 0) {
      statusChildren.push(el("div", { className: "issue-text err", text: r.errors[0] }));
    } else if (r.warnings.length > 0) {
      statusChildren.push(el("div", { className: "issue-text warn", text: r.warnings[0] }));
    }

    const tr = el("tr", { className: `data-row${isExpanded ? " expanded" : ""}` }, [
      el("td", { "data-label": "#", className: "mono" }, [toggleBtn]),
      el("td", { "data-label": "Identifier", className: "id-cell" }, idContainer),
      el("td", { "data-label": "Status" }, statusChildren),
      el("td", { "data-label": "Entity" }, [
        el("span", {
          className: `entity-tag${r.entityType === "Unknown" ? " unknown" : ""}`,
          text: r.entityType
        })
      ]),
      el("td", { "data-label": "Listed", text: r.listed }),
      el("td", { "data-label": "State / ROC", text: r.state }),
      el("td", { "data-label": "Year", className: "mono", text: r.year }),
      el("td", { "data-label": "Company Type", text: r.companyType })
    ]);

    tr.addEventListener("click", () => {
      const selection = window.getSelection ? String(window.getSelection()) : "";
      if (selection.trim().length > 0) return;
      toggleRowExpand(r.id, false);
    });

    els.resultsBody.appendChild(tr);
    if (isExpanded) {
      els.resultsBody.appendChild(buildDetailRow(r));
    }
  }
}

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
  }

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
  }

  els.noMatchesState.classList.add("hidden");
  els.tableWrap.classList.remove("hidden");

  const start = (state.page - 1) * PAGE_SIZE;
  const pageRows = filtered.slice(start, start + PAGE_SIZE);
  renderRowsIntoBody(pageRows);

  if (focusRowId !== null) {
    const targetBtn = els.resultsBody.querySelector(`[data-row-toggle="${focusRowId}"]`);
    if (targetBtn) targetBtn.focus();
  }

  if (filtered.length > PAGE_SIZE) {
    els.paginationBar.classList.remove("hidden");
    els.pageInfo.textContent = `Showing ${(start + 1).toLocaleString()}–${Math.min(start + PAGE_SIZE, filtered.length).toLocaleString()} of ${filtered.length.toLocaleString()} rows (Page ${state.page} of ${totalPages})`;
    els.prevPageBtn.disabled = state.page <= 1;
    els.nextPageBtn.disabled = state.page >= totalPages;
    els.pageJumpInput.max = String(totalPages);
    els.pageJumpInput.value = String(state.page);
  } else {
    els.paginationBar.classList.add("hidden");
  }

  syncActionButtons();
}

function enterPrintMode() {
  if (state.isPrinting || state.allRows.length === 0) return;
  state.isPrinting = true;
  const filtered = getFilteredRows();
  const filterLabel = state.filter === "all" ? "All" : state.filter;
  const dupPart = state.hideDuplicates ? " · Duplicates hidden" : "";
  const searchPart = state.search.trim() ? ` · Search: "${state.search.trim()}"` : "";
  const skipPart = state.skippedOverLimit > 0
    ? ` · Skipped ${state.skippedOverLimit.toLocaleString()} over ${MAX_INPUT_LINES.toLocaleString()}-line limit`
    : "";
  const stalePart = state.isOutdated ? " · OUTDATED RESULTS" : "";
  els.printMeta.textContent =
    `Printed view: all ${filtered.length.toLocaleString()} matching ${filtered.length === 1 ? "row" : "rows"} (Filter: ${filterLabel}${dupPart}${searchPart}${skipPart})${stalePart}.`;
  if (filtered.length > 0) {
    renderRowsIntoBody(filtered);
  }
}

function exitPrintMode() {
  if (!state.isPrinting) return;
  state.isPrinting = false;
  renderAll();
}

function setFilter(nextFilter) {
  state.filter = nextFilter;
  if (nextFilter === "Duplicate" && state.hideDuplicates) {
    state.hideDuplicates = false;
    els.hideDupToggle.checked = false;
  }
  state.page = 1;
  syncFilterButtons();
  renderAll({ announce: true });
}

function jumpToPage() {
  const filtered = getFilteredRows();
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const requested = parseInt(els.pageJumpInput.value, 10);
  if (!Number.isFinite(requested)) {
    els.pageJumpInput.value = String(state.page);
    return;
  }
  state.page = Math.min(totalPages, Math.max(1, requested));
  renderAll({ announce: true });
}

function loadSample() {
  els.batchInput.value = SAMPLE_INPUT;
  runDecode();
}

async function handleFile(file) {
  if (!file) return;
  const text = await file.text();
  els.batchInput.value = text;
  handleInputChange();
}

// === EVENTS ===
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
  }
});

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
});

els.fileInput.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  await handleFile(file);
  els.fileInput.value = "";
});

["dragenter", "dragover"].forEach((evt) => {
  els.dropZone.addEventListener(evt, (e) => {
    e.preventDefault();
    els.dropZone.classList.add("dragover");
  });
});

["dragleave", "drop"].forEach((evt) => {
  els.dropZone.addEventListener(evt, (e) => {
    e.preventDefault();
    els.dropZone.classList.remove("dragover");
  });
});

els.dropZone.addEventListener("drop", async (e) => {
  const file = e.dataTransfer?.files?.[0];
  if (file) await handleFile(file);
});

els.kpiStrip.addEventListener("click", (e) => {
  const btn = e.target.closest(".kpi-btn");
  if (!btn) return;
  setFilter(btn.dataset.filter);
});

els.filterPills.addEventListener("click", (e) => {
  const btn = e.target.closest(".pill-btn");
  if (!btn) return;
  setFilter(btn.dataset.filter);
});

els.hideDupToggle.addEventListener("change", () => {
  state.hideDuplicates = els.hideDupToggle.checked;
  if (state.hideDuplicates && state.filter === "Duplicate") {
    state.filter = "all";
  }
  state.page = 1;
  syncFilterButtons();
  renderAll({ announce: true });
});

els.searchInput.addEventListener("input", () => {
  state.search = els.searchInput.value;
  state.page = 1;
  renderAll({ announce: true });
});

els.resetFiltersBtn.addEventListener("click", () => {
  state.filter = "all";
  state.hideDuplicates = false;
  els.hideDupToggle.checked = false;
  state.search = "";
  els.searchInput.value = "";
  state.page = 1;
  syncFilterButtons();
  renderAll({ announce: true });
});

document.querySelectorAll(".sort-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.sort;
    const label = btn.dataset.label || key;
    if (state.sortKey === key) state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
    else { state.sortKey = key; state.sortDir = "asc"; }
    renderAll();
    els.filterLiveStatus.textContent =
      `Sorted by ${label}, ${state.sortDir === "asc" ? "ascending" : "descending"}.`;
  });
});

els.prevPageBtn.addEventListener("click", () => {
  if (state.page > 1) { state.page -= 1; renderAll(); }
});
els.nextPageBtn.addEventListener("click", () => {
  state.page += 1;
  renderAll();
});
els.pageJumpBtn.addEventListener("click", jumpToPage);
els.pageJumpInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    jumpToPage();
  }
});

els.copyValidBtn.addEventListener("click", async () => {
  if (state.isOutdated || state.isDecoding) return;
  const validIds = state.allRows
    .filter((r) => r.status === "Valid" && !r.isDuplicate)
    .map((r) => r.normalized);
  if (validIds.length === 0) return;

  if (state.copyFeedbackTimer) {
    clearTimeout(state.copyFeedbackTimer);
    state.copyFeedbackTimer = null;
  }

  try {
    await navigator.clipboard.writeText(validIds.join("\n"));
    els.copyValidBtn.textContent = `Copied ${validIds.length.toLocaleString()} unique`;
    els.filterLiveStatus.textContent =
      `Copied ${validIds.length.toLocaleString()} unique valid identifiers to clipboard.`;
  } catch {
    els.copyValidBtn.textContent = "Copy failed";
    els.filterLiveStatus.textContent = "Clipboard copy was blocked by the browser.";
  }

  state.copyFeedbackTimer = setTimeout(() => {
    state.copyFeedbackTimer = null;
    syncActionButtons();
  }, 1500);
});

els.copyErrorsBtn.addEventListener("click", async () => {
  if (state.isOutdated || state.isDecoding) return;
  const errorRows = getErrorRowsForCopy();
  if (errorRows.length === 0) return;

  if (state.copyErrFeedbackTimer) {
    clearTimeout(state.copyErrFeedbackTimer);
    state.copyErrFeedbackTimer = null;
  }

  try {
    await navigator.clipboard.writeText(buildErrorsTsv(errorRows));
    els.copyErrorsBtn.textContent = `Copied ${errorRows.length.toLocaleString()} errors`;
    els.filterLiveStatus.textContent =
      `Copied ${errorRows.length.toLocaleString()} invalid rows with line numbers and error reasons to clipboard.`;
  } catch {
    els.copyErrorsBtn.textContent = "Copy failed";
    els.filterLiveStatus.textContent = "Clipboard copy was blocked by the browser.";
  }

  state.copyErrFeedbackTimer = setTimeout(() => {
    state.copyErrFeedbackTimer = null;
    syncActionButtons();
  }, 1500);
});

els.exportCsvBtn.addEventListener("click", () => {
  if (state.allRows.length === 0 || state.isOutdated || state.isDecoding) return;
  downloadCsv(getFilteredRows());
});

els.printBtn.addEventListener("click", () => {
  if (state.isOutdated || state.isDecoding || state.allRows.length === 0) return;
  enterPrintMode();
  window.print();
});