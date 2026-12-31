import {
  DELIMITER_CANDIDATES,
  DETECT_DATA_SAMPLE_LIMIT,
  HEADER_WORD_RE,
  HEADER_VOCAB,
  HEADER_SCORES,
  NEAR_CIN_RE,
  PAN_RE,
  GSTIN_RE
} from "./constants.js";
import { isIdentifierLike } from "./validator.js";

export function stripBom(text) {
  return String(text ?? "").replace(/^\uFEFF/, "");
}

export function countPhysicalLines(rawText) {
  const text = stripBom(rawText);
  if (!text) return 0;
  return text.split(/\r\n|\r|\n/).length;
}

export function parseCsvRecords(rawText, delimiter) {
  const text = stripBom(rawText);
  const records = [];
  let cells = [];
  let current = "";
  let inQuotes = false;
  let afterClosingQuote = false;
  let hadQuotes = false;
  let fieldStarted = false;
  let physicalLine = 1;
  let recordStartLine = 1;
  let recordHasNonWhitespace = false;

  function pushField() {
    cells.push(current.trim());
    current = "";
    afterClosingQuote = false;
    fieldStarted = false;
  }

  function finalizeRecord() {
    pushField();
    const isBlank = !recordHasNonWhitespace && !hadQuotes && cells.length === 1 && cells[0] === "";
    if (!isBlank) {
      records.push({ cells, lineNo: recordStartLine, endLineNo: physicalLine });
    }
    cells = [];
    hadQuotes = false;
    recordHasNonWhitespace = false;
  }

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = false;
          afterClosingQuote = true;
        }
      } else if (ch === "\r") {
        if (text[i + 1] === "\n") i += 1;
        current += "\n";
        physicalLine += 1;
      } else if (ch === "\n") {
        current += "\n";
        physicalLine += 1;
      } else {
        current += ch;
        if (!/\s/.test(ch)) recordHasNonWhitespace = true;
      }
      continue;
    }

    if (ch === "\r" || ch === "\n") {
      finalizeRecord();
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      physicalLine += 1;
      recordStartLine = physicalLine;
    } else if (ch === delimiter) {
      if (cells.length === 0 && !fieldStarted) recordStartLine = physicalLine;
      recordHasNonWhitespace = true;
      pushField();
    } else if (ch === '"' && !fieldStarted) {
      if (cells.length === 0) recordStartLine = physicalLine;
      current = "";
      inQuotes = true;
      hadQuotes = true;
      fieldStarted = true;
    } else if (afterClosingQuote) {
      if (ch !== " " && ch !== "\t") {
        afterClosingQuote = false;
        current += ch;
        recordHasNonWhitespace = true;
      }
    } else if (!fieldStarted && (ch === " " || (ch === "\t" && delimiter !== "\t"))) {
      current += ch;
    } else {
      if (cells.length === 0 && !fieldStarted) recordStartLine = physicalLine;
      fieldStarted = true;
      current += ch;
      if (ch !== " " && ch !== "\t") recordHasNonWhitespace = true;
    }
  }

  const unclosedQuote = inQuotes;
  if (fieldStarted || hadQuotes || cells.length > 0 || current.trim() !== "") {
    finalizeRecord();
  }

  return { records, delimiter, unclosedQuote };
}

export function detectDelimiter(rawText) {
  const text = stripBom(rawText);
  if (!text.trim()) return ",";

  let sliceEnd = 0;
  let linesSeen = 0;
  while (sliceEnd < text.length && sliceEnd < 65536) {
    const ch = text[sliceEnd];
    if (ch === "\n") {
      linesSeen += 1;
      if (linesSeen >= 50 && sliceEnd >= 32768) {
        sliceEnd += 1;
        break;
      }
    }
    sliceEnd += 1;
  }
  const sampleText = linesSeen >= 50 ? text.slice(0, sliceEnd) : text.slice(0, Math.min(text.length, 65536));
  const truncated = sliceEnd < text.length;

  let bestDelim = ",";
  let bestScore = null;

  for (const delim of DELIMITER_CANDIDATES) {
    const { records, unclosedQuote } = parseCsvRecords(sampleText, delim);
    const evalRecords = truncated && unclosedQuote && records.length > 1
      ? records.slice(0, -1)
      : records;

    const colFreq = new Map();
    let multiColRows = 0;
    let idMatches = 0;

    for (const rec of evalRecords) {
      const cols = rec.cells.length;
      if (cols > 1) {
        multiColRows += 1;
        colFreq.set(cols, (colFreq.get(cols) || 0) + 1);
        for (const c of rec.cells) {
          if (isIdentifierLike(c)) idMatches += 1;
        }
      }
    }

    let consistentMultiColRows = 0;
    for (const count of colFreq.values()) {
      if (count > consistentMultiColRows) consistentMultiColRows = count;
    }

    const candidate = { idMatches, consistentMultiColRows, multiColRows };
    if (
      !bestScore ||
      candidate.idMatches > bestScore.idMatches ||
      (candidate.idMatches === bestScore.idMatches && candidate.consistentMultiColRows > bestScore.consistentMultiColRows) ||
      (candidate.idMatches === bestScore.idMatches &&
        candidate.consistentMultiColRows === bestScore.consistentMultiColRows &&
        candidate.multiColRows > bestScore.multiColRows)
    ) {
      bestScore = candidate;
      bestDelim = delim;
    }
  }

  return bestScore && bestScore.multiColRows > 0 ? bestDelim : ",";
}

