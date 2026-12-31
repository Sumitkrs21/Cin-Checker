export const CURRENT_YEAR = new Date().getFullYear();
export const NEXT_YEAR = CURRENT_YEAR + 1;
export const MIN_YEAR = 1850;
export const AUTO_DECODE_LIMIT = 2500;
export const MAX_INPUT_LINES = 25000;
export const CHUNK_SIZE = 400;
export const PAGE_SIZE = 50;

export const DELIMITER_CANDIDATES = [",", "\t", ";"];
export const DELIMITER_LABELS = {
  ",": "CSV",
  ";": "semicolon-separated",
  "\t": "tab-separated"
};
export const DETECT_DATA_SAMPLE_LIMIT = 200;

export const PREFIX_RE = /^(?:(?:CIN|LLPIN|FCRN|ID)\s*[:=\-–—]\s*|(?:CIN|LLPIN|FCRN|ID)\s+|=\s*)/i;

export const HEADER_WORD_RE = /\b(?:CIN|LLPIN|ID|NAME|NUMBER|REF|REFERENCE)\b/;
export const HEADER_VOCAB = new Set((
  "CIN LLPIN LLP ID NAME NUMBER REF REFERENCE CODE " +
  "COMPANY CLIENT CORPORATE ENTITY MCA REG REGISTRATION OF OR AND S"
).split(" "));

export const LLPIN_SHAPE_RE = /^[A-Z]{3}-?\d{4}$/;
export const CIN_SHAPE_RE = /^[A-Z]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/;
export const NEAR_CIN_RE = /^[LU].{20}$/;
export const FCRN_RE = /^F\d{3,10}$/;
export const PAN_RE = /^[A-Z]{5}\d{4}[A-Z]$/;
export const GSTIN_RE = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export const HEADER_SCORES = new Map([
  ["CIN", 3],
  ["LLPIN", 3],
  ["CIN LLPIN", 3],
  ["CIN OR LLPIN", 3],
  ["CINORLLPIN", 3],
  ["COMPANY CIN", 3],
  ["COMPANY CIN NO", 3],
  ["COMPANY CIN NUMBER", 3],
  ["CIN NO", 3],
  ["CIN NUMBER", 3],
  ["LLP LLPIN", 3],
  ["LLPIN NO", 3],
  ["LLPIN NUMBER", 3],
  ["CORPORATE IDENTITY NO", 3],
  ["CORPORATE IDENTITY NUMBER", 3],
  ["CORPORATE IDENTIFICATION NO", 3],
  ["CORPORATE IDENTIFICATION NUMBER", 3],
  ["CORPORATEIDENTITYNUMBER", 3],
  ["REG NO", 2],
  ["REG NUMBER", 2],
  ["REGISTRATION NO", 2],
  ["REGISTRATION NUMBER", 2],
  ["REGISTRATIONNUMBER", 2],
  ["COMPANY REG NO", 2],
  ["COMPANY REGISTRATION NO", 2],
  ["COMPANY REGISTRATION NUMBER", 2],
  ["ENTITY CIN", 2],
  ["MCA NO", 2],
  ["MCA NUMBER", 2],
  ["CIN CODE", 2],
  ["IDENTIFIER", 1],
  ["ENTITY ID", 1],
  ["ID", 1],
  ["CODE", 1],
  ["NUMBER", 1]
]);

export const LEGACY_ROC_REASONS = {
  OR: { state: "Odisha", current: "OD" },
  TG: { state: "Telangana", current: "TS" },
  UR: { state: "Uttarakhand", current: "UT" }
};

