// md_to_docx_xml.js - Converts structured markdown text into OpenXML WordprocessingML
const fs = require('fs');
const path = require('path');

const drawings = JSON.parse(fs.readFileSync(path.join(__dirname, 'extracted_drawings.json'), 'utf8'));

// Mapping figure names to drawing keys in drawings map
const figureMap = {
  '4.1': 'rId9',
  '4.2': 'rId10',
  '4.3': 'rId11',
  '4.4': 'rId12',
  '4.5': 'rId13',
  '4.6': 'rId14',
  '4.7': 'rId15',
  '4.8': 'rId16',
  '4.9': 'rId17',
  '4.10': 'rId18',
  '4.11': 'rId19',
  '4.12': 'rId21',
  '7.1': 'rId26',
  '7.2': 'rId27',
  '7.3': 'rId28',
  '7.4': 'rId29',
  '7.5': 'rId30',
  '7.6': 'rId31',
  '7.7': 'rId32',
  '7.8': 'rId33',
  '7.9': 'rId34',
  '7.10': 'rId36'
};

function escapeXml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function renderRuns(text) {
  if (!text) return '';
  
  const tokens = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\$[^$]+\$)/g;
  let lastIndex = 0;
  let match;
  
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', val: text.substring(lastIndex, match.index) });
    }
    const m = match[0];
    if (m.startsWith('**') && m.endsWith('**')) {
      tokens.push({ type: 'bold', val: m.slice(2, -2) });
    } else if (m.startsWith('*') && m.endsWith('*')) {
      tokens.push({ type: 'italic', val: m.slice(1, -1) });
    } else if (m.startsWith('`') && m.endsWith('`')) {
      tokens.push({ type: 'code', val: m.slice(1, -1) });
    } else if (m.startsWith('$') && m.endsWith('$')) {
      tokens.push({ type: 'math', val: m.slice(1, -1) });
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    tokens.push({ type: 'text', val: text.substring(lastIndex) });
  }

  let xml = '';
  for (const t of tokens) {
    const cleanText = escapeXml(t.val);
    if (!cleanText) continue;
    if (t.type === 'bold') {
      xml += `<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:b/><w:sz w:val="24"/></w:rPr><w:t xml:space="preserve">${cleanText}</w:t></w:r>`;
    } else if (t.type === 'italic') {
      xml += `<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:i/><w:sz w:val="24"/></w:rPr><w:t xml:space="preserve">${cleanText}</w:t></w:r>`;
    } else if (t.type === 'code') {
      xml += `<w:r><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/><w:shd w:fill="F0F4F8"/><w:sz w:val="21"/><w:color w:val="2C3E50"/></w:rPr><w:t xml:space="preserve">${cleanText}</w:t></w:r>`;
    } else if (t.type === 'math') {
      xml += `<w:r><w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/><w:i/><w:sz w:val="24"/><w:color w:val="1E3C72"/></w:rPr><w:t xml:space="preserve">${cleanText}</w:t></w:r>`;
    } else {
      xml += `<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:sz w:val="24"/></w:rPr><w:t xml:space="preserve">${cleanText}</w:t></w:r>`;
    }
  }
  return xml;
}

function convertMarkdownToDocxXml(markdown) {
  const lines = markdown.split('\n');
  let bodyXml = '';
  let inCodeBlock = false;
  let codeBuffer = [];
  let inTable = false;
  let tableRows = [];
  let isFirstChapter = true;

  function flushCodeBlock() {
    if (codeBuffer.length === 0) return;
    for (const codeLine of codeBuffer) {
      const clean = escapeXml(codeLine);
      bodyXml += `<w:p><w:pPr><w:pStyle w:val="Normal"/><w:pBdr><w:left w:val="single" w:sz="18" w:space="15" w:color="1E3C72"/></w:pBdr><w:shd w:fill="F8F9FA"/><w:spacing w:line="220" w:lineRule="auto" w:before="0" w:after="0"/><w:ind w:left="280" w:right="280"/><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/><w:sz w:val="19"/><w:color w:val="2C3E50"/></w:rPr></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/><w:sz w:val="19"/><w:color w:val="2C3E50"/></w:rPr><w:t xml:space="preserve">${clean}</w:t></w:r></w:p>`;
    }
    codeBuffer = [];
  }

  function flushTable() {
    if (tableRows.length === 0) return;
    const headerRow = tableRows[0];
    const dataRows = tableRows.slice(1).filter(row => !row[0].includes('---'));

    bodyXml += `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:jc w:val="center"/><w:tblBorders><w:top w:val="single" w:sz="8" w:space="0" w:color="465469"/><w:left w:val="single" w:sz="8" w:space="0" w:color="465469"/><w:bottom w:val="single" w:sz="8" w:space="0" w:color="465469"/><w:right w:val="single" w:sz="8" w:space="0" w:color="465469"/><w:insideH w:val="single" w:sz="6" w:space="0" w:color="D0D7DE"/><w:insideV w:val="single" w:sz="6" w:space="0" w:color="D0D7DE"/></w:tblBorders><w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tblCellMar></w:tblPr>`;

    // Render header row
    bodyXml += `<w:tr><w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>`;
    for (const cell of headerRow) {
      bodyXml += `<w:tc><w:tcPr><w:shd w:fill="EBF2FA"/><w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:line="240" w:lineRule="auto" w:before="40" w:after="40"/><w:rPr><w:rFonts w:ascii="Times New Roman"/><w:b/><w:sz w:val="21"/><w:color w:val="1E3C72"/></w:rPr></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman"/><w:b/><w:sz w:val="21"/><w:color w:val="1E3C72"/></w:rPr><w:t xml:space="preserve">${escapeXml(cell)}</w:t></w:r></w:p></w:tc>`;
    }
    bodyXml += `</w:tr>`;

    // Render data rows
    for (let r = 0; r < dataRows.length; r++) {
      const row = dataRows[r];
      const bg = r % 2 === 1 ? '<w:shd w:fill="F9FBFD"/>' : '';
      bodyXml += `<w:tr><w:trPr><w:cantSplit/></w:trPr>`;
      for (const cell of row) {
        const cellRuns = renderRuns(cell);
        bodyXml += `<w:tc><w:tcPr>${bg}<w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:line="240" w:lineRule="auto" w:before="30" w:after="30"/><w:rPr><w:rFonts w:ascii="Times New Roman"/><w:sz w:val="20"/></w:rPr></w:pPr>${cellRuns}</w:p></w:tc>`;
      }
      bodyXml += `</w:tr>`;
    }

    bodyXml += `</w:tbl>`;
    tableRows = [];
  }

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    // Handle Code Blocks
    if (line.startsWith('```')) {
      if (inCodeBlock) {
        flushCodeBlock();
        inCodeBlock = false;
      } else {
        if (inTable) { flushTable(); inTable = false; }
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeBuffer.push(rawLine);
      continue;
    }

    // Handle Tables
    if (line.startsWith('|') && line.endsWith('|')) {
      inTable = true;
      const cells = line.split('|').slice(1, -1).map(c => c.trim());
      tableRows.push(cells);
      continue;
    } else if (inTable) {
      flushTable();
      inTable = false;
    }

    // Skip empty lines to prevent blank paragraphs
    if (!line) {
      continue;
    }

    // Handle Figure Insert Placeholders
    const figMatch = line.match(/^\*\s*\(\s*Insert Figure ([0-9]+\.[0-9]+):\s*([\s\S]+?)\s*\)\s*\*$/);
    if (figMatch) {
      const figNum = figMatch[1];
      const figCaption = `Figure ${figNum}: ${figMatch[2].trim()}`;
      const drawingKey = figureMap[figNum];

      if (drawingKey && drawings[drawingKey]) {
        // Insert exact image drawing paragraph
        bodyXml += drawings[drawingKey].xml;
        // Insert centered caption paragraph
        bodyXml += `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="80" w:after="160"/><w:rPr><w:rFonts w:ascii="Times New Roman"/><w:b/><w:sz w:val="21"/><w:color w:val="465469"/></w:rPr></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman"/><w:b/><w:sz w:val="21"/><w:color w:val="465469"/></w:rPr><w:t xml:space="preserve">${escapeXml(figCaption)}</w:t></w:r></w:p>`;
      }
      continue;
    }

    // Handle Chapter Headings (Heading 1)
    if (line.startsWith('### CHAPTER ') || line.startsWith('### REFERENCES') || line.startsWith('### APPENDIX ')) {
      const title = line.replace(/^###\s*/, '').trim();
      // Chapter 1 follows the front matter section break, so do NOT add pageBreakBefore on Chapter 1 (prevents blank page)
      // Subsequent chapters DO get pageBreakBefore so each begins on a new page!
      const pageBreak = (title.startsWith('CHAPTER I:') && isFirstChapter) ? '' : '<w:pageBreakBefore/>';
      isFirstChapter = false;

      bodyXml += `<w:p><w:pPr><w:pStyle w:val="Heading1"/>${pageBreak}<w:spacing w:before="360" w:after="240"/><w:jc w:val="center"/><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:b/><w:sz w:val="32"/><w:color w:val="111726"/></w:rPr></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:b/><w:sz w:val="32"/><w:color w:val="111726"/></w:rPr><w:t xml:space="preserve">${escapeXml(title)}</w:t></w:r></w:p>`;
      continue;
    }

    // Handle Section Headings (Heading 2: e.g. #### 1.1 ...)
    if (line.startsWith('#### ')) {
      const title = line.replace(/^####\s*/, '').trim();
      bodyXml += `<w:p><w:pPr><w:pStyle w:val="Heading2"/><w:keepNext/><w:spacing w:before="240" w:after="100"/><w:jc w:val="left"/><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:b/><w:sz w:val="28"/><w:color w:val="1E3C72"/></w:rPr></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:b/><w:sz w:val="28"/><w:color w:val="1E3C72"/></w:rPr><w:t xml:space="preserve">${escapeXml(title)}</w:t></w:r></w:p>`;
      continue;
    }

    // Handle Subsection Headings (Heading 3: e.g. ##### 1.1.1 ...)
    if (line.startsWith('##### ')) {
      const title = line.replace(/^#####\s*/, '').trim();
      bodyXml += `<w:p><w:pPr><w:pStyle w:val="Heading3"/><w:keepNext/><w:spacing w:before="180" w:after="80"/><w:jc w:val="left"/><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:b/><w:sz w:val="24"/><w:color w:val="2C3E50"/></w:rPr></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:b/><w:sz w:val="24"/><w:color w:val="2C3E50"/></w:rPr><w:t xml:space="preserve">${escapeXml(title)}</w:t></w:r></w:p>`;
      continue;
    }

    // Handle Numbered List Items (e.g. 1. Item...)
    if (/^[0-9]+\.\s+/.test(line)) {
      const num = line.match(/^([0-9]+\.)\s+/)[1];
      const text = line.replace(/^[0-9]+\.\s+/, '');
      const runs = renderRuns(text);
      bodyXml += `<w:p><w:pPr><w:pStyle w:val="ListParagraph"/><w:spacing w:line="360" w:lineRule="auto" w:before="30" w:after="60"/><w:ind w:left="720" w:hanging="360"/><w:jc w:val="both"/><w:rPr><w:rFonts w:ascii="Times New Roman"/><w:sz w:val="24"/></w:rPr></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman"/><w:b/><w:sz w:val="24"/></w:rPr><w:t xml:space="preserve">${num} </w:t></w:r>${runs}</w:p>`;
      continue;
    }

    // Handle Bullet List Items (e.g. - Item...)
    if (/^-\s+/.test(line) || /^\*\s+/.test(line)) {
      const text = line.replace(/^[-*]\s+/, '');
      const runs = renderRuns(text);
      bodyXml += `<w:p><w:pPr><w:pStyle w:val="ListParagraph"/><w:spacing w:line="360" w:lineRule="auto" w:before="30" w:after="60"/><w:ind w:left="720" w:hanging="360"/><w:jc w:val="both"/><w:rPr><w:rFonts w:ascii="Times New Roman"/><w:sz w:val="24"/></w:rPr></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Symbol"/><w:sz w:val="20"/></w:rPr><w:t> </w:t></w:r>${runs}</w:p>`;
      continue;
    }

    // Standard Body Paragraph: Justified, 1.5 line spacing, 12pt Times New Roman, 5pt after
    const runs = renderRuns(line);
    bodyXml += `<w:p><w:pPr><w:pStyle w:val="Normal"/><w:spacing w:line="360" w:lineRule="auto" w:before="0" w:after="100"/><w:jc w:val="both"/><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:sz w:val="24"/></w:rPr></w:pPr>${runs}</w:p>`;
  }

  if (inCodeBlock) flushCodeBlock();
  if (inTable) flushTable();

  return bodyXml;
}

module.exports = {
  convertMarkdownToDocxXml
};
