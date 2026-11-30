const fs = require('fs');

const docXml = fs.readFileSync('PROJECT_REPORT_2026_2027/unpacked_docx/word/document.xml', 'utf8');
const pMatches = docXml.match(/<w:p[\s\S]*?<\/w:p>/g) || [];

// Find where REFERENCES begins
let refIndex = -1;
for (let i = 0; i < pMatches.length; i++) {
  if (pMatches[i].includes('REFERENCES</w:t>')) {
    refIndex = i;
    break;
  }
}

console.log('REFERENCES begins at pIndex:', refIndex);
console.log('Total paragraphs:', pMatches.length);

for (let i = refIndex; i < pMatches.length; i++) {
  const p = pMatches[i];
  const text = (p.match(/<w:t[^>]*>([^<]+)<\/w:t>/g) || []).map(t => t.replace(/<[^>]+>/g, '')).join('').trim();
  const hasSectPr = p.includes('<w:sectPr');
  const hasPageBreak = p.includes('<w:pageBreakBefore') || p.includes('w:type="page"');

  if (hasSectPr || hasPageBreak || !text) {
    console.log(`p[${i}]: text="${text.slice(0, 30)}", sectPr=${hasSectPr}, pageBreak=${hasPageBreak}`);
  }
}
