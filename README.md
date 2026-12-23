The OECD's leading indicator for China has fallen to its lowest since 2020, pointing to slower growth ahead, while the G7's points to activity above its long-term trend. Monthly leading indicators and business and consumer confidence for OECD countries and major economies, from the OECD.

## Coverage and sources

OECD's composite leading indicators (CLI), the OECD's monthly signal of turning points in economic activity, for 17 countries and 5 zone aggregates. Each series runs from its start (1955 for the United States) to November 2026. OECD's composite business confidence and consumer confidence indicators come from the same OECD table. All values are OECD's, unchanged, in two tidy CSVs.

## What stands out

China's indicator fell to 96.5 in November 2026, the latest month and its lowest reading since May 2020. It has dropped about 0.4 points a month since August. The G7's stands at 100.8, a little above its long-term trend and unchanged from October.

Six of the 17 countries are above trend and still rising: France, Germany, India, Mexico, Türkiye and the United States. A year earlier it was 13 of 17 on today's revised figures (14 as first published).

The latest months get revised. Last month's edition had 8 countries above trend and rising in October 2026; this month's has 6 for the same month.

"Above trend and rising" is our descriptive grouping (CLI above its long-term trend, and higher than the month before), not an OECD phase classification. OECD says the CLI's main message is whether it is rising or falling, rather than the size of the change.

## Data

Two CSV files. Source: OECD. Package licence: CC BY 4.0; see Source and licence.

- `data/leading-indicators.csv`: one row per area and month (32,479 rows). Columns: `area_code`, `area`, `area_type` (`country` or `aggregate`), `date` (first day of the month), `cli`, `bci`, `cci`. A cell is empty where OECD has no value for that indicator.
  - `cli`: composite leading indicator, amplitude adjusted (OECD's headline form), 100 = long-term trend. 17 countries (Australia, Brazil, Canada, China, France, Germany, India, Indonesia, Italy, Japan, Korea, Mexico, South Africa, Spain, Türkiye, the United Kingdom, the United States) and 5 aggregates (G7, G20, NAFTA, the major four European countries and the major five Asian economies). Starts range from 1955 (US, NAFTA) to 1994 (India, Indonesia). Every CLI series ends in November 2026.
  - `bci`: composite business confidence, amplitude adjusted. 46 countries and 9 aggregates, from 1950 (US) or later.
  - `cci`: composite consumer confidence, amplitude adjusted. 42 countries and 9 aggregates, from 1960 (US) or later.
- `data/cli-editions.csv`: the CLI as published in three OECD monthly editions, December 2025 (to November 2025), November 2026 (to October 2026) and December 2026 (to November 2026, the edition in the main file), from November 2024 (1,364 rows). Use it to see how much the latest months change between editions.

This is a snapshot of OECD's figures as retrieved on 17 December 2026 (the December 2026 edition); updated monthly (see Upkeep).

## What the indicators are

From OECD's dataflow description (archived): "The composite leading indicator is a times series, formed by aggregating a variety of component indicators which show a reasonably consistent relationship with a reference series (e.g. industrial production IIP up to March 2012 and since then the reference series is GDP) at turning points. The OECD CLI is designed to provide qualitative information on short-term economic movements, especially at the turning points, rather than quantitative measures. Therefore, the main message of CLI movements over time is the increase or decrease, rather than the amplitude of the changes. The OECD's headline indicator is the amplitude adjusted CLI. In practice, turning points in the de-trended reference series have been found about 4 to 8 months (on average) after the signals of turning points had been detected in the headline CLI."

OECD's methodology document (archived, April 2012) says the amplitude adjusted form "allows for 'output-gap' type interpretations", and that "Peaks in the amplitude adjusted series denote that the output-gap has started to decrease". Its charts label the amplitude adjusted series "long-term trend = 100".

The business and consumer confidence indicators are what OECD's dataflow description calls "standardised business and consumer confidence indicators", in the same amplitude adjusted form (OECD harmonised). Their observed values in this snapshot average approximately 100: across all rows here the mean is 99.99 for business confidence and 100.03 for consumer confidence. The archived OECD metadata does not define their construction further.

## Coverage and caveats

- **Revisions.** All archived observations carry OECD's “Normal value” status (A); “provisional” here is our caution about revisions, not an OECD provisional-status flag. OECD publishes a new edition of the CLI every month, and earlier months change between editions. OECD's revisions dataflow says such revisions "may be due to practices employed both by the national statistical institutes providing the data and the OECD". `cli-editions.csv` shows this: compare an area-month across editions. Treat the last few months of any series, and any count built on them, with caution. OECD's CLI web page, which states its own guidance on this, refused scripted requests on 29 November 2026, so its wording is not quoted here.
- **Turning points.** OECD's interpretation is limited to what is quoted above: the direction of movement matters, and turning points in activity have on average followed CLI turning points by about 4 to 8 months. This dataset does not date turning points or classify phases.
- **Comparing indicators.** The archived metadata does not establish that levels are comparable across CLI, business confidence and consumer confidence. Do not interpret equal numerical values as equal economic conditions.
- **Aggregates.** `area_type = aggregate` marks OECD zone aggregates (G7, G20, NAFTA, OECD, OECD Europe, OECD excluding the euro area, EU, Euro area 19 and 20, major four European, major five Asian). Leave them out when counting countries.
- **Uneven ends for confidence.** Some confidence series end before November 2026: business confidence for Russia ends in January 2022 and consumer confidence in May 2023; the Euro area (19 countries) in January 2026; business confidence for India in May 2026 and for Canada in July 2026; the others that stop early are one to three months behind.
- **Precision.** Main-file values are as OECD's API returns them (up to 7 significant digits; OECD's metadata says 2 decimals for display). Edition values are rounded by OECD to 2 decimals. The counts in "What stands out" are the same at either precision.
- **Other forms left out.** The OECD table also holds trend restored and normalised CLIs, 12-month growth rates and CLI component series. They are not included.

