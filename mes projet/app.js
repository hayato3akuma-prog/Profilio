const $ = (id) => document.getElementById(id);
const icons = {
  sliders: '<path d="M4 7h10m4 0h2M4 17h2m4 0h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  sparkle: '<path d="M12 2c1.5 5.5 4.5 8.5 10 10-5.5 1.5-8.5 4.5-10 10-1.5-5.5-4.5-8.5-10-10 5.5-1.5 8.5-4.5 10-10Z"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>', upload: '<path d="M12 16V4m-4 4 4-4 4 4M5 15v5h14v-5"/>',
  download: '<path d="M12 4v12m-4-4 4 4 4-4M5 16v4h14v-4"/>', check: '<path d="m5 12 4 4L19 6"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  link: '<path d="m10 13 4-4m-6 6-1 1a3.5 3.5 0 0 1-5-5l4-4a3.5 3.5 0 0 1 5 0m2 2 1-1a3.5 3.5 0 0 1 5 5l-4 4a3.5 3.5 0 0 1-5 0" transform="translate(1 1)"/>',
  discord: '<path d="M7 6q5-2 10 0l3 11q-3 2-6 2l-1-2m-2 0-1 2q-3 0-6-2L7 6Z"/><path d="M8 15q4 2 8 0"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01" stroke-width="3"/>',
  github: '<path d="M8 19c-4 1-4-2-6-3m14 5v-4c0-1-.3-2-1-2.5 3-.3 6-1.5 6-6A5 5 0 0 0 19 5l-.3-3s-2-.1-4 1.5a14 14 0 0 0-5.5 0C7 2 5 2 5 2l-.3 3A5 5 0 0 0 3 8.5c0 4.5 3 5.7 6 6-.7.5-1 1.5-1 2.5v4"/>',
  youtube: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3Z"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>'
};
function icon(name) { return `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.link}</svg>`; }
function fillIcons() { document.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = icon(el.dataset.icon); }); }
const themes = [
  { id: 'violet', label: 'Nuit violette', hue: 0, accent: '#b99aff' },
  { id: 'ocean', label: 'Océan', hue: -85, accent: '#80dce7' },
  { id: 'dawn', label: 'Aube', hue: 55, accent: '#ffa6c4' },
  { id: 'forest', label: 'Forêt', hue: -130, accent: '#9de6bc' }
];
const storageKey = 'profilio-profile-v2';
function defaults() {
  return { name: 'Nova', username: 'nova', bio: 'Créateur d’univers numériques ✦\nDesign, jeux et idées créatives.', location: 'France', badge: 'Créatif', avatar: 'avatar.svg', theme: 'violet', background: '', accent: '#b99aff', effects: true, glass: 38,
    links: [{ label: 'Discord', url: 'https://discord.com' }, { label: 'GitHub', url: 'https://github.com' }, { label: 'Instagram', url: 'https://www.instagram.com' }] };
}
let profile = defaults();
let restoreFromDB = false;
try {
  const current = JSON.parse(localStorage.getItem(storageKey) || 'null');
  if (current && current.inIndexedDB) restoreFromDB = true;
  else if (current && typeof current.name === 'string' && Array.isArray(current.links)) profile = { ...profile, ...current };
  else {
    const old = JSON.parse(localStorage.getItem('profilio-profile-v1') || 'null');
    if (old && typeof old.name === 'string') profile = { ...profile, name: old.name, username: old.username || 'nova', bio: old.bio || '', location: old.location || '', avatar: old.avatar || 'avatar.svg', links: Array.isArray(old.links) ? old.links : [] };
  }
} catch (_) { /* Le profil d’exemple reste disponible. */ }
let lastScene = '', lastAvatar = '', toastTimer;
function toast(message) {
  $('toast').textContent = message; $('toast').classList.add('visible');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 2700);
}
function themeInfo() { return themes.find((theme) => theme.id === profile.theme) || themes[0]; }
function sceneSource() { return profile.theme === 'custom' && profile.background ? profile.background : PROFILE_ASSETS.landscape; }
function socialIcon(label) {
  const key = label.toLowerCase().replace(/\s/g, '');
  return ['discord', 'github', 'instagram', 'youtube'].find((name) => key.includes(name)) || 'link';
}
function render() {
  document.documentElement.style.setProperty('--accent', profile.accent);
  document.documentElement.style.setProperty('--glass-opacity', String(profile.glass / 100));
  document.body.classList.toggle('effects-off', !profile.effects);
  const source = sceneSource();
  const sceneKey = source + ':' + profile.theme;
  if (lastScene !== sceneKey) {
    $('scene').style.backgroundImage = `url("${source}")`;
    $('scene').style.setProperty('--hue', `${profile.theme === 'custom' ? 0 : themeInfo().hue}deg`);
    lastScene = sceneKey;
  }
  const avatar = profile.avatar || 'avatar.svg';
  if (lastAvatar !== avatar) { $('profile-avatar').src = avatar; $('editor-avatar').src = avatar; lastAvatar = avatar; }
  $('profile-name').textContent = profile.name.trim() || 'Ton profil';
  $('profile-handle').textContent = '@' + (profile.username.trim().replace(/^@+/, '') || 'pseudo');
  $('profile-bio').textContent = profile.bio; $('profile-bio').hidden = !profile.bio.trim();
  $('badge-text').textContent = profile.badge; $('profile-badge').hidden = !profile.badge.trim();
  $('profile-location').textContent = profile.location; $('profile-meta').hidden = !profile.location.trim();
  $('effects-label').textContent = profile.effects ? 'Effets activés' : 'Effets désactivés';
  $('effects-button').setAttribute('aria-pressed', String(profile.effects));
  document.title = `${profile.name.trim() || 'Profil'} · Profilio`;
  $('profile-links').replaceChildren();
  profile.links.forEach((link) => {
    const a = document.createElement('a'); a.className = 'social-link'; a.href = link.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    const symbol = document.createElement('span'); symbol.innerHTML = icon(socialIcon(link.label));
    const label = document.createElement('span'); label.textContent = link.label; a.append(symbol, label); $('profile-links').append(a);
  });
}
function renderThemes() {
  $('themes').replaceChildren();
  const options = [...themes];
  if (profile.background) options.push({ id: 'custom', label: 'Image importée', hue: 0, accent: profile.accent });
  options.forEach((theme) => {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'theme';
    button.setAttribute('aria-pressed', String(profile.theme === theme.id));
    const swatch = document.createElement('span'); swatch.className = 'theme-swatch';
    swatch.style.filter = `hue-rotate(${theme.hue}deg)`;
    if (theme.id === 'custom') swatch.style.backgroundImage = `url("${profile.background}")`;
    const label = document.createElement('span'); label.textContent = theme.label; button.append(swatch, label);
    button.addEventListener('click', () => { profile.theme = theme.id; if (theme.id !== 'custom') profile.accent = theme.accent; fillControls(); render(); });
    $('themes').append(button);
  });
}
function renderLinks() {
  $('links-list').replaceChildren();
  profile.links.forEach((link, index) => {
    const row = document.createElement('div'); row.className = 'link-row';
    const info = document.createElement('div'); const name = document.createElement('strong'); const url = document.createElement('small');
    name.textContent = link.label; url.textContent = link.url; info.append(name, url);
    const remove = document.createElement('button'); remove.className = 'square-button'; remove.type = 'button'; remove.innerHTML = icon('x'); remove.setAttribute('aria-label', `Retirer ${link.label}`);
    remove.addEventListener('click', () => { profile.links.splice(index, 1); renderLinks(); render(); });
    row.append(info, remove); $('links-list').append(row);
  });
}
const fields = { 'display-name': 'name', username: 'username', bio: 'bio', location: 'location', badge: 'badge' };
function fillControls() {
  Object.entries(fields).forEach(([id, key]) => { $(id).value = profile[key]; });
  $('accent').value = profile.accent; $('color-value').textContent = profile.accent.toUpperCase(); $('effects').checked = profile.effects;
  $('glass').value = profile.glass; $('glass-value').textContent = profile.glass + ' %';
  $('avatar-gif-url').value = gifUrl(profile.avatar);
  $('background-gif-url').value = gifUrl(profile.background);
  renderThemes(); renderLinks();
}
Object.entries(fields).forEach(([id, key]) => $(id).addEventListener('input', () => { profile[key] = $(id).value; render(); }));
$('accent').addEventListener('input', (event) => { profile.accent = event.target.value; $('color-value').textContent = profile.accent.toUpperCase(); render(); });
$('effects').addEventListener('change', (event) => { profile.effects = event.target.checked; render(); });
$('glass').addEventListener('input', (event) => { profile.glass = Number(event.target.value); $('glass-value').textContent = profile.glass + ' %'; render(); });
$('effects-button').addEventListener('click', () => { profile.effects = !profile.effects; $('effects').checked = profile.effects; render(); });
function openEditor() { document.body.classList.add('editor-open'); $('editor').showModal(); }
function closeEditor() { $('editor').close(); }
$('open-editor').addEventListener('click', openEditor); $('close-editor').addEventListener('click', closeEditor);
$('editor').addEventListener('close', () => document.body.classList.remove('editor-open'));
const tabs = [...document.querySelectorAll('[data-tab]')];
function selectTab(index, focus = false) {
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(i === index)); tab.tabIndex = i === index ? 0 : -1;
    $('panel-' + tab.dataset.tab).hidden = i !== index;
  });
  if (focus) tabs[index].focus();
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(index));
  tab.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); selectTab((index + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length, true); }
  });
});
$('link-form').addEventListener('submit', (event) => {
  event.preventDefault(); const label = $('link-label').value.trim(); let url;
  try { url = new URL($('link-url').value.trim()); } catch (_) { toast('Adresse invalide.'); return; }
  if (!label || !['https:', 'http:'].includes(url.protocol)) { toast('Ajoute un nom et une adresse web valide.'); return; }
  if (profile.links.length >= 8) { toast('Maximum de 8 liens.'); return; }
  profile.links.push({ label, url: url.href }); $('link-form').reset(); renderLinks(); render();
});
function upload(inputId, buttonId, kind) {
  $(buttonId).addEventListener('click', () => $(inputId).click());
  $(inputId).addEventListener('change', async (event) => {
    const file = event.target.files[0]; event.target.value = ''; if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type) || file.size > 12 * 1024 * 1024) { toast('Choisis une image JPG, PNG, WebP ou GIF de moins de 12 Mo.'); return; }
    if (file.type === 'image/gif') {
      try {
        const data = await new Promise((resolve, reject) => {
          const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file);
        });
        if (kind === 'avatar') profile.avatar = data;
        else { profile.background = data; profile.theme = 'custom'; renderThemes(); }
        render(); toast('GIF animé ajouté.');
      } catch (_) { toast('Impossible de lire ce GIF.'); }
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    try {
      const image = new Image(); image.src = objectUrl; await image.decode();
      const max = kind === 'avatar' ? [320, 320] : [1600, 1000];
      const scale = Math.min(1, max[0] / image.width, max[1] / image.height);
      const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(image.width * scale)); canvas.height = Math.max(1, Math.round(image.height * scale));
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL('image/webp', .82);
      if (kind === 'avatar') profile.avatar = data;
      else { profile.background = data; profile.theme = 'custom'; renderThemes(); }
      render(); toast('Image ajoutée.');
    } catch (_) { toast('Impossible de lire cette image.'); }
    finally { URL.revokeObjectURL(objectUrl); }
  });
}
upload('avatar-input', 'upload-avatar', 'avatar'); upload('background-input', 'upload-background', 'background');
function gifUrl(value) {
  try { const url = new URL(value); return url.protocol === 'https:' && /\.gif$/i.test(url.pathname) ? url.href.replace(/'/g, '%27') : ''; }
  catch (_) { return ''; }
}
['avatar', 'background'].forEach((kind) => {
  $('apply-' + kind + '-gif').addEventListener('click', () => {
    const url = gifUrl($(kind + '-gif-url').value.trim());
    if (!url) { toast('Ajoute un lien HTTPS direct vers un fichier .gif.'); return; }
    if (kind === 'avatar') profile.avatar = url;
    else { profile.background = url; profile.theme = 'custom'; renderThemes(); }
    render(); toast('GIF ajouté depuis son lien.');
  });
});
function profileDatabase(mode, value) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('profilio-storage', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('profiles');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const transaction = db.transaction('profiles', mode === 'get' ? 'readonly' : 'readwrite');
      const store = transaction.objectStore('profiles');
      const request = mode === 'get' ? store.get(storageKey) : store.put(value, storageKey);
      transaction.oncomplete = () => { const result = request.result; db.close(); resolve(result); };
      transaction.onerror = () => { db.close(); reject(transaction.error); };
    };
  });
}
async function saveLocalProfile() {
  try { localStorage.setItem(storageKey, JSON.stringify(profile)); }
  catch (_) { await profileDatabase('put', profile); localStorage.setItem(storageKey, JSON.stringify({ inIndexedDB: true })); }
}
$('save-button').addEventListener('click', async () => {
  try {
    await saveLocalProfile();
    closeEditor(); toast('Profil enregistré dans ce navigateur.');
  } catch (_) { toast('Stockage local plein ou indisponible.'); }
});
$('reset-button').addEventListener('click', () => $('reset-dialog').showModal());
$('cancel-reset').addEventListener('click', () => $('reset-dialog').close());
$('confirm-reset').addEventListener('click', () => { profile = defaults(); fillControls(); render(); $('reset-dialog').close(); toast('Profil d’exemple restauré.'); });
function escapeHtml(value) { return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
function buildProfilePage() {
  const card = $('profile-card').cloneNode(true);
  if (profile.avatar === 'avatar.svg') card.querySelector('img').src = PROFILE_ASSETS.avatar;
  const hue = profile.theme === 'custom' ? 0 : themeInfo().hue;
  return `<!doctype html><html lang="fr" style="--accent:${profile.accent};--glass-opacity:${profile.glass / 100}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(profile.name)} · Profilio</title><style>${PROFILE_ASSETS.css}</style></head><body class="${profile.effects ? '' : 'effects-off'}"><div class="scene" style="background-image:url('${sceneSource()}');--hue:${hue}deg"></div><div class="scene-shade"></div><div class="stars"></div><main class="stage">${card.outerHTML}</main></body></html>`;
}
$('export-button').addEventListener('click', () => {
  const html = buildProfilePage();
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  const a = document.createElement('a'); a.href = url; a.download = 'mon-profil.html'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('Page HTML exportée.');
});

function toBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromBase64Url(value) {
  const binary = atob(value.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}
async function encodeProfile(data) {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  if (typeof CompressionStream === 'function') {
    const compressed = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
    return 'z' + toBase64Url(new Uint8Array(await new Response(compressed).arrayBuffer()));
  }
  return 'j' + toBase64Url(bytes);
}
async function decodeProfile(payload) {
  if (payload.length > 1500000) throw new Error('Lien trop long');
  let bytes = fromBase64Url(payload.slice(1));
  if (payload[0] === 'z') {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  } else if (payload[0] !== 'j') throw new Error('Format inconnu');
  const data = JSON.parse(new TextDecoder().decode(bytes));
  const result = defaults();
  for (const key of ['name', 'username', 'bio', 'location', 'badge']) if (typeof data[key] === 'string') result[key] = data[key].slice(0, key === 'bio' ? 180 : 45);
  if (/^#[\da-f]{6}$/i.test(data.accent)) result.accent = data.accent;
  if (typeof data.effects === 'boolean') result.effects = data.effects;
  if (Number.isFinite(data.glass)) result.glass = Math.max(15, Math.min(85, data.glass));
  const image = (v) => typeof v === 'string' && (/^data:image\/(webp|png|jpeg|gif);base64,[a-z\d+/=]+$/i.test(v) || Boolean(gifUrl(v)));
  if (image(data.avatar)) result.avatar = data.avatar;
  if (image(data.background)) result.background = data.background;
  if (themes.some((t) => t.id === data.theme) || (data.theme === 'custom' && result.background)) result.theme = data.theme;
  if (Array.isArray(data.links)) result.links = data.links.slice(0, 8).flatMap((link) => {
    try { const url = new URL(link.url); return ['https:', 'http:'].includes(url.protocol) && typeof link.label === 'string' ? [{ label: link.label.slice(0, 24), url: url.href }] : []; } catch (_) { return []; }
  });
  return result;
}
function slugify(value) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32); }
let shareRevision = 0;
async function updateShareLink() {
  const revision = ++shareRevision;
  const slug = slugify($('share-slug').value);
  $('share-url').value = ''; $('copy-link').disabled = true;
  if (!slug) { $('share-note').textContent = 'Choisis un nom de lien.'; return; }
  try {
    const payload = await encodeProfile(profile);
    if (revision !== shareRevision) return;
    if (payload.length > 1500000) { $('share-note').textContent = 'Images trop volumineuses pour un lien. Utilise un lien direct de GIF ou Exporter dans l’éditeur.'; return; }
    const url = new URL(location.href); url.search = ''; url.hash = '';
    url.searchParams.set('profil', slug); url.hash = 'p=' + payload;
    $('share-url').value = url.href; $('copy-link').disabled = false;
    const local = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
    $('share-note').textContent = local ? 'Ce lien est local. Héberge le site en ligne pour le partager avec d’autres personnes.' : (url.href.length > 1800 ? 'Lien long à cause des images. Certains services peuvent le tronquer.' : 'Toute personne ayant ce lien pourra voir cette version du profil.');
  } catch (_) { if (revision === shareRevision) $('share-note').textContent = 'Impossible de créer le lien dans ce navigateur.'; }
}
$('share-button').addEventListener('click', () => {
  $('share-slug').value = slugify(profile.username || profile.name) || 'mon-profil';
  $('share-dialog').showModal(); updateShareLink();
});
$('share-slug').addEventListener('input', updateShareLink);
$('close-share').addEventListener('click', () => $('share-dialog').close());
$('copy-link').addEventListener('click', async () => {
  const value = $('share-url').value; if (!value) return;
  try { await navigator.clipboard.writeText(value); }
  catch (_) { $('share-url').focus(); $('share-url').select(); if (!document.execCommand('copy')) { $('share-note').textContent = 'Sélectionne et copie le lien manuellement.'; return; } }
  $('share-dialog').close(); toast('Lien copié.');
});
async function loadSharedView() {
  const params = new URLSearchParams(location.search);
  if (!params.has('profil') || !location.hash.startsWith('#p=')) return;
  try {
    profile = await decodeProfile(location.hash.slice(3));
    document.body.classList.add('shared-view'); fillControls(); render();
  } catch (_) { toast('Ce lien de profil est incomplet ou illisible.'); }
}
$('profile-card').addEventListener('pointermove', (event) => {
  const rect = event.currentTarget.getBoundingClientRect();
  $('profile-card').style.setProperty('--glint-x', `${event.clientX - rect.left}px`);
  $('profile-card').style.setProperty('--glint-y', `${event.clientY - rect.top}px`);
});
$('profile-card').addEventListener('pointerleave', () => {
  $('profile-card').style.setProperty('--glint-x', '22%'); $('profile-card').style.setProperty('--glint-y', '0%');
});
async function initializeProfile() {
  const shared = typeof location !== 'undefined' && new URLSearchParams(location.search).has('profil') && location.hash.startsWith('#p=');
  if (restoreFromDB && !shared) {
    try { const stored = await profileDatabase('get'); if (stored) profile = { ...defaults(), ...stored }; } catch (_) { toast('Profil local indisponible.'); }
    fillControls(); render();
  }
  if (typeof location !== 'undefined') await loadSharedView();
}
fillIcons(); fillControls(); render();
initializeProfile();
