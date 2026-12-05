// Download OECD composite leading indicators (CLI) and composite business and consumer
// confidence indicators from the OECD Data Explorer SDMX API (https://sdmx.oecd.org/public/rest/,
// no key) into archive/.
//   node scripts/fetch.mjs        (no dependencies; Node 18+)
//
// Dataflow OECD.SDD.STES:DSD_STES@DF_CLI, "Composite leading indicators". Only the monthly,
// amplitude adjusted, OECD harmonised index series are downloaded (key
// .M.LI+BCICP+CCICP.IX._Z.AA.IX._Z.H): the CLI (LI) and the composite business (BCICP) and
// consumer (CCICP) confidence indicators, every area and month. The flow also holds trend
// restored and normalised CLIs, 12-month growth rates and CLI components, which are left out.
//
// Also downloads earlier editions of the amplitude adjusted CLI from OECD's revisions dataflow
// (OECD.SDD.STES:DSD_STES_REVISIONS@DF_STES_REVISIONS, measure LI_AA): the current edition, the
// edition a month earlier and the edition twelve months earlier, from two years before the
// latest month. These show how the latest months are revised.
//
// Writes archive/cli.csv (SDMX-CSV, codes), archive/cli-structure.xml (dataflow, structure,
// codelists), archive/cli-editions.csv (SDMX-CSV with labels), archive/cli-methodology.pdf
// (OECD's methodology document, linked from the dataflow description) and archive/sources.json
// (URL, bytes, sha256, date). Requests carry an identified User-Agent with a project contact.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ARCHIVE = join(dirname(fileURLToPath(import.meta.url)), "..", "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const API = "https://sdmx.oecd.org/public/rest";
const AGENCY = "OECD.SDD.STES";
const FLOW = "DSD_STES@DF_CLI";
const REV_FLOW = "DSD_STES_REVISIONS@DF_STES_REVISIONS";
const KEY = ".M.LI+BCICP+CCICP.IX._Z.AA.IX._Z.H";

const sha = (b) => createHash("sha256").update(b).digest("hex");

// curl, not Node's fetch: OECD answers Node's HTTP/1.1 client with HTTP 500 on the larger files and to
// GitHub Actions runners (the same URL returns 200 to curl). It also rate-limits with 429 or 500, so
// space requests 15 s apart and retry with back-off. Pattern: datasets/plastic-waste-by-country.
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url, accept) {
  await pause(15000);
  const args = ["-sS", "--fail", "--compressed", "-L", "-A", UA];
  if (accept) args.push("-H", `Accept: ${accept}`);
  for (let attempt = 1; ; attempt++) {
    try {
      return execFileSync("curl", [...args, url], { maxBuffer: 256 * 1024 * 1024 });
    } catch (e) {
      if (attempt >= 8) throw new Error(`${url}: ${String(e.stderr ?? e.message).trim()}`);
      await pause(30000 * attempt);
    }
  }
}

async function latestVersion(agency, id) {
  const xml = (await get(`${API}/dataflow/${agency}/${id}/all`)).toString("utf8");
  const versions = [...xml.matchAll(/<structure:Dataflow [^>]*version="([^"]+)"/g)].map((m) => m[1]);
  if (!versions.length) throw new Error(`no versions listed for ${id}`);
  const n = (v) => v.split(".").map(Number);
  versions.sort((a, b) => { const [x, y] = [n(a), n(b)]; for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); } return 0; });
  return { latest: versions.at(-1), all: versions };
}

// "2026-10" plus k months, as YYYYMM (edition codes) or YYYY-MM.
const addMonths = (ym, k, sep = "-") => {
  const [y, m] = ym.split("-").map(Number);
  const t = y * 12 + (m - 1) + k;
  return `${Math.floor(t / 12)}${sep}${String((t % 12) + 1).padStart(2, "0")}`;
};

const files = [];
const save = (name, buf, url, extra = {}) => {
  writeFileSync(join(ARCHIVE, name), buf);
  files.push({ name, url, bytes: buf.length, sha256: sha(buf), ...extra });
};
const checkCSV = (buf, url) => {
  const text = buf.toString("utf8");
  if (!/^(STRUCTURE|DATAFLOW),/.test(text)) throw new Error(`not SDMX-CSV from ${url}: ${text.slice(0, 120)}`);
  return text.trim().split("\n");
};

const { latest: version, all } = await latestVersion(AGENCY, FLOW);
const dataUrl = `${API}/data/${AGENCY},${FLOW},${version}/${KEY}?dimensionAtObservation=AllDimensions&format=csvfile`;
const data = await get(dataUrl);
const lines = checkCSV(data, dataUrl);
const header = lines[0].split(",");
const iM = header.indexOf("MEASURE"), iT = header.indexOf("TIME_PERIOD");
const latestCli = lines.slice(1).map((l) => l.split(",")).filter((r) => r[iM] === "LI").map((r) => r[iT]).sort().at(-1);
save("cli.csv", data, dataUrl, { dataflow: `${AGENCY}:${FLOW}(${version})`, versionsListed: all, key: KEY, rows: lines.length - 1, latestCliMonth: latestCli });
const structureUrl = `${API}/dataflow/${AGENCY}/${FLOW}/${version}?references=descendants`;
save("cli-structure.xml", await get(structureUrl), structureUrl, { dataflow: `${AGENCY}:${FLOW}(${version})` });
console.log(`${FLOW} v${version} (versions listed: ${all.join(", ")}): ${lines.length - 1} observations, latest CLI month ${latestCli}`);

// Editions: the edition published in the month after the latest CLI month carries that month.
const { latest: revVersion } = await latestVersion(AGENCY, REV_FLOW);
const current = addMonths(latestCli, 1, "");
const editions = [addMonths(latestCli, -11, ""), addMonths(latestCli, 0, ""), current];
const revUrl = `${API}/data/${AGENCY},${REV_FLOW},${revVersion}/.M.LI_AA.IX._T.${editions.join("+")}?dimensionAtObservation=AllDimensions&format=csvfilewithlabels&startPeriod=${addMonths(latestCli, -24)}`;
const rev = await get(revUrl);
const revLines = checkCSV(rev, revUrl);
save("cli-editions.csv", rev, revUrl, { dataflow: `${AGENCY}:${REV_FLOW}(${revVersion})`, editions, rows: revLines.length - 1 });
console.log(`${REV_FLOW} v${revVersion}: editions ${editions.join(", ")}, ${revLines.length - 1} observations`);

const methodUrl = "https://www.oecd.org/content/dam/oecd/en/data/methods/OECD-System-of-Composite-Leading-Indicators.pdf";
save("cli-methodology.pdf", await get(methodUrl), methodUrl, { title: "OECD System of Composite Leading Indicators (April 2012)" });

writeFileSync(
  join(ARCHIVE, "sources.json"),
  JSON.stringify({ retrieved: new Date().toISOString().slice(0, 10), userAgent: UA, files }, null, 2) + "\n",
);