## Source and licence

Source: OECD, Composite leading indicators, retrieved from the OECD Data Explorer API, https://sdmx.oecd.org/public/rest/ (dataflow `OECD.SDD.STES:DSD_STES@DF_CLI`, version 4.1, the highest listed; earlier editions from `OECD.SDD.STES:DSD_STES_REVISIONS@DF_STES_REVISIONS`, version 4.0). The same tables can be browsed at https://data-explorer.oecd.org/. OECD's methodology document, "OECD System of Composite Leading Indicators", is archived from its link in the dataflow description. `archive/sources.json` lists the latest requests and checksums; `archive/PROVENANCE.md` describes the first ones, in November 2026.

Licence: Creative Commons Attribution 4.0 International (CC BY 4.0) is our licensing choice for this package, not a quotation of an explicit licence designation for this table. Our assessment is that OECD's data terms permit redistribution and adaptation with attribution: https://www.oecd.org/en/about/terms-conditions.html. Please cite: OECD (2026), Composite leading indicators, https://sdmx.oecd.org/public/rest/ (accessed 2026-12-17). This dataset is a reformatting of OECD's tables and is not an official OECD product.

## Upkeep

Living: a GitHub Actions workflow (`.github/workflows/update.yml`) re-fetches the source every month (17th) and rebuilds `data/`. Source endpoint: dataflows `OECD.SDD.STES:DSD_STES@DF_CLI` and `DSD_STES_REVISIONS@DF_STES_REVISIONS` (the editions file) on the OECD Data Explorer SDMX API (`https://sdmx.oecd.org/public/rest/`, no key). The fetch uses curl, waits 15 seconds between requests and retries when OECD answers 429 or 500. If the data changed and passes the checks, the workflow commits it to main and opens an issue, because this README quotes dated figures that then need updating. The build stops if the structure or the numbers stop making sense. To refresh by hand, run `node scripts/fetch.mjs` and `node scripts/build.mjs`.
