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

## 2026-12-08 — Major Color Selection Algorithm update

The new Listing and related improvements have moved from the temporary test build into the stable Color Selection Algorithm website. The public repository now contains the stable HTML and its paired JavaScript file; temporary testing files have been removed.

### Added and updated

- Added an **Actual selection** value to each Listing entry so the recorded winner is visible alongside the target color.
- Added an individual **Switch** control for each two-color tie or rerun entry, allowing the recorded winner to be changed independently for each run.
- Added large Red, Blue, and Yellow win totals. Counts display normally through 5, then use `5 (+extra)`.
- Arranged the eight saved cells in two rows of four. Double-input cells retain their animated magenta outline and pair number in each saved run.
- Added **Reverse** to remove the newest saved run and **Erase** to clear all saved runs.
- Kept long run histories scrolling inside the Listing on wide desktop layouts.

### Fixes

- Reruns now record a winner even when neither finalist matches the selected target. Matching finalists record their shared color; different non-target finalists get a selectable winner and their own **Switch** control.
- Saved double-input pair information with each run so the Listing highlights the correct cells and sequence numbers.
- Updated the stable page and JavaScript together so the production HTML includes all controls required by the promoted Listing behavior.

## 2026-12-08 — Compatible standalone editions

- Added a new Compatible/ folder with both websites as single-file HTML pages. Each page has its calculation JavaScript embedded, so it opens without a separate script file and can be saved for offline use.
- Kept the paired HTML and JavaScript files in outputs/ for users who want to inspect or debug the calculation code.
- Updated OPENING-GUIDE.md with download, extraction, and launch instructions for desktop, Android, and iPhone/iPad, including what to try if a mobile browser blocks local HTML pages.

## 2026-12-12 — Stable color algorithm and desktop layout

- Promoted the latest cell-five guidance from the testing build to both stable Color Selection Algorithm editions.
- When the target color is in cell 1 and the first four cells meet the new early-lead condition, cell 5 now shows the allowed choices as **OPTIONAL** in blue; if all first four are the target color (or the first three match and cell 4 is still open), all three colors are optional.
- When cell 1 is a different color and the target must reach cell 5, the choice table now labels the target color **MUST**.
- Changed the desktop workspace split to 40:60, giving the input/listing column 40% and the live guidance column 60%. Narrower layouts keep their existing responsive behavior.
- Updated the paired output HTML/JavaScript and the self-contained Compatible HTML page so the repository editions stay in sync.

## 2026-12-12 — Separate stylesheets in outputs

- Moved the Color Selection Algorithm and Attribute Calculator styles into standalone `.css` files inside their existing `outputs/` folders.
- Each output website now has three neighboring files: HTML, CSS, and JavaScript. The HTML links to its local stylesheet and calculation script.
- Updated the opening guide, repository README, and outputs README to explain the three-file layout and keep-together requirement.
