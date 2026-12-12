# Cluebound — Document Detective update

Complete project source, including both curated cases, the interactive Evidence Lab, mastery badges and field notebook. This is not a patch. Commit or back up teammate work before merging.

## Run:
Extract the ZIP, open the folder in VS Code and use Live Server, or run `node server.js` and open http://localhost:8080. (No npm installation needed.)

## Try:
1. Open Case library → Import a document.
2. Download the included sample PDF, then upload it; alternatively use a public HTTPS PDF link or pasted study text.
3. Click Generate case preview, check the questions and save the case.
4. Play it like the other cases, collect the three original source excerpts and submit your verdict.

## Limits:
Direct public links require the source host's CORS permission. File uploads are the fallback. Only text-based PDFs (not image-only scans), up to 12 MB and 20 pages, and ten local imported cases. Generated questions reproduce source terms, not AI-generated subject analysis. Review the output. Existing curated case labs remain intact. Imported cases are local snapshots, not cloud-shared or live refreshed.

Bundled PDF.js and license are under vendor/pdfjs. Keep both .mjs files and serve via HTTP(S).
