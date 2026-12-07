# How to Open the Tools

## Recommended: download the complete repository

1. On the GitHub repository page, choose **Code → Download ZIP**.
2. Extract the ZIP file and keep its folder structure intact.
3. Open the extracted `index.html` in a browser and choose a tool.

Each tool's HTML page loads a JavaScript file from the same folder. Keep each pair together and keep the JavaScript filename unchanged:

- `outputs/color-selection-algorithm/color-selection-algorithm.html` with `color-selection-algorithm.js`
- `outputs/attribute-calculator/tournament-odds.html` with `tournament-odds.js`

Do not open a `.js` file directly. Open `index.html` or the matching `.html` page.

## If a page opens but does not work

The usual cause is that the HTML page cannot find its matching JavaScript file. Make sure both files are in the same tool folder and their names match the pairs above. If either file is missing, download the complete repository ZIP again and extract it without moving files between folders.

GitHub's file view shows source code; it does not run the website. Download and extract the files before opening them. If your browser blocks the local page, open a terminal in the extracted repository folder and run:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.
