import {
  CURRENT_YEAR,
  MIN_YEAR,
  PREFIX_RE,
  LLPIN_SHAPE_RE,
  CIN_SHAPE_RE,
  NEAR_CIN_RE,
  FCRN_RE,
  PAN_RE,
  GSTIN_RE,
  LEGACY_ROC_REASONS,
  ROC_CODES,
  CLASS_CODES,
  KNOWN_NIC
} from "./constants.js";

export function stripIdentifierPrefix(value) {
  const trimmed = String(value ?? "").trim();
  const match = trimmed.match(PREFIX_RE);
  if (!match) return { cleaned: trimmed, prefix: "" };
  return {
    cleaned: trimmed.slice(match[0].length).trim(),
    prefix: match[0].trim()
  };
}

export function isIdentifierLike(cell) {
  const { cleaned } = stripIdentifierPrefix(cell);
  const compact = cleaned.toUpperCase().replace(/\s+/g, "");
  return LLPIN_SHAPE_RE.test(compact) || CIN_SHAPE_RE.test(compact) || FCRN_RE.test(compact);
}

export function classifyEntity(compact) {
  if (LLPIN_SHAPE_RE.test(compact)) return "LLP";
  if (FCRN_RE.test(compact)) return "Foreign Company";
  if (CIN_SHAPE_RE.test(compact) || NEAR_CIN_RE.test(compact)) return "Company";
  return "Unknown";
}

function findBadPositions(segment, startPos, charRe) {
  const bad = [];
  for (let i = 0; i < segment.length; i++) {
    if (!charRe.test(segment[i])) {
      bad.push(`${startPos + i} ("${segment[i]}")`);
    }
  }
  return bad;
}

function detectLookalikes(segment, label) {
  const map = { O: "0", Q: "0", D: "0", I: "1", L: "1", Z: "2", S: "5", B: "8" };
  const hits = [];
  for (let i = 0; i < segment.length; i++) {
    const ch = segment[i];
    if (map[ch]) hits.push(`"${ch}" → "${map[ch]}"`);
  }
  if (hits.length === 0) return null;
  return `Possible lookalike character in ${label}: ${hits.join(", ")}.`;
}