export const ROC_CODES = {
  AN: { name: "Andaman and Nicobar Islands" },
  AP: { name: "Andhra Pradesh" },
  AR: { name: "Arunachal Pradesh" },
  AS: { name: "Assam" },
  BR: { name: "Bihar" },
  CH: { name: "Chandigarh" },
  CT: { name: "Chhattisgarh" },
  DN: { name: "Dadra and Nagar Haveli" },
  DD: { name: "Daman and Diu" },
  DL: { name: "Delhi (ROC Delhi-I)" },
  DC: { name: "Delhi (ROC Delhi-II)", is2026Split: true, note: "ROC Delhi-II code introduced effective 16 Feb 2026 under MCA notification S.O. 4850(E)." },
  GA: { name: "Goa" },
  GJ: { name: "Gujarat" },
  HR: { name: "Haryana" },
  HP: { name: "Himachal Pradesh" },
  JK: { name: "Jammu and Kashmir" },
  JH: { name: "Jharkhand" },
  KA: { name: "Karnataka" },
  KL: { name: "Kerala" },
  LH: { name: "Ladakh", note: "Some older companies registered in Ladakh may carry JK." },
  LD: { name: "Lakshadweep" },
  MP: { name: "Madhya Pradesh" },
  MH: { name: "Maharashtra (ROC Mumbai-I)" },
  PN: { name: "Maharashtra (ROC Pune)" },
  MR: { name: "Maharashtra (ROC Mumbai-II, Navi Mumbai)", is2026Split: true, note: "ROC Mumbai-II (Navi Mumbai) code introduced effective 16 Feb 2026 under S.O. 4850(E)." },
  ME: { name: "Maharashtra (ROC Nagpur)", is2026Split: true, note: "ROC Nagpur code introduced effective 16 Feb 2026 under S.O. 4850(E)." },
  MN: { name: "Manipur" },
  ML: { name: "Meghalaya" },
  MZ: { name: "Mizoram" },
  NL: { name: "Nagaland" },
  OD: { name: "Odisha" },
  OR: { name: "Odisha (legacy)", isLegacy: true },
  PY: { name: "Puducherry" },
  PB: { name: "Punjab" },
  RJ: { name: "Rajasthan" },
  SK: { name: "Sikkim", note: "Some older Sikkim entities carry WB." },
  TN: { name: "Tamil Nadu (ROC Chennai)" },
  TZ: { name: "Tamil Nadu (ROC Coimbatore)" },
  TS: { name: "Telangana" },
  TG: { name: "Telangana (legacy)", isLegacy: true },
  TR: { name: "Tripura" },
  UP: { name: "Uttar Pradesh (ROC UP-I)" },
  UW: { name: "Uttar Pradesh (ROC UP-II, Noida)", is2026Split: true, note: "ROC UP-II (Noida) code introduced effective 16 Feb 2026 under S.O. 4850(E)." },
  UT: { name: "Uttarakhand" },
  UR: { name: "Uttarakhand (legacy)", isLegacy: true },
  WB: { name: "West Bengal (ROC Kolkata-I)" },
  WR: { name: "West Bengal (ROC Kolkata-II)", is2026Split: true, note: "ROC Kolkata-II code introduced effective 16 Feb 2026 under S.O. 4850(E)." }
};

export const CLASS_CODES = {
  PTC: { name: "Private Limited Company", isPrivate: true },
  PLC: { name: "Public Limited Company", isPrivate: false },
  OPC: { name: "One Person Company", isPrivate: true },
  NPL: { name: "Section 8 Not-for-Profit", isPrivate: false },
  FTC: { name: "Foreign Subsidiary (Private)", isPrivate: true },
  FLC: { name: "Foreign Subsidiary (Public)", isPrivate: false },
  GOI: { name: "Central Government Company", isPrivate: false },
  SGC: { name: "State Government Company", isPrivate: false },
  GAP: { name: "Public Guarantee Company", isPrivate: false },
  GAT: { name: "Private Guarantee Company", isPrivate: true },
  ULL: { name: "Public Unlimited Company", isPrivate: false },
  ULT: { name: "Private Unlimited Company", isPrivate: true }
};

export const KNOWN_NIC = {
  "62011": "Custom software development (NIC-2008)",
  "62013": "Software support & maintenance (NIC-2008)",
  "72900": "Other computer related activities (NIC-2004)",
  "74999": "Other professional, scientific & technical activities",
  "64200": "Holding company activities",
  "46900": "Non-specialised wholesale trade",
  "47110": "Retail sale in non-specialised stores",
  "85110": "Legacy code (older records may retain legacy NIC mapping)"
};

export const SAMPLE_INPUT = [
  "L17110MH1973PLC019786",
  "L85110KA1981PLC013115",
  "U62013MH2023PTC411571",
  "U62011UW2026PTC000001",
  "U62013OR2010PTC012345",
  "U62013TG2015PTC012345",
  "U62013UR2012PTC012345",
  `U62013MH${NEXT_YEAR}PTC012345`,
  "AAA-1234",
  "AAA1234",
  "SHORT123",
  "X17110MH1973PLC019786",
  "L62013DL2022PTC123456",
  "F01234"
].join("\n");