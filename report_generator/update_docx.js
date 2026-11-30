// update_docx.js - Converts expanded chapters into OpenXML, cleans front-matter, and updates FlowSlot_Project_Report.docx
const fs = require('fs');
const path = require('path');

const ch1 = require('./ch1_intro');
const ch2 = require('./ch2_lit_review');
const ch3 = require('./ch3_sys_analysis');
const ch4 = require('./ch4_sys_design');
const ch5 = require('./ch5_implementation');
const ch6 = require('./ch6_testing');
const ch7 = require('./ch7_results');
const ch8 = require('./ch8_conclusion');
const { convertMarkdownToDocxXml } = require('./md_to_docx_xml');

console.log('1. Generating expanded Chapters 1-8 markdown...');
const chaptersMarkdown = [
  ch1.getChapter1Markdown(),
  ch2.getChapter2Markdown(),
  ch3.getChapter3Markdown(),
  ch4.getChapter4Markdown(),
  ch5.getChapter5Markdown(),
  ch6.getChapter6Markdown(),
  ch7.getChapter7Markdown(),
  ch8.getChapter8Markdown()
].join('\n\n');

console.log('2. Converting chapters markdown to OpenXML WordprocessingML...');
const chaptersXml = convertMarkdownToDocxXml(chaptersMarkdown);
console.log(`Generated chapters XML length: ${chaptersXml.length} characters`);

const docXmlPath = path.join(__dirname, '../PROJECT_REPORT_2026_2027/unpacked_docx/word/document.xml');
let docXml = fs.readFileSync(docXmlPath, 'utf8');

const bodyTag = '<w:body>';
const bodyStartPos = docXml.indexOf(bodyTag) + bodyTag.length;
const headerXml = docXml.substring(0, bodyStartPos);

const ch1TextPos = docXml.indexOf('CHAPTER I: INTRODUCTION');
if (ch1TextPos === -1) {
  throw new Error('CHAPTER I: INTRODUCTION not found in document.xml');
}
const ch1Pos = docXml.lastIndexOf('<w:p>', ch1TextPos);

const refTextPos = docXml.indexOf('REFERENCES</w:t>', ch1Pos);
if (refTextPos === -1) {
  throw new Error('REFERENCES not found after Chapter I in document.xml');
}
const refPos = docXml.lastIndexOf('<w:p>', refTextPos);

console.log('3. Parsing and cleaning front-matter elements...');
const rawFrontXml = docXml.substring(bodyStartPos, ch1Pos);

let pos = 0;
const frontElements = [];
while (pos < rawFrontXml.length) {
  if (rawFrontXml.startsWith('<w:p', pos)) {
    const endP = rawFrontXml.indexOf('</w:p>', pos) + '</w:p>'.length;
    frontElements.push({ type: 'p', xml: rawFrontXml.substring(pos, endP) });
    pos = endP;
  } else if (rawFrontXml.startsWith('<w:tbl', pos)) {
    const endTbl = rawFrontXml.indexOf('</w:tbl>', pos) + '</w:tbl>'.length;
    frontElements.push({ type: 'tbl', xml: rawFrontXml.substring(pos, endTbl) });
    pos = endTbl;
  } else {
    break;
  }
}

const spuriousIndices = [35, 42, 50, 96, 109, 111, 113, 117, 121, 123, 129];
const cleanedFrontElements = [];

for (let i = 0; i < frontElements.length; i++) {
  let el = frontElements[i];
  if (spuriousIndices.includes(i)) {
    const cleanedXml = el.xml.replace(/<w:sectPr[\s\S]*?<\/w:sectPr>/g, '');
    const text = (cleanedXml.match(/<w:t[^>]*>([^<]+)<\/w:t>/g) || []).map(t => t.replace(/<[^>]+>/g, '')).join('').trim();
    const hasDrawing = cleanedXml.includes('<w:drawing') || cleanedXml.includes('<w:pict');
    if (text || hasDrawing) {
      cleanedFrontElements.push(cleanedXml);
    }
    continue;
  }

  if (el.type === 'p') {
    const text = (el.xml.match(/<w:t[^>]*>([^<]+)<\/w:t>/g) || []).map(t => t.replace(/<[^>]+>/g, '')).join('').trim();
    const hasDrawing = el.xml.includes('<w:drawing') || el.xml.includes('<w:pict');
    const hasSectPr = el.xml.includes('<w:sectPr');
    if (!text && !hasDrawing && !hasSectPr) {
      continue;
    }
  }

  cleanedFrontElements.push(el.xml);
}

const cleanedFrontXml = cleanedFrontElements.join('');
const backXml = docXml.substring(refPos);

console.log(`Cleaned front elements: ${frontElements.length} -> ${cleanedFrontElements.length}`);
console.log(`Front sectPr count: ${(cleanedFrontXml.match(/<w:sectPr/g) || []).length}`);
console.log(`Back sectPr count: ${(backXml.match(/<w:sectPr/g) || []).length}`);

const newDocXml = headerXml + cleanedFrontXml + chaptersXml + backXml;
const totalSectPr = (newDocXml.match(/<w:sectPr/g) || []).length;
console.log(`Total sectPr count in new document.xml: ${totalSectPr} (Expected: 8)`);

fs.writeFileSync(docXmlPath, newDocXml, 'utf8');
console.log(`4. Successfully updated ${docXmlPath} (New total XML size: ${newDocXml.length} characters)`);