function normalizeHeader(cell) {
  return String(cell ?? "")
    .toUpperCase()
    .replace(/[,:;#(){}\[\]'"“”‘’._\-/\\]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getHeaderScore(cell) {
  const upper = String(cell ?? "").toUpperCase();
  const fullNorm = normalizeHeader(upper);
  const withoutParens = normalizeHeader(
    upper.replace(/\([^)]*\)/g, " ").replace(/\[[^\]]*\]/g, " ")
  );
  return Math.max(
    HEADER_SCORES.get(fullNorm) || 0,
    HEADER_SCORES.get(withoutParens) || 0
  );
}

function isTargetHeaderCell(cell) {
  const trimmed = String(cell ?? "").trim();
  if (!trimmed) return false;
  if (isIdentifierLike(trimmed)) return false;
  const compact = trimmed.toUpperCase().replace(/\s+/g, "");
  if (NEAR_CIN_RE.test(compact) || PAN_RE.test(compact) || GSTIN_RE.test(compact)) return false;
  if (/\d{2,}/.test(trimmed)) return false;
  if (/[A-Za-z]\d|\d[A-Za-z]/.test(trimmed)) return false;
  if (!/^[A-Za-z][A-Za-z\s'’",._\-/&()#:]+$/.test(trimmed)) return false;
  const header = normalizeHeader(trimmed);
  return HEADER_WORD_RE.test(header) &&
    header.split(" ").every((word) => HEADER_VOCAB.has(word));
}

function isOtherHeaderCell(cell) {
  const trimmed = String(cell ?? "").trim();
  if (!trimmed) return false;
  if (isIdentifierLike(trimmed)) return false;
  const compact = trimmed.toUpperCase().replace(/\s+/g, "");
  if (NEAR_CIN_RE.test(compact) || PAN_RE.test(compact) || GSTIN_RE.test(compact)) return false;
  return /^[A-Za-z0-9#][A-Za-z0-9\s'’",._\-/&()#:]*$/.test(trimmed);
}

function looksLikeUnrecognisedHeaderRow(firstCells, targetCol, isMultiCol) {
  if (isMultiCol) {
    const targetCell = firstCells[targetCol] ?? "";
    if (!isTargetHeaderCell(targetCell)) return false;
    const otherNonEmpty = firstCells.filter(
      (c, idx) => idx !== targetCol && String(c ?? "").trim() !== ""
    );
    return otherNonEmpty.every(isOtherHeaderCell);
  }
  const cell = String(firstCells[0] ?? "").trim();
  return isTargetHeaderCell(cell) && /[\s._\-/]/.test(cell);
}

export function detectCsvStructure(records, delimiter, unclosedQuote) {
  if (records.length === 0) {
    return {
      targetCol: 0,
      skipHeader: false,
      inferredHeader: false,
      headerName: "",
      skippedHeaderLabel: "",
      isMultiCol: false,
      delimiter,
      unclosedQuote
    };
  }

  const firstCells = records[0].cells;
  let maxCols = firstCells.length;

  let bestHeaderCol = -1;
  let bestHeaderScore = 0;
  for (let c = 0; c < firstCells.length; c++) {
    const score = getHeaderScore(firstCells[c]);
    if (score > bestHeaderScore) {
      bestHeaderScore = score;
      bestHeaderCol = c;
    }
  }

  const hasRecognisedHeader = bestHeaderCol !== -1;
  const startIdx = hasRecognisedHeader ? 1 : 0;
  const sampleEnd = Math.min(records.length, startIdx + DETECT_DATA_SAMPLE_LIMIT);
  const colMatches = new Map();

  for (let i = startIdx; i < sampleEnd; i++) {
    const cells = records[i].cells;
    if (cells.length > maxCols) maxCols = cells.length;
    for (let c = 0; c < cells.length; c++) {
      if (isIdentifierLike(cells[c])) {
        colMatches.set(c, (colMatches.get(c) || 0) + 1);
      }
    }
  }

  let bestDataCol = -1;
  let bestDataCount = 0;
  for (const [col, count] of colMatches.entries()) {
    if (count > bestDataCount || (count === bestDataCount && (bestDataCol === -1 || col < bestDataCol))) {
      bestDataCount = count;
      bestDataCol = col;
    }
  }

  let targetCol = 0;
  if (bestHeaderScore >= 3) {
    targetCol = bestHeaderCol;
  } else if (bestDataCol !== -1) {
    targetCol = bestDataCol;
  } else if (bestHeaderCol !== -1) {
    targetCol = bestHeaderCol;
  }

  const isMultiCol = maxCols > 1;

  let skipHeader = hasRecognisedHeader;
  let inferredHeader = false;
  if (!skipHeader && bestDataCol !== -1 && records.length >= 2) {
    let laterMatches = 0;
    const inferEnd = Math.min(records.length, 1 + DETECT_DATA_SAMPLE_LIMIT);
    for (let i = 1; i < inferEnd; i++) {
      if (isIdentifierLike(records[i].cells[targetCol] ?? "")) laterMatches += 1;
    }
    if (laterMatches > 0 && looksLikeUnrecognisedHeaderRow(firstCells, targetCol, isMultiCol)) {
      skipHeader = true;
      inferredHeader = true;
    }
  }

  const headerName = skipHeader ? (firstCells[targetCol] || "") : "";
  const skippedHeaderLabel = skipHeader ? (firstCells[targetCol] || firstCells[bestHeaderCol] || "") : "";

  return {
    targetCol,
    skipHeader,
    inferredHeader,
    headerName,
    skippedHeaderLabel,
    isMultiCol,
    delimiter,
    unclosedQuote
  };
}