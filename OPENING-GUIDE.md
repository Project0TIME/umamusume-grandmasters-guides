# Opening the Tools

This repository provides two ways to use the websites:

- **Compatible/** contains self-contained HTML pages with their JavaScript built in. Use these on mobile or when you want a single file that opens without a separate script.
- **outputs/** contains separate HTML, CSS, and JavaScript files for each website. Use these when you want to inspect or debug the code. Keep all three files together in the website folder.

## Open on a computer

1. On the GitHub repository page, choose **Code → Download ZIP**.
2. Extract the ZIP file and keep its folders intact.
3. Open index.html in a browser and choose a tool, or open a page directly:
   - Compatible/color-selection-algorithm.html
   - Compatible/attribute-calculator.html

The Compatible pages are standalone. Their calculation scripts are embedded in the HTML, so you do not need to download or place a separate JavaScript file beside them. They also work offline after you download them.

For debugging, open the HTML file in outputs/ and keep its matching CSS and JavaScript files in the same folder with their original names:

- outputs/color-selection-algorithm/: color-selection-algorithm.html, color-selection-algorithm.css, and color-selection-algorithm.js
- outputs/attribute-calculator/: tournament-odds.html, tournament-odds.css, and tournament-odds.js

Do not open a JavaScript file directly. GitHub's file view displays source code; it does not run the website.

## Open on Android

1. Download the repository ZIP in your mobile browser.
2. Open the ZIP in the Files app or another archive tool and extract it.
3. In the extracted Compatible folder, tap the HTML page you want.
4. If Android asks which app to use, choose Chrome or another current browser.

The Compatible pages need no separate JavaScript download and can be used offline once extracted.

## Open on iPhone or iPad

1. Download the repository ZIP in Safari.
2. In the Files app, open Downloads, tap the ZIP, and wait for it to extract.
3. Open the extracted Compatible folder and tap the HTML page.
4. If Files shows a preview that does not run the calculator, use Share to open it in a browser that supports local HTML pages. If your browser does not allow local pages to run scripts, serve the extracted folder with a trusted local web-server app and open its local address in Safari.

## If a page opens but does not work

For an outputs page, the usual cause is that its HTML cannot find the matching CSS or JavaScript file. Make sure all three files remain in the same tool folder and keep their names unchanged. If one is missing, download and extract the complete repository ZIP again.

For a self-contained page in Compatible/, no paired script is needed. If your browser blocks local pages, serve the extracted repository with a local web server instead. On a computer, open a terminal in the extracted repository folder and run: python -m http.server 8000. Then open http://localhost:8000 in that browser.
