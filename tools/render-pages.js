const fs = require('fs');
const path = require('path');
const { PDFParse } = require('pdf-parse');

async function main() {
  const [pdfPath, outDir, startArg, endArg] = process.argv.slice(2);
  if (!pdfPath || !outDir || !startArg || !endArg) {
    console.error('Usage: node render-pages.js <pdfPath> <outDir> <startPage> <endPage>');
    process.exit(1);
  }

  const startPage = Number(startArg);
  const endPage = Number(endArg);
  fs.mkdirSync(outDir, { recursive: true });

  const parser = new PDFParse({ data: fs.readFileSync(pdfPath) });
  for (let pageNumber = startPage; pageNumber <= endPage; pageNumber += 1) {
    const result = await parser.getScreenshot({ partial: [pageNumber], imageDataUrl: false });
    const page = result.pages[0];
    const fileName = `page-${String(pageNumber).padStart(3, '0')}.png`;
    fs.writeFileSync(path.join(outDir, fileName), Buffer.from(page.data));
    console.log(`rendered ${pageNumber}`);
  }
  await parser.destroy();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
