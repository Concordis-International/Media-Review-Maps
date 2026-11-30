# Concordis Media Review Maps

The public map: **https://concordis-international.github.io/Media-Review-Maps/**

Each month has its own link, for example
`https://concordis-international.github.io/Media-Review-Maps/?month=2026-11`.

## Publishing a new month

1. Fill in the monthly spreadsheet with the usual columns:
   Title, Date, Type, Link, Source Name, Location, Latitude, Longitude.
2. Save it as **CSV UTF-8**, named by year and month, for example `2026-12.csv`.
3. Open the [`data`](data) folder, click **Add file ▸ Upload files**, drag the file in
   and click **Commit changes**.
4. After 1–2 minutes the new month appears first in the map's month selector.

To correct a month, upload a fixed file with the same name: it replaces the old one.
GitHub keeps every earlier version.

## What is in this repository

| Path | What it is | Change it? |
| --- | --- | --- |
| `data/` | One CSV file per month | Yes, every month |
| `settings.js` | Map title, colour of each Type, first month | Rarely |
| `index.html`, `resources/`, `layers/`, `styles/`, `webfonts/` | The map itself (exported from QGIS with qgis2web, then adapted) | No |

A row without valid Latitude and Longitude is not drawn; the count of such rows is
shown next to the month selector. A Type that is not listed in `settings.js` is drawn in grey.
