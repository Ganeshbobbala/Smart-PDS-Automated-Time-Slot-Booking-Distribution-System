const fs = require('fs');

const docXml = fs.readFileSync('PROJECT_REPORT_2026_2027/unpacked_docx/word/document.xml', 'utf8');

// Check sectPr
const sectPrMatches = docXml.match(/<w:sectPr[\s\S]*?<\/w:sectPr>/g) || [];
console.log('Total <w:sectPr> in document.xml:', sectPrMatches.length);

// Check empty paragraphs: <w:p><w:pPr>...</w:pPr></w:p> with no text
const pMatches = docXml.match(/<w:p[\s\S]*?<\/w:p>/g) || [];
console.log('Total paragraphs:', pMatches.length);

let emptyPCount = 0;
let pageBreakBeforeCount = 0;
let brPageCount = 0;

for (let i = 0; i < pMatches.length; i++) {
  const p = pMatches[i];
  const text = (p.match(/<w:t[^>]*>([^<]+)<\/w:t>/g) || []).map(t => t.replace(/<[^>]+>/g, '')).join('').trim();
  const hasDrawing = p.includes('<w:drawing') || p.includes('<w:pict');
  const hasPageBreakBefore = p.includes('<w:pageBreakBefore');
  const hasBrPage = p.includes('w:type="page"');
  
  if (hasPageBreakBefore) pageBreakBeforeCount++;
  if (hasBrPage) brPageCount++;

  if (!text && !hasDrawing && !p.includes('<w:sectPr')) {
    emptyPCount++;
  }
}

console.log('Empty paragraphs (no text, no drawing, no sectPr):', emptyPCount);
console.log('Paragraphs with <w:pageBreakBefore/>:', pageBreakBeforeCount);
console.log('Paragraphs with <w:br w:type="page"/>:', brPageCount);
