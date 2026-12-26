const fs = require('node:fs');
const path = require('node:path');
require('./build-assets.cjs');

const destination = path.join(__dirname, 'public-site');
fs.mkdirSync(destination, { recursive: true });
for (const file of ['index.html', 'app.js', 'share-fix.js', 'publish-ui.js', 'assets.js', 'styles.css', 'profile.css', 'avatar.svg', 'landscape.svg']) {
  fs.copyFileSync(path.join(__dirname, file), path.join(destination, file));
}
console.log('Les fichiers du site statique sont prêts dans public-site.');
