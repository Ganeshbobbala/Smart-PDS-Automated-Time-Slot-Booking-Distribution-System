const fs = require('fs');

const docXml = fs.readFileSync('PROJECT_REPORT_2026_2027/unpacked_docx/word/document.xml', 'utf8');
const pMatches = docXml.match(/<w:p[\s\S]*?<\/w:p>/g) || [];

console.log('Front matter total paragraphs:', 481);
for (let i = 0; i < 481; i++) {
  const p = pMatches[i];
  const text = (p.match(/<w:t[^>]*>([^<]+)<\/w:t>/g) || []).map(t => t.replace(/<[^>]+>/g, '')).join('').trim();
  const hasDrawing = p.includes('<w:drawing') || p.includes('<w:pict');
  const hasSectPr = p.includes('<w:sectPr');
  const hasPageBreak = p.includes('<w:pageBreakBefore') || p.includes('w:type="page"');

  if (hasSectPr || hasPageBreak || !text) {
    console.log(`p[${i}]: text="${text.slice(0, 30)}", sectPr=${hasSectPr}, pageBreak=${hasPageBreak}, drawing=${hasDrawing}`);
  }
}
