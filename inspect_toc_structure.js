const fs = require('fs');

const docXml = fs.readFileSync('PROJECT_REPORT_2026_2027/unpacked_docx/word/document.xml', 'utf8');
const pMatches = docXml.match(/<w:p[\s\S]*?<\/w:p>/g) || [];

for (let i = 150; i <= 230; i++) {
  const p = pMatches[i];
  const text = (p.match(/<w:t[^>]*>([^<]+)<\/w:t>/g) || []).map(t => t.replace(/<[^>]+>/g, '')).join('').trim();
  const hasSectPr = p.includes('<w:sectPr');
  if (text || hasSectPr) {
    console.log(`p[${i}]: text="${text.slice(0, 50)}", sectPr=${hasSectPr}`);
  }
}
