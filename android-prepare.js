const fs = require('fs');
const path = require('path');

const root = __dirname;
const web = path.join(root, 'www');
fs.rmSync(web, { recursive: true, force: true });
fs.mkdirSync(web, { recursive: true });

for (const file of ['index.html', 'social.js', 'icon.png', 'testemp3.mp3']) {
  const source = path.join(root, file);
  if (fs.existsSync(source)) fs.copyFileSync(source, path.join(web, file));
}
console.log('INVICTO web files copied to www/ for Capacitor.');
