const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { createPublisher } = require('./publish-local.cjs');
const publisher = createPublisher(__dirname);
const publishing = process.argv.includes('--publish') && publisher.available;

const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/styles.css': ['styles.css', 'text/css; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/share-fix.js': ['share-fix.js', 'text/javascript; charset=utf-8'],
  '/publish-ui.js': ['publish-ui.js', 'text/javascript; charset=utf-8'],
  '/assets.js': ['assets.js', 'text/javascript; charset=utf-8'],
  '/profile.css': ['profile.css', 'text/css; charset=utf-8'],
  '/landscape.svg': ['landscape.svg', 'image/svg+xml'],
  '/avatar.svg': ['avatar.svg', 'image/svg+xml']
};

const server = http.createServer((request, response) => {
  const route = request.url.split('?')[0];
  const json = (code, value) => {
    response.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify(value));
  };
  if (route === '/local-publisher' && request.method === 'GET') { json(200, { available: publishing }); return; }
  if (route === '/published-profile' && request.method === 'GET' && publishing) {
    fs.readFile(publisher.publishedPath, (error, contents) => {
      if (error) { json(404, { message: 'Profil introuvable.' }); return; }
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); response.end(contents);
    });
    return;
  }
  if (route === '/publish-profile' && request.method === 'POST' && publishing) {
    if (request.headers.origin !== `http://${request.headers.host}`) { json(403, { message: 'Ouvre l’éditeur local.' }); return; }
    const chunks = []; let size = 0;
    request.on('data', (chunk) => {
      size += chunk.length;
      if (size > 80 * 1024 * 1024) { request.destroy(); return; }
      chunks.push(chunk);
    });
    request.on('end', async () => {
      const html = Buffer.concat(chunks).toString('utf8');
      if (!html.startsWith('<!doctype html>') || !html.includes('profile-card')) { json(400, { message: 'Profil incomplet.' }); return; }
      try { await publisher.publish(html); json(200, { published: true }); }
      catch (error) { json(500, { message: error.message?.startsWith('Le dossier') || error.message?.startsWith('Une publication') ? error.message : 'GitHub est inaccessible. Vérifie la connexion et la connexion à GitHub, puis réessaie.' }); }
    });
    return;
  }
  const file = files[route];
  if (!file) { response.writeHead(404); response.end('Page introuvable'); return; }
  fs.readFile(path.join(__dirname, file[0]), (error, contents) => {
    if (error) { response.writeHead(500); response.end('Lecture impossible'); return; }
    response.writeHead(200, { 'Content-Type': file[1] });
    response.end(contents);
  });
});

const port = Number(process.env.PORT) || 4173;
const host = process.argv.includes('--publish') ? '127.0.0.1' : process.env.HOST || (process.env.PORT ? '0.0.0.0' : '127.0.0.1');
server.listen(port, host, () => {
  console.log(`Profilio écoute sur le port ${port}`);
  if (process.argv.includes('--open')) execFile('explorer.exe', [`http://127.0.0.1:${port}`], () => {});
});
