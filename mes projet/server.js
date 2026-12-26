const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/styles.css': ['styles.css', 'text/css; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/assets.js': ['assets.js', 'text/javascript; charset=utf-8'],
  '/profile.css': ['profile.css', 'text/css; charset=utf-8'],
  '/landscape.svg': ['landscape.svg', 'image/svg+xml'],
  '/avatar.svg': ['avatar.svg', 'image/svg+xml']
};

const server = http.createServer((request, response) => {
  const file = files[request.url.split('?')[0]];
  if (!file) { response.writeHead(404); response.end('Page introuvable'); return; }
  fs.readFile(path.join(__dirname, file[0]), (error, contents) => {
    if (error) { response.writeHead(500); response.end('Lecture impossible'); return; }
    response.writeHead(200, { 'Content-Type': file[1] });
    response.end(contents);
  });
});

const port = Number(process.env.PORT) || 4173;
const host = process.env.HOST || (process.env.PORT ? '0.0.0.0' : '127.0.0.1');
server.listen(port, host, () => console.log(`Profilio écoute sur le port ${port}`));
