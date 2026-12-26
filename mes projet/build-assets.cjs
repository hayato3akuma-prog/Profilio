const fs = require('node:fs');
const svg = (file) => 'data:image/svg+xml;base64,' + fs.readFileSync(file).toString('base64');
const assets = { landscape: svg('landscape.svg'), avatar: svg('avatar.svg'), css: fs.readFileSync('profile.css', 'utf8') };
fs.writeFileSync('assets.js', 'const PROFILE_ASSETS = ' + JSON.stringify(assets) + ';\n');
