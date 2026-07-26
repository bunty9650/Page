const fs = require('fs');
const path = require('path');

const htmlContent = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const jsContent = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');

// Regex to find all document.getElementById("...") or document.getElementById('...')
const idRegex = /document\.getElementById\(['"]([^'"]+)['"]\)/g;
let match;
const idsInJs = new Set();

while ((match = idRegex.exec(jsContent)) !== null) {
  idsInJs.add(match[1]);
}

console.log('IDs used in JS:', Array.from(idsInJs));

console.log('\nChecking if IDs exist in index.html:');
let missingCount = 0;
for (const id of idsInJs) {
  const exists = htmlContent.includes(`id="${id}"`) || htmlContent.includes(`id='${id}'`);
  if (!exists) {
    console.error(`❌ Missing ID: "${id}"`);
    missingCount++;
  } else {
    console.log(`✅ ID: "${id}" exists`);
  }
}

if (missingCount > 0) {
  console.log(`\nFound ${missingCount} missing ID(s).`);
  process.exit(1);
} else {
  console.log('\nAll IDs validated successfully!');
}
