const fs = require('node:fs/promises');
const fsSync = require('node:fs');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const runFile = promisify(execFile);
const profilePath = 'p/hayato/index.html';
const commitMessage = 'Mettre à jour le profil hayato';

function findRepository(directory) {
  return [path.join(directory, 'profilio-publish'), path.dirname(directory)]
    .find((candidate) => fsSync.existsSync(path.join(candidate, '.git')) && fsSync.existsSync(path.join(candidate, profilePath)));
}

function createPublisher(directory) {
  const repo = findRepository(directory);
  let busy = false;
  async function git(...args) {
    const result = await runFile('git', ['-C', repo, ...args], { windowsHide: true, timeout: 120000, maxBuffer: 1024 * 1024 });
    return result.stdout.trim();
  }
  async function publish(html) {
    if (!repo) throw new Error('Le dossier GitHub de Profilio est introuvable.');
    if (busy) throw new Error('Une publication est déjà en cours.');
    busy = true;
    try {
      if (await git('branch', '--show-current') !== 'main') throw new Error('Le dossier GitHub doit être sur la branche main.');
      const changes = await git('status', '--porcelain');
      if (changes && changes.split(/\r?\n/).some((line) => line.slice(3) !== profilePath)) {
        throw new Error('Le dossier GitHub contient d’autres modifications. Publication interrompue pour les conserver.');
      }
      await git('fetch', 'origin');
      if (Number(await git('rev-list', '--count', 'HEAD..origin/main'))) throw new Error('Le dossier GitHub a changé. Mets-le à jour avant de publier.');
      const ahead = Number(await git('rev-list', '--count', 'origin/main..HEAD'));
      if (ahead) {
        const message = await git('log', '-1', '--format=%s');
        const files = await git('diff', '--name-only', 'origin/main', 'HEAD');
        if (ahead !== 1 || message !== commitMessage || files !== profilePath) throw new Error('Le dossier contient des envois Git en attente. Publication interrompue.');
        await git('push', 'origin', 'main');
      }
      await fs.writeFile(path.join(repo, profilePath), html, 'utf8');
      await git('add', '--', profilePath);
      if (await git('diff', '--cached', '--name-only', '--', profilePath)) {
        await git('-c', 'user.name=Profilio', '-c', 'user.email=profilio@users.noreply.github.com', 'commit', '--only', '-m', commitMessage, '--', profilePath);
      }
      await git('push', 'origin', 'main');
    } finally { busy = false; }
  }
  return { available: Boolean(repo), publishedPath: repo && path.join(repo, profilePath), publish };
}

module.exports = { createPublisher };
