const fs = require('fs');
const path = require('path');

const htmlContent = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const jsContent = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');

// Mock a minimal DOM environment
const { JSDOM } = require('jsdom');
const dom = new JSDOM(htmlContent, { runScripts: "dangerously" });
const { window } = dom;
const { document } = window;

// Expose globals for app.js
global.window = window;
global.document = document;
global.localStorage = {
  getItem: () => null,
  setItem: () => null,
  removeItem: () => null
};
global.navigator = window.navigator;

// Track errors
window.addEventListener('error', (event) => {
  console.error('❌ Browser Console Error:', event.error);
});

console.log('Loading app.js in Mock DOM...');
try {
  // Run app.js content
  eval(jsContent);
  console.log('✅ app.js loaded without initial errors!');

  // Find buttons and inputs
  const btnNext = document.getElementById('btn-goto-step2');
  const nameInput = document.getElementById('user-name');
  const emailInput = document.getElementById('user-email');

  console.log('btnNext found:', !!btnNext);
  console.log('nameInput found:', !!nameInput);
  console.log('emailInput found:', !!emailInput);

  // Fill in inputs
  nameInput.value = 'Jane Doe';
  emailInput.value = 'jane@example.com';

  console.log('Clicking btnNext...');
  btnNext.click();

  const step1 = document.getElementById('form-step-1');
  const step2 = document.getElementById('form-step-2');

  console.log('Step 1 active class:', step1.classList.contains('active'));
  console.log('Step 2 active class:', step2.classList.contains('active'));

  if (step2.classList.contains('active')) {
    console.log('🎉 SUCCESS: Transitioned to Step 2!');
  } else {
    console.error('❌ FAILED: Form did not transition to Step 2.');
  }

} catch (err) {
  console.error('❌ JavaScript Execution Crash:', err);
}
