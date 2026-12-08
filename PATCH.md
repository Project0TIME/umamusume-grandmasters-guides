# Patch log

## 2026-12-07

- Cell choices that cannot let the target win are marked **AVOID**; **NOT RECOMMENDED** is reserved for choices where a winning route remains possible.
- Long cell-choice labels and details wrap within their table columns.
- On wide desktop layouts, the information button opens the rules in a centered overlay with a blurred backdrop. Close it with the **X** button, by clicking outside the popup, or by pressing **Escape**.
- Mobile and narrower layouts keep the existing inline rules display.
- Renamed this log from `patch.txt` to `PATCH.md` so GitHub renders it as Markdown.
- Moved each website's JavaScript into a separate `.js` file and linked it from the matching HTML page.
- Grouped each tool's HTML and JavaScript files into its own folder and updated the site links.
- Added an opening and troubleshooting guide explaining how to keep each HTML page paired with its JavaScript file.

## 2026-12-08 — Color Selection testing updates

### Added and updated

- Added the test-only inline build, plus an external-script test page and its matching JavaScript file under `testing/`.
- Updated the Listing with an **Actual selection** for each run and a separate **Switch** button for each two-color tie or rerun outcome.
- Added large Red, Blue, and Yellow win totals. Counts display normally through 5, then use `5 (+extra)`.
- Arranged the eight saved cells in two rows of four. Double-input cells keep their magenta animated outline and pair number in each saved run.
- Added **Reverse** to remove the newest saved run and **Erase** to clear all saved runs.
- Kept long run histories scrolling inside the Listing on wide desktop layouts.

### Fixes

- Reruns now record a winner in the Listing even when neither finalist matches the selected target. Matching finalists record their shared color; different non-target finalists receive a selectable winner with a per-run **Switch** button.
- Saved double-input pair information with each run so the Listing highlights the correct cells and sequence numbers.
- Synced the external-script test page's markup and styles with the inline test page so its JavaScript has all the required Listing elements.
