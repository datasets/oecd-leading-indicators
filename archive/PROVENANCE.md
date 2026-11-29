# Provenance

Retrieved 2026-11-29 by `scripts/fetch.mjs` from the OECD Data Explorer SDMX API (https://sdmx.oecd.org/public/rest/). No key is needed. Every request sends `User-Agent: datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`; no personal details.

The archived structure includes the annotation `NonProductionDataflow=true`. Its meaning for this dataflow has not been established; no conclusion about observation quality is inferred from it.

## What was fetched

The dataflow was found by searching OECD's full dataflow list (`/dataflow/all/all/latest`) for the short-term economic statistics flows of `OECD.SDD.STES`: `DSD_STES@DF_CLI`, "Composite leading indicators". The script lists the versions of the dataflow and uses the highest (4.1; 4.0 and 4.1 were listed on 2026-11-29). It downloads only the monthly, amplitude adjusted, OECD harmonised index series of the three composite indicators, with key `.M.LI+BCICP+CCICP.IX._Z.AA.IX._Z.H` (dimensions REF_AREA, FREQ, MEASURE, UNIT_MEASURE, ACTIVITY, ADJUSTMENT, TRANSFORMATION, TIME_HORIZ, METHODOLOGY), as SDMX-CSV with codes, and the structure (dataflow, data structure, codelists, `references=descendants`).

Earlier editions of the CLI come from OECD's revisions dataflow `DSD_STES_REVISIONS@DF_STES_REVISIONS` (version 4.0, the highest listed), measure `LI_AA` ("Composite leading indicator (CLI) amplitude adjusted"), activity `_T`, for three editions: the current one (202611, whose latest month is October 2026), the one a month earlier (202610) and the one twelve months earlier (202511), from October 2024.

| File | What | Query | Observations |
|---|---|---|---|
| `cli.csv` | `OECD.SDD.STES:DSD_STES@DF_CLI` v4.1, "Composite leading indicators" | `.M.LI+BCICP+CCICP.IX._Z.AA.IX._Z.H`, all periods | 66,350 |
| `cli-structure.xml` | the same, structure | `references=descendants` | |
| `cli-editions.csv` | `OECD.SDD.STES:DSD_STES_REVISIONS@DF_STES_REVISIONS` v4.0, "Short-term economic statistics revisions" | `.M.LI_AA.IX._T.202511+202610+202611`, `startPeriod=2024-10` | 1,364 |
| `cli-methodology.pdf` | OECD, "OECD System of Composite Leading Indicators", April 2012, 18 pages, linked from the dataflow description | | |

`sources.json` records each URL, size, sha256 and the retrieval date. Files are stored as downloaded.

OECD's dataflow description (from `cli-structure.xml`, HTML links removed): "The composite leading indicator is a times series, formed by aggregating a variety of component indicators which show a reasonably consistent relationship with a reference series (e.g. industrial production IIP up to March 2012 and since then the reference series is GDP) at turning points. The OECD CLI is designed to provide qualitative information on short-term economic movements, especially at the turning points, rather than quantitative measures. Therefore, the main message of CLI movements over time is the increase or decrease, rather than the amplitude of the changes. The OECD's headline indicator is the amplitude adjusted CLI. In practice, turning points in the de-trended reference series have been found about 4 to 8 months (on average) after the signals of turning points had been detected in the headline CLI. [...] CLIs are calculated for G20 countries plus Spain and 5 zone aggregates. A country CLI comprises a set of component series selected from a wide range of key short-term economic indicators. CLIs, reference series data (see below) and standardised business and consumer confidence indicators are presented in various forms."

The archived data has CLIs for 17 countries, not all G20 members: of the G20 countries, Argentina, Russia and Saudi Arabia have no CLI in this flow (Spain, not a G20 member, has one).

The revisions dataflow description: "Access monthly data snapshots of published short term economic statistics and observe the revisions made to key economic variables. [...] Revisions to time series published in subsequent editions of the Main Economic Indicators publication may be due to practices employed both by the national statistical institutes providing the data and the OECD."

Dimensions in `cli.csv`: every observation has FREQ `M`, UNIT_MEASURE `IX` (index), ACTIVITY `_Z`, ADJUSTMENT `AA` (amplitude adjusted), TRANSFORMATION `IX`, TIME_HORIZ `_Z`, METHODOLOGY `H` (OECD harmonised), OBS_STATUS `A` (normal value), UNIT_MULT `0`, an empty BASE_PER and DECIMALS `2`. MEASURE is `LI` (14,307 observations), `BCICP` (27,432) or `CCICP` (24,611). Values carry up to 7 significant digits.

OECD's CLI web page (https://www.oecd.org/en/data/datasets/oecd-composite-leading-indicators-clis.html) returned HTTP 403 (a Cloudflare challenge) to a scripted request on 2026-11-29 and is not archived.

## What the build does

`scripts/build.mjs` reads the code columns by name, checks that every fixed dimension has the value above, and pivots the three measures into columns, one row per area and month, copying values unchanged. Area names come from OECD's `CL_AREA` codelist. Zone aggregates are a hand-written list (A5M, EA19, EA20, EU, G20, G4E, G7, NAFTA, OECD, OECDE, OECDXEA); any other code must be a three-letter country code in the codelist. It stops on a duplicate, a non-numeric value or one outside 50-150, or if the CLI series do not all end in the same month. For the editions file it checks the fixed dimensions, that each edition ends in the month before the edition, and that the 550 overlapping November 2026 edition (202611) values differ from the main file by at most 0.005 index points.

## Terms of use

OECD's terms page (https://www.oecd.org/en/about/terms-conditions.html) returned HTTP 403 (a Cloudflare challenge) to a scripted request on 2026-11-29, so it is not archived. A fact check for the earlier DataHub dataset `oecd-personal-income-tax` (same date) read it in a browser: section 1 discusses CC BY 4.0 for written content, and section 3 gives separate data reuse terms permitting adaptation and commercial redistribution with attribution, subject to exceptions; it does not explicitly label tables CC BY 4.0. That reading reported no term forbidding automated download or redistribution; check the page in a browser.

## Licence

Package licence: Creative Commons Attribution 4.0 International (CC BY 4.0). Our understanding is that OECD's data terms permit redistribution and adaptation with attribution: https://www.oecd.org/en/about/terms-conditions.html. CC BY 4.0 is our licensing choice for this package, not a quotation of an explicit licence designation for this source table. The OECD Data Explorer links to that page from its copyright notice ("OECD Terms & conditions"). The figures themselves (index values) are facts. Credit: OECD, Composite leading indicators.
