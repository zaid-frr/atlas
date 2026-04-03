const fs = require('fs');
const logPath = '/.gemini/antigravity/brain/5f568149-0448-4a66-a204-735240d49a2b/.system_generated/logs/overview.txt';
const logContent = fs.readFileSync(logPath, 'utf-8');

const startIndex = logContent.lastIndexOf('<!DOCTYPE html>');
const endIndex = logContent.lastIndexOf('</html>') + 7;
let htmlContent = logContent.substring(startIndex, endIndex);

if (startIndex === -1 || endIndex < 7) {
  console.error('Could not find HTML in log');
  process.exit(1);
}

const styleStart = htmlContent.indexOf('<style>');
const styleEnd = htmlContent.indexOf('</style>') + 8;
const cssContent = htmlContent.substring(styleStart + 7, styleEnd - 8);

const scriptRegex = /<script>([\s\S]*?)<\/script>/g;
let match;
let jsContent = '';
while ((match = scriptRegex.exec(htmlContent)) !== null) {
  jsContent += match[1] + '\n\n';
}

// Fix the bug: Remove the duplicate declaration
jsContent = jsContent.replace(
  /\/\/ Flat legacy array for search compat\s*const cultureData = \[\];/g,
  '// Flat legacy array for search compat\n// FIXED: Duplicate const cultureData removed'
);

let newHtmlContent = htmlContent.replace(/<style>[\s\S]*?<\/style>/, '<link rel="stylesheet" href="/src/index.css">');
newHtmlContent = newHtmlContent.replace(/<script>[\s\S]*?<\/script>/g, '');
newHtmlContent = newHtmlContent.replace('</body>', '<script src="/src/main.js"></script>\n</body>');

fs.writeFileSync('/index.html', newHtmlContent);
fs.writeFileSync('/src/index.css', cssContent);
fs.writeFileSync('/src/main.js', jsContent);

if (fs.existsSync('/src/App.tsx')) fs.unlinkSync('/src/App.tsx');
if (fs.existsSync('/src/main.tsx')) fs.unlinkSync('/src/main.tsx');

const viteConfig = `import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 3000
  }
})`;
fs.writeFileSync('/vite.config.ts', viteConfig);

console.log('Successfully extracted and fixed files!');
