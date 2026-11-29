// Build data/leading-indicators.csv and data/cli-editions.csv from the OECD files in archive/.
//   node scripts/build.mjs        (no dependencies; Node 18+)
//
// leading-indicators.csv: one row per area and month, three OECD series copied unchanged:
//   cli  MEASURE=LI     composite leading indicator, amplitude adjusted (long-term average = 100)
//   bci  MEASURE=BCICP  composite business confidence, amplitude adjusted
//   cci  MEASURE=CCICP  composite consumer confidence, amplitude adjusted
// all with FREQ=M, UNIT_MEASURE=IX, ADJUSTMENT=AA, TRANSFORMATION=IX, METHODOLOGY=H (OECD harmonised).
// Country and zone aggregate rows are kept; area_type says which.
//
// cli-editions.csv: the amplitude adjusted CLI as published in three monthly editions (OECD's
// revisions dataflow, measure LI_AA), so readers can see how the latest months are revised.
//
// The build stops if the structure changes, an area code is unknown, a key is duplicated, a
// value is not a number in a plausible range, the CLI areas do not all end in the same month,
// or the current edition in the revisions dataflow does not match the main dataflow.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const A = (f) => join(ROOT, "archive", f);
const fail = (msg) => { console.error(`build: ${msg}`); process.exit(1); };

function parseCSV(text) {
  const rows = [];
  let row = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field.replace(/\r$/, "")); rows.push(row); row = []; field = ""; }
    else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.length > 1);
}
const table = (file) => {
  const [header, ...body] = parseCSV(readFileSync(A(file), "utf8"));
  const idx = (n) => { const i = header.indexOf(n); if (i < 0) fail(`${file}: missing column ${n}`); return i; };
  return { header, body, idx };
};

// Area names from OECD's area codelist (English names).
const xml = readFileSync(A("cli-structure.xml"), "utf8");
const areaList = xml.match(/<structure:Codelist id="CL_AREA"[\s\S]*?<\/structure:Codelist>/);
if (!areaList) fail("CL_AREA codelist not found");
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'");
const areaName = new Map();
for (const m of areaList[0].matchAll(/<structure:Code id="([^"]+)"[^>]*>([\s\S]*?)<\/structure:Code>/g)) {
  const n = m[2].match(/<common:Name xml:lang="en">([^<]*)<\/common:Name>/);
  if (n) areaName.set(m[1], decode(n[1]));
}

// Zone aggregates in the data (hand-listed so that a new code stops the build).
const AGGREGATES = new Set(["A5M", "EA19", "EA20", "EU", "G20", "G4E", "G7", "NAFTA", "OECD", "OECDE", "OECDXEA"]);
const areaType = (code) => {
  if (!areaName.has(code)) fail(`area ${code} not in CL_AREA`);
  if (AGGREGATES.has(code)) return "aggregate";
  if (!/^[A-Z]{3}$/.test(code)) fail(`unexpected area code ${code}`);
  return "country";
};

// --- Main dataflow ---
const main = table("cli.csv");
const C = Object.fromEntries(["DATAFLOW", "REF_AREA", "FREQ", "MEASURE", "UNIT_MEASURE", "ACTIVITY", "ADJUSTMENT", "TRANSFORMATION", "TIME_HORIZ", "METHODOLOGY", "TIME_PERIOD", "OBS_VALUE", "OBS_STATUS", "UNIT_MULT", "BASE_PER"].map((n) => [n, main.idx(n)]));
const expect = { DATAFLOW: "OECD.SDD.STES:DSD_STES@DF_CLI(4.1)", FREQ: "M", UNIT_MEASURE: "IX", ACTIVITY: "_Z", ADJUSTMENT: "AA", TRANSFORMATION: "IX", TIME_HORIZ: "_Z", METHODOLOGY: "H", OBS_STATUS: "A", UNIT_MULT: "0", BASE_PER: "" };
const COLS = { LI: "cli", BCICP: "bci", CCICP: "cci" };
const rows = new Map(); // area|month -> row
const lastCli = new Map();
for (const r of main.body) {
  for (const [k, v] of Object.entries(expect)) if (r[C[k]] !== v) fail(`cli.csv: ${k}=${r[C[k]]}, expected ${v}`);
  const col = COLS[r[C.MEASURE]];
  if (!col) fail(`unexpected measure ${r[C.MEASURE]}`);
  const area = r[C.REF_AREA], month = r[C.TIME_PERIOD], value = r[C.OBS_VALUE];
  if (!/^(19|20)\d\d-(0[1-9]|1[0-2])$/.test(month)) fail(`bad month ${month}`);
  const v = Number(value);
  if (value === "" || !Number.isFinite(v) || v < 50 || v > 150) fail(`implausible value ${area} ${month} ${col}=${value}`);
  const key = `${area}|${month}`;
  if (!rows.has(key)) rows.set(key, { area_code: area, area: areaName.get(area), area_type: areaType(area), date: `${month}-01`, cli: "", bci: "", cci: "" });
  const row = rows.get(key);
  if (row[col] !== "") fail(`duplicate ${area} ${month} ${col}`);
  row[col] = value;
  if (col === "cli" && (lastCli.get(area) || "") < month) lastCli.set(area, month);
}
const lastMonths = new Set(lastCli.values());
if (lastMonths.size !== 1) fail(`CLI areas end in different months: ${[...lastMonths].join(", ")}`);
const LATEST = [...lastMonths][0];