export function parseRow(cellValue, lineNo, colIndex) {
  const rawCell = String(cellValue ?? "").trim();
  const { cleaned, prefix } = stripIdentifierPrefix(rawCell);
  const compact = cleaned.toUpperCase().replace(/\s+/g, "");

  const entityType = classifyEntity(compact);
  const row = {
    id: lineNo,
    lineNo,
    raw: rawCell,
    normalized: compact,
    entityType,
    status: "Invalid",
    listed: "—",
    state: "—",
    rocCode: "",
    year: "—",
    companyType: "—",
    nic: "",
    regNo: "",
    isDuplicate: false,
    duplicateOf: null,
    errors: [],
    warnings: [],
    notes: [],
    segments: []
  };

  if (prefix) {
    row.notes.push(`Stripped leading prefix "${prefix}".`);
  }

  if (entityType === "LLP") {
    const m = compact.match(/^([A-Z]{3})-?(\d{4})$/);
    const formatted = `${m[1]}-${m[2]}`;
    row.normalized = formatted;
    if (compact !== formatted) {
      row.notes.push(`Standardized display with hyphen: ${compact} → ${formatted}.`);
    }
    row.notes.push("LLPINs are sequential MCA identifiers and do not encode state, year, listing status, or activity.");
    row.status = row.errors.length > 0 ? "Invalid" : row.warnings.length > 0 ? "Warning" : "Valid";
    return row;
  }

  if (entityType === "Foreign Company") {
    row.companyType = "Foreign Company (FCRN)";
    row.warnings.push(
      "Foreign Company Registration Number (FCRN) — not a domestic CIN or LLPIN. FCRNs do not encode listing status, state, incorporation year, or company class."
    );
    if (!/^F\d{5}$/.test(compact)) {
      row.notes.push("Standard MCA FCRNs are typically F followed by 5 digits (e.g., F01234).");
    }
    row.status = "Warning";
    return row;
  }

  if (entityType === "Unknown") {
    if (compact.length === 0) {
      row.errors.push(
        prefix
          ? `Missing identifier after prefix "${prefix}".`
          : `Missing identifier in CSV column ${colIndex + 1}.`
      );
    } else if (PAN_RE.test(compact)) {
      row.errors.push("Looks like a 10-character PAN, not a CIN (21 chars) or LLPIN (e.g., AAA-1234).");
    } else if (GSTIN_RE.test(compact)) {
      row.errors.push("Looks like a 15-character GSTIN, not a CIN (21 chars) or LLPIN (e.g., AAA-1234).");
    } else if (compact.length !== 21) {
      row.errors.push(`Expected a 21-character CIN or 7-character LLPIN (e.g., AAA-1234); got ${compact.length} character${compact.length === 1 ? "" : "s"}.`);
    } else {
      row.errors.push("21 characters long, but does not start with L or U and does not match the CIN pattern (L/U + 5 digits + 2 letters + 4 digits + 3 letters + 6 digits).");
      const look = detectLookalikes(compact.slice(1, 6), "NIC (2–6)") ||
        detectLookalikes(compact.slice(8, 12), "Year (9–12)") ||
        detectLookalikes(compact.slice(15, 21), "Serial (16–21)");
      if (look) row.notes.push(look);
    }
    row.status = "Invalid";
    return row;
  }

  const listing = compact[0];
  const nic = compact.slice(1, 6);
  const roc = compact.slice(6, 8);
  const yearStr = compact.slice(8, 12);
  const yearNum = Number(yearStr);
  const companyClass = compact.slice(12, 15);
  const regNo = compact.slice(15, 21);

  row.nic = nic;
  row.rocCode = roc;
  row.regNo = regNo;

  const listingOk = listing === "L" || listing === "U";
  if (listingOk) {
    row.listed = listing === "L" ? "Listed" : "Unlisted";
  } else {
    row.errors.push(`Position 1 (listing status) must be "L" (Listed) or "U" (Unlisted); got "${listing}".`);
  }

  const nicOk = /^\d{5}$/.test(nic);
  let nicDesc;
  if (nicOk) {
    nicDesc = KNOWN_NIC[nic] || `Division ${nic.slice(0, 2)} activity code (confirm exact label on MCA)`;
  } else {
    const badNic = findBadPositions(nic, 2, /\d/);
    row.errors.push(`Positions 2–6 (NIC industry code) must be 5 digits; got "${nic}" (invalid at pos ${badNic.join(", ")}).`);
    const look = detectLookalikes(nic, "NIC (2–6)");
    if (look) row.notes.push(look);
    nicDesc = "Expected 5 digits";
  }

  const rocIsAlpha = /^[A-Z]{2}$/.test(roc);
  const rocInfo = rocIsAlpha ? (ROC_CODES[roc] || null) : null;
  const rocOk = Boolean(rocInfo);
  let rocLegacy = false;
  let rocDesc;
  if (!rocIsAlpha) {
    const badRoc = findBadPositions(roc, 7, /[A-Z]/);
    row.errors.push(`Positions 7–8 (State/ROC code) must be 2 letters; got "${roc}" (invalid at pos ${badRoc.join(", ")}).`);
    rocDesc = "Expected 2 letters";
  } else if (rocOk) {
    row.state = rocInfo.name;
    rocDesc = rocInfo.name;
    if (Object.prototype.hasOwnProperty.call(LEGACY_ROC_REASONS, roc)) {
      const { state, current } = LEGACY_ROC_REASONS[roc];
      row.warnings.push(`Legacy ROC code "${roc}" for ${state}; newer filings typically use "${current}".`);
      rocLegacy = true;
    }
    if (rocInfo.note) {
      row.notes.push(rocInfo.note);
    }
  } else {
    row.errors.push(`Positions 7–8 (State/ROC code) "${roc}" is not in the current MCA code list.`);
    rocDesc = "Unknown ROC code";
  }

  const yearIsDigits = /^\d{4}$/.test(yearStr);
  const yearOk = yearIsDigits && yearNum >= MIN_YEAR && yearNum <= CURRENT_YEAR;
  row.year = yearStr;
  let yearDesc;
  if (!yearIsDigits) {
    const badYear = findBadPositions(yearStr, 9, /\d/);
    row.errors.push(`Positions 9–12 (incorporation year) must be 4 digits; got "${yearStr}" (invalid at pos ${badYear.join(", ")}).`);
    const look = detectLookalikes(yearStr, "Year (9–12)");
    if (look) row.notes.push(look);
    yearDesc = "Expected 4 digits";
  } else if (!yearOk) {
    if (yearNum > CURRENT_YEAR) {
      row.errors.push(`Positions 9–12 (incorporation year) ${yearStr} exceeds current year ${CURRENT_YEAR} (valid range: ${MIN_YEAR}–${CURRENT_YEAR}).`);
    } else {
      row.errors.push(`Positions 9–12 (incorporation year) ${yearStr} is earlier than ${MIN_YEAR} (valid range: ${MIN_YEAR}–${CURRENT_YEAR}).`);
    }
    yearDesc = `Must be ${MIN_YEAR}–${CURRENT_YEAR}`;
  } else {
    yearDesc = `Incorporated in ${yearStr} (~${Math.max(0, CURRENT_YEAR - yearNum)} yrs)`;
  }

  const classIsAlpha = /^[A-Z]{3}$/.test(companyClass);
  const classInfo = classIsAlpha ? (CLASS_CODES[companyClass] || null) : null;
  const classOk = Boolean(classInfo);
  let classDesc;
  if (!classIsAlpha) {
    const badClass = findBadPositions(companyClass, 13, /[A-Z]/);
    row.errors.push(`Positions 13–15 (company class) must be 3 letters; got "${companyClass}" (invalid at pos ${badClass.join(", ")}).`);
    classDesc = "Expected 3 letters";
  } else if (classOk) {
    row.companyType = classInfo.name;
    classDesc = classInfo.name;
  } else {
    row.errors.push(`Positions 13–15 (company class) "${companyClass}" is unrecognized.`);
    classDesc = "Unknown class code";
  }

  const regOk = /^\d{6}$/.test(regNo);
  let regDesc;
  if (regOk) {
    regDesc = `ROC registration serial ${regNo}`;
  } else {
    const badReg = findBadPositions(regNo, 16, /\d/);
    row.errors.push(`Positions 16–21 (registration serial) must be 6 digits; got "${regNo}" (invalid at pos ${badReg.join(", ")}).`);
    const look = detectLookalikes(regNo, "Serial (16–21)");
    if (look) row.notes.push(look);
    regDesc = "Expected 6 digits";
  }

  if (listing === "L" && classInfo && classInfo.isPrivate) {
    row.warnings.push(`"${companyClass}" (${classInfo.name}) generally cannot list equity shares on stock exchanges — verify position 1 ("U" vs "L") or the class code.`);
  }

  row.segments = [
    { key: "listing", name: "Listing (1)", value: listing, ok: listingOk, desc: listingOk ? row.listed : "Expected L or U" },
    { key: "nic", name: "NIC Code (2–6)", value: nic, ok: nicOk, desc: nicDesc },
    { key: "roc", name: "State / ROC (7–8)", value: roc, ok: rocOk, legacy: rocLegacy, desc: rocDesc },
    { key: "year", name: "Year (9–12)", value: yearStr, ok: yearOk, desc: yearDesc },
    { key: "companyClass", name: "Class (13–15)", value: companyClass, ok: classOk, desc: classDesc },
    { key: "regNo", name: "Serial (16–21)", value: regNo, ok: regOk, desc: regDesc }
  ];

  row.status = row.errors.length > 0 ? "Invalid" : row.warnings.length > 0 ? "Warning" : "Valid";
  return row;
}