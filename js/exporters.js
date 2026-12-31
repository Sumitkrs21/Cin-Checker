export function csvCell(value) {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function tsvCell(value) {
  const cleaned = String(value ?? "").replace(/[\t\r\n]+/g, " ").trim();
  return /^[=+\-@]/.test(cleaned) ? `'${cleaned}` : cleaned;
}

export function buildCsvContent(rows) {
  const header = [
    "Line", "Input", "Normalized", "Entity Type", "Status",
    "Listed/Unlisted", "State / ROC", "Incorporation Year",
    "Company Type", "NIC Code", "Registration No.", "Duplicate Of",
    "Errors", "Warnings", "Notes"
  ];
  const lines = [header.map(csvCell).join(",")];
  for (const r of rows) {
    lines.push([
      r.lineNo, r.raw, r.normalized, r.entityType, r.status,
      r.listed, r.state, r.year, r.companyType, r.nic, r.regNo,
      r.duplicateOf ?? "",
      r.errors.join(" | "), r.warnings.join(" | "), r.notes.join(" | ")
    ].map(csvCell).join(","));
  }
  return "\uFEFF" + lines.join("\r\n");
}

export function downloadCsv(rows, filename = "filesure-cin-llpin-decoded.csv") {
  const blob = new Blob([buildCsvContent(rows)], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function buildErrorsTsv(errorRows) {
  return errorRows
    .map((r) => `${r.lineNo}\t${tsvCell(r.raw || r.normalized || "(empty)")}\t${tsvCell(r.errors.join(" | "))}`)
    .join("\n");
}