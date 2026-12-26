const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('assets.js', 'utf8') + '\n' + fs.readFileSync('app.js', 'utf8');
function editor() {
  class Element {
    constructor() {
      this.value = ''; this.textContent = ''; this.dataset = {}; this.children = []; this.events = {};
      this.style = { setProperty(k, v) { this[k] = v; } };
      this.classList = { add() {}, remove() {}, toggle() {} };
    }
    addEventListener(k, f) { (this.events[k] ||= []).push(f); }
    dispatch(k, e = {}) { for (const f of this.events[k] || []) f({ target: this, preventDefault() {}, ...e }); }
    append(...items) { this.children.push(...items); }
    replaceChildren(...items) { this.children = items; }
    setAttribute(k, v) { this[k] = v; }
    showModal() { this.open = true; }
    close() { this.open = false; this.dispatch('close'); }
    reset() {} focus() {}
  }
  const map = new Map(); const get = (id) => { if (!map.has(id)) map.set(id, new Element()); return map.get(id); };
  const tabs = ['profile', 'visual', 'social'].map((n) => { const t = get('tab-' + n); t.dataset.tab = n; return t; });
  const document = { documentElement: new Element(), body: new Element(), getElementById: get, createElement: () => new Element(), querySelectorAll: (s) => s === '[data-tab]' ? tabs : [] };
  const storage = new Map();
  const context = vm.createContext({ document, localStorage: { getItem: (k) => storage.get(k), setItem: (k,v) => storage.set(k,v) }, URL, TextEncoder, TextDecoder, Blob, Response, CompressionStream, DecompressionStream, btoa, atob, setTimeout() {}, clearTimeout() {} });
  vm.runInContext(source, context);
  return { get, storage, context };
}
test('profil et liens initiaux', () => { const { get } = editor(); assert.equal(get('profile-name').textContent, 'Nova'); assert.equal(get('profile-links').children.length, 3); });
test('édition et sauvegarde', () => { const { get, storage } = editor(); get('display-name').value = 'Camille'; get('display-name').dispatch('input'); assert.equal(get('profile-name').textContent, 'Camille'); get('save-button').dispatch('click'); assert.equal(JSON.parse(storage.get('profilio-profile-v2')).name, 'Camille'); });
test('onglets et effets', () => { const { get } = editor(); get('tab-visual').dispatch('click'); assert.equal(get('panel-visual').hidden, false); get('effects-button').dispatch('click'); assert.equal(get('effects-label').textContent, 'Effets désactivés'); });
test('le lien conserve le profil et le verre', async () => {
  const { context } = editor();
  const payload = await vm.runInContext('encodeProfile({ ...profile, name: "Étoile", glass: 57 })', context);
  context.payload = payload;
  const result = await vm.runInContext('decodeProfile(payload)', context);
  assert.equal(result.name, 'Étoile'); assert.equal(result.glass, 57); assert.equal(result.links.length, 3);
});
test('le lien utilise le nom choisi et l’adresse du site', async () => {
  const { get, context } = editor();
  context.location = new URL('https://profil.example/index.html');
  get('share-slug').value = 'Étoile Bleue';
  await vm.runInContext('updateShareLink()', context);
  const url = new URL(get('share-url').value);
  assert.equal(url.searchParams.get('profil'), 'etoile-bleue');
  assert.ok(url.hash.startsWith('#p='));
});
test('les GIF par lien sont conservés dans le profil partagé', async () => {
  const { context } = editor();
  const payload = await vm.runInContext('encodeProfile({ ...profile, avatar: "https://example.com/avatar.gif", theme: "custom", background: "https://example.com/fond.gif" })', context);
  context.payload = payload;
  const result = await vm.runInContext('decodeProfile(payload)', context);
  assert.equal(result.avatar, 'https://example.com/avatar.gif');
  assert.equal(result.background, 'https://example.com/fond.gif');
  assert.equal(result.theme, 'custom');
});
