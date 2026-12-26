const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { createPublisher } = require('../publish-local.cjs');
const run = promisify(execFile);

test('publication locale du profil vers un dépôt de test', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'profilio-test-'));
  const repo = path.join(root, 'repo');
  const remote = path.join(root, 'remote.git');
  const git = async (...args) => (await run('git', args, { windowsHide: true })).stdout.trim();
  try {
    await fs.mkdir(path.join(repo, 'p', 'hayato'), { recursive: true });
    await fs.writeFile(path.join(repo, 'p', 'hayato', 'index.html'), 'version initiale');
    await git('init', '--bare', '--initial-branch=main', remote);
    await git('init', '--initial-branch=main', repo);
    await git('-C', repo, 'add', '.');
    await git('-C', repo, '-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-m', 'Initial');
    await git('-C', repo, 'remote', 'add', 'origin', remote);
    await git('-C', repo, 'push', '-u', 'origin', 'main');
    const publisher = createPublisher(path.join(repo, 'mes projet'));
    assert.equal(publisher.available, true);
    await publisher.publish('<!doctype html><div class="profile-card">Profil</div>');
    assert.match(await git('-C', remote, 'show', 'main:p/hayato/index.html'), /Profil/);
    await publisher.publish('<!doctype html><div class="profile-card">Profil modifié</div>');
    assert.match(await git('-C', remote, 'show', 'main:p/hayato/index.html'), /modifié/);
  } finally {
    if (path.dirname(root) === path.resolve(os.tmpdir()) && path.basename(root).startsWith('profilio-test-')) {
      await fs.rm(root, { recursive: true, force: true });
    }
  }
});
