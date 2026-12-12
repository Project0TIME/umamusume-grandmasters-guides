# Umamusume Grandmasters Career Guides

Two standalone browser tools for planning a run in Umamusume's Grandmasters career.

## Tools

- **Color Selection Algorithm** — enter the eight bracket colors, choose a target color, and get live route guidance. Includes double-input handling and cell-by-cell recommendations.
- **Attribute Calculator** — enter the bracket colors and attribute picks for Tier 0, Tier 1, and Tier 2 to see the winner and attribute point totals.

The color route and attribute points are calculated independently. The color route determines the bracket winner. Attribute selections determine where points are assigned.

## Open the tools

Open [`index.html`](index.html) in a browser, then choose a tool. No build step or external libraries are required; each tool's folder in `outputs/` contains its HTML, CSS, and JavaScript files. Keep the three files together.

## Files

- [`outputs/color-selection-algorithm/`](outputs/color-selection-algorithm/) — color route page, stylesheet, and calculation script
- [`outputs/attribute-calculator/`](outputs/attribute-calculator/) — attribute point calculator page, stylesheet, and script

This is an unofficial fan-made guide. Umamusume and Grandmasters are referenced to identify the game and career this project supports.

## About this project

Both websites were created entirely with ChatGPT AI. I manually provided and refined the algorithm rules through ChatGPT, which helped implement them in the websites.

## Development status and feedback

- **Attribute Calculator:** Still in development. You may encounter bugs, and the interface still needs UI/UX improvements.
- **Color Selection Algorithm:** Developed and available to use. Some calculation bugs may still occur.

If you find a bug or have feedback about either website, contact me on Discord: **rameria**.