const sorted = [...rows.values()].sort((a, b) => (a.area_code < b.area_code ? -1 : a.area_code > b.area_code ? 1 : a.date < b.date ? -1 : 1));
const FIELDS = ["area_code", "area", "area_type", "date", "cli", "bci", "cci"];
const esc = (s) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
writeFileSync(join(ROOT, "data", "leading-indicators.csv"), [FIELDS.join(","), ...sorted.map((r) => FIELDS.map((f) => esc(String(r[f]))).join(","))].join("\n") + "\n");

// --- Editions (revisions dataflow) ---
const ed = table("cli-editions.csv");
const E = Object.fromEntries(["STRUCTURE_ID", "REF_AREA", "FREQ", "MEASURE", "UNIT_MEASURE", "ACTIVITY", "EDITION", "TIME_PERIOD", "OBS_VALUE", "OBS_STATUS"].map((n) => [n, ed.idx(n)]));
const expectEd = { STRUCTURE_ID: "OECD.SDD.STES:DSD_STES_REVISIONS@DF_STES_REVISIONS(4.0)", FREQ: "M", MEASURE: "LI_AA", UNIT_MEASURE: "IX", ACTIVITY: "_T", OBS_STATUS: "A" };
const edRows = [];
const seen = new Set();
const cliAreas = new Set(lastCli.keys());
for (const r of ed.body) {
  for (const [k, v] of Object.entries(expectEd)) if (r[E[k]] !== v) fail(`cli-editions.csv: ${k}=${r[E[k]]}, expected ${v}`);
  const area = r[E.REF_AREA], edition = r[E.EDITION], month = r[E.TIME_PERIOD], value = r[E.OBS_VALUE];
  if (!cliAreas.has(area)) fail(`edition area ${area} has no CLI in the main dataflow`);
  if (!/^\d{6}$/.test(edition)) fail(`bad edition ${edition}`);
  const v = Number(value);
  if (value === "" || !Number.isFinite(v) || v < 50 || v > 150) fail(`implausible edition value ${edition} ${area} ${month}=${value}`);
  const key = `${edition}|${area}|${month}`;
  if (seen.has(key)) fail(`duplicate edition row ${key}`);
  seen.add(key);
  edRows.push({ edition: `${edition.slice(0, 4)}-${edition.slice(4)}`, area_code: area, area: areaName.get(area), area_type: areaType(area), date: `${month}-01`, cli: value });
}
// The current edition (published the month after LATEST) must match the main dataflow to 2 decimals.
const [ly, lm] = LATEST.split("-").map(Number);
const currentEdition = lm === 12 ? `${ly + 1}-01` : `${ly}-${String(lm + 1).padStart(2, "0")}`;
let compared = 0;
for (const e of edRows.filter((e) => e.edition === currentEdition)) {
  const m = rows.get(`${e.area_code}|${e.date.slice(0, 7)}`);
  if (!m || m.cli === "") fail(`current edition ${e.area_code} ${e.date} not in main data`);
  if (Math.abs(Number(m.cli) - Number(e.cli)) > 0.0051) fail(`current edition ${e.area_code} ${e.date}: ${e.cli} vs main ${m.cli}`);
  compared++;
}
if (!compared) fail(`no rows for current edition ${currentEdition}`);
const editionsFound = [...new Set(edRows.map((e) => e.edition))].sort();
for (const e of editionsFound) {
  const last = edRows.filter((r) => r.edition === e).map((r) => r.date).sort().at(-1).slice(0, 7);
  const [y, m] = e.split("-").map(Number);
  const expected = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
  if (last !== expected) fail(`edition ${e} ends in ${last}, expected ${expected}`);
}
edRows.sort((a, b) => (a.edition + a.area_code + a.date < b.edition + b.area_code + b.date ? -1 : 1));
const EFIELDS = ["edition", "area_code", "area", "area_type", "date", "cli"];
writeFileSync(join(ROOT, "data", "cli-editions.csv"), [EFIELDS.join(","), ...edRows.map((r) => EFIELDS.map((f) => esc(String(r[f]))).join(","))].join("\n") + "\n");

// --- Summary ---
const count = (col, type) => new Set(sorted.filter((r) => r[col] !== "" && r.area_type === type).map((r) => r.area_code)).size;
console.log(`leading-indicators.csv: ${sorted.length} rows; latest CLI month ${LATEST}`);
for (const c of ["cli", "bci", "cci"]) console.log(`  ${c}: ${sorted.filter((r) => r[c] !== "").length} values, ${count(c, "country")} countries, ${count(c, "aggregate")} aggregates, ${sorted.filter((r) => r[c] !== "").map((r) => r.date).sort()[0]} to ${sorted.filter((r) => r[c] !== "").map((r) => r.date).sort().at(-1)}`);
console.log(`cli-editions.csv: ${edRows.length} rows; editions ${editionsFound.join(", ")}; current edition matches main data for ${compared} values`);
