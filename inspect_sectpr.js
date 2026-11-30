const fs = require('fs');

const docXml = fs.readFileSync('PROJECT_REPORT_2026_2027/unpacked_docx/word/document.xml', 'utf8');

const pMatches = docXml.match(/<w:p[\s\S]*?<\/w:p>/g) || [];
for (let i = 0; i < pMatches.length; i++) {
  const p = pMatches[i];
  if (p.includes('<w:sectPr')) {
    const text = (p.match(/<w:t[^>]*>([^<]+)<\/w:t>/g) || []).map(t => t.replace(/<[^>]+>/g, '')).join('').trim();
    // Also look at previous paragraph text
    const prevText = i > 0 ? (pMatches[i-1].match(/<w:t[^>]*>([^<]+)<\/w:t>/g) || []).map(t => t.replace(/<[^>]+>/g, '')).join('').trim() : '';
    console.log(`sectPr at p[${i}]: text="${text.slice(0, 40)}", prevText="${prevText.slice(0, 40)}"`);
  }
}
