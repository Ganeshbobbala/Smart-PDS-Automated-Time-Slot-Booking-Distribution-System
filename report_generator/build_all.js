// build_all.js - Assembles Report_Source.md from all chapter modules
const fs = require('fs');
const path = require('path');

const frontAndBack = require('./front_and_back_matter');
const ch1 = require('./ch1_intro');
const ch2 = require('./ch2_lit_review');
const ch3 = require('./ch3_sys_analysis');
const ch4 = require('./ch4_sys_design');
const ch5 = require('./ch5_implementation');
const ch6 = require('./ch6_testing');
const ch7 = require('./ch7_results');
const ch8 = require('./ch8_conclusion');

console.log('Generating complete Capstone Project Report Markdown...');

const fullMarkdown = [
  frontAndBack.getPreliminaryPagesMarkdown(),
  ch1.getChapter1Markdown(),
  ch2.getChapter2Markdown(),
  ch3.getChapter3Markdown(),
  ch4.getChapter4Markdown(),
  ch5.getChapter5Markdown(),
  ch6.getChapter6Markdown(),
  ch7.getChapter7Markdown(),
  ch8.getChapter8Markdown(),
  frontAndBack.getBackMatterMarkdown()
].join('\n\n---\n\n');

const outputPath = path.join(__dirname, '../PROJECT_REPORT_2026_2027/Report_Source.md');
fs.writeFileSync(outputPath, fullMarkdown, 'utf8');

const words = fullMarkdown.split(/\s+/).length;
const lines = fullMarkdown.split('\n').length;
console.log(`Successfully generated: ${outputPath}`);
console.log(`Total words: ${words}`);
console.log(`Total lines: ${lines}`);
