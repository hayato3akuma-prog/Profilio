// Publication du profil personnel depuis l’éditeur local.
(() => {
  const local = location.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(location.hostname);
  let available = false;
  const dialog = $('publish-dialog');
  const description = $('publish-description');
  const status = $('publish-status');
  const confirm = $('confirm-publish');

  function readPublishedPage(html) {
    const page = new DOMParser().parseFromString(html, 'text/html');
    const text = (id) => page.getElementById(id)?.textContent.trim() || '';
    const avatar = page.getElementById('profile-avatar')?.getAttribute('src');
    const scene = page.querySelector('.scene');
    if (!page.getElementById('profile-card') || !avatar || !scene) return null;
    const rootStyle = page.documentElement.style;
    const source = scene.style.backgroundImage.match(/^url\(["']?(.*?)["']?\)$/s)?.[1] || '';
    const hue = parseFloat(scene.style.getPropertyValue('--hue')) || 0;
    const theme = themes.find((item) => item.hue === hue)?.id || 'violet';
    const custom = Boolean(source && source !== PROFILE_ASSETS.landscape);
    return {
      ...defaults(), name: text('profile-name'), username: text('profile-handle').replace(/^@/, ''),
      bio: text('profile-bio'), location: text('profile-location'), badge: text('badge-text'), avatar,
      theme: custom ? 'custom' : theme, background: custom ? source : '',
      accent: rootStyle.getPropertyValue('--accent').trim() || defaults().accent,
      glass: Math.round((parseFloat(rootStyle.getPropertyValue('--glass-opacity')) || .38) * 100),
      effects: !page.body.classList.contains('effects-off'),
      links: [...page.querySelectorAll('#profile-links a')].slice(0, 8).map((a) => ({
        label: a.lastElementChild?.textContent.trim() || '', url: a.getAttribute('href') || ''
      })).filter((link) => link.label && /^https?:\/\//i.test(link.url))
    };
  }

  async function initializePublisher() {
    if (!local) return;
    try {
      const response = await fetch('/local-publisher');
      if (!response.ok) return;
      available = (await response.json()).available === true;
      if (!available || localStorage.getItem(storageKey)) return;
      const saved = await fetch('/published-profile');
      if (!saved.ok) return;
      const restored = readPublishedPage(await saved.text());
      if (restored) { profile = restored; fillControls(); render(); await saveLocalProfile(); }
    } catch (_) { /* L’éditeur reste disponible sans publication locale. */ }
  }

  $('publish-button').addEventListener('click', () => {
    status.textContent = '';
    description.textContent = available
      ? 'Ton profil sera public à la même adresse /Profilio/p/hayato/. Les changements apparaîtront après la mise en ligne.'
      : 'Pour publier sur ton lien court, ouvre « Profilio - ouvrir.cmd » dans ton dossier Profilio sur ton PC, puis personnalise ton profil dans la fenêtre qui s’ouvre.';
    confirm.hidden = !available;
    dialog.showModal();
  });
  $('close-publish').addEventListener('click', () => dialog.close());
  $('share-button').addEventListener('click', (event) => {
    if (!available) return;
    event.stopImmediatePropagation();
    $('share-slug').value = 'hayato'; $('share-slug').readOnly = true;
    $('share-url').value = 'https://hayato3akuma-prog.github.io/Profilio/p/hayato/';
    $('copy-link').disabled = false;
    $('share-note').textContent = 'Ce lien ouvre la dernière version publiée. Mets-le à jour depuis Personnaliser.';
    $('share-dialog').querySelector('p').textContent = 'Ton lien court permanent est prêt à être partagé.';
    $('share-dialog').showModal();
  }, true);
  confirm.addEventListener('click', async () => {
    if (!available) return;
    confirm.disabled = true; $('close-publish').disabled = true;
    status.textContent = 'Publication en cours…';
    try {
      await saveLocalProfile();
      const response = await fetch('/publish-profile', {
        method: 'POST', headers: { 'Content-Type': 'text/html; charset=utf-8' }, body: buildProfilePage()
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Publication impossible.');
      status.textContent = 'Profil envoyé sur GitHub. Le lien sera actualisé après le déploiement.';
      confirm.hidden = true;
    } catch (error) { status.textContent = error.message || 'Publication impossible. Réessaie depuis l’éditeur local.'; }
    finally { confirm.disabled = false; $('close-publish').disabled = false; }
  });
  initializePublisher();
})();
