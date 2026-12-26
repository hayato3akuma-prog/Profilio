// Allège une copie destinée au partage. Le profil enregistré reste intact.
(() => {
  const note = $('share-note');
  const optimize = document.createElement('button');
  optimize.type = 'button'; optimize.className = 'secondary-button';
  optimize.textContent = 'Alléger les images pour partager'; optimize.hidden = true;
  optimize.style.marginBottom = '12px';
  note.after(optimize);
  const originalUpdate = updateShareLink;
  let copy = null, revision = 0, optimizing = false;

  const bytes = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0));
  function join(parts) {
    const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let offset = 0; for (const p of parts) { out.set(p, offset); offset += p.length; } return out;
  }
  function number(n, size) {
    const out = new Uint8Array(size); for (let i = 0; i < size; i++) out[i] = (n >>> (8 * i)) & 255; return out;
  }
  function chunk(name, data) {
    return join([bytes(name), number(data.length, 4), data, new Uint8Array(data.length % 2)]);
  }
  function imageChunks(webp) {
    const parts = []; let pos = 12;
    while (pos + 8 <= webp.length) {
      const name = String.fromCharCode(...webp.subarray(pos, pos + 4));
      const length = new DataView(webp.buffer, webp.byteOffset + pos + 4, 4).getUint32(0, true);
      const end = pos + 8 + length + (length % 2);
      if (end > webp.length) throw new Error('Image WebP incomplète');
      if (['ALPH', 'VP8 ', 'VP8L'].includes(name)) parts.push(webp.slice(pos, end));
      pos = end;
    }
    if (!parts.length) throw new Error('WebP indisponible'); return join(parts);
  }
  function animatedWebp(frames, width, height, loops) {
    const header = join([new Uint8Array([0x12, 0, 0, 0]), number(width - 1, 3), number(height - 1, 3)]);
    const animation = join([new Uint8Array(4), number(loops, 2)]);
    const chunks = [chunk('VP8X', header), chunk('ANIM', animation)];
    for (const frame of frames) {
      const info = join([number(0, 3), number(0, 3), number(width - 1, 3), number(height - 1, 3), number(frame.ms, 3), new Uint8Array([2])]);
      chunks.push(chunk('ANMF', join([info, imageChunks(frame.webp)])));
    }
    const body = join([bytes('WEBP'), ...chunks]); return join([bytes('RIFF'), number(body.length, 4), body]);
  }
  function dataUrl(data) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject;
      reader.readAsDataURL(new Blob([data], { type: 'image/webp' }));
    });
  }
  function canvasWebp(canvas, quality) {
    return new Promise((resolve, reject) => canvas.toBlob(async (blob) => {
      if (!blob || blob.type !== 'image/webp') { reject(new Error('WebP indisponible')); return; }
      resolve(new Uint8Array(await blob.arrayBuffer()));
    }, 'image/webp', quality));
  }
  async function shrink(source, maxSide, quality, maxFrames) {
    if (!/^data:image\/(gif|webp|png|jpeg);base64,/i.test(source)) return source;
    const type = source.slice(5, source.indexOf(';')).toLowerCase();
    const data = new Uint8Array(await (await fetch(source)).arrayBuffer());
    if (typeof ImageDecoder !== 'function' || !(await ImageDecoder.isTypeSupported(type))) {
      if (type === 'image/gif' || type === 'image/webp') return source;
      const bitmap = await createImageBitmap(new Blob([data], { type }));
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(bitmap.width * scale)); canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close();
      const result = await dataUrl(await canvasWebp(canvas, quality)); return result.length < source.length ? result : source;
    }
    const decoder = new ImageDecoder({ data, type });
    try {
      await decoder.tracks.ready; await decoder.completed;
      const track = decoder.tracks.selectedTrack; const count = track.frameCount;
      const stride = Math.max(1, Math.ceil(count / maxFrames)); const frames = [];
      const canvas = document.createElement('canvas'); let width, height;
      for (let i = 0; i < count; i += stride) {
        const { image } = await decoder.decode({ frameIndex: i });
        try {
          if (!width) {
            const scale = Math.min(1, maxSide / Math.max(image.displayWidth, image.displayHeight));
            width = Math.max(1, Math.round(image.displayWidth * scale)); height = Math.max(1, Math.round(image.displayHeight * scale));
            canvas.width = width; canvas.height = height;
          }
          const context = canvas.getContext('2d'); context.clearRect(0, 0, width, height); context.drawImage(image, 0, 0, width, height);
          const webp = await canvasWebp(canvas, quality);
          const ms = Math.min(0xffffff, Math.max(20, Math.round((image.duration || 100000) / 1000 * Math.min(stride, count - i))));
          frames.push({ webp, ms });
        } finally { image.close(); }
      }
      if (!frames.length) return source;
      const loops = Number.isFinite(track.repetitionCount) ? Math.min(65535, Math.max(0, track.repetitionCount + 1)) : 0;
      const output = frames.length === 1 ? frames[0].webp : animatedWebp(frames, width, height, loops);
      const result = await dataUrl(output); return result.length < source.length ? result : source;
    } finally { decoder.close(); }
  }

  updateShareLink = async function () {
    const current = ++revision; optimize.hidden = true;
    const key = JSON.stringify(profile);
    if (!copy || copy.key !== key) {
      await originalUpdate();
      if (current === revision && note.textContent.includes('Images trop volumineuses')) optimize.hidden = false;
      return;
    }
    const slug = slugify($('share-slug').value);
    $('share-url').value = ''; $('copy-link').disabled = true;
    if (!slug) { note.textContent = 'Choisis un nom de lien.'; return; }
    const payload = await encodeProfile(copy.profile); if (current !== revision) return;
    const url = new URL(location.href); url.search = ''; url.hash = '';
    url.searchParams.set('profil', slug); url.hash = 'p=' + payload;
    $('share-url').value = url.href; $('copy-link').disabled = false;
    note.textContent = 'Copie allégée, animation conservée si possible. Le lien peut rester long selon les images.';
  };
  $('share-slug').addEventListener('input', (event) => { event.stopImmediatePropagation(); updateShareLink(); }, true);
  optimize.addEventListener('click', async () => {
    if (optimizing) return; optimizing = true; optimize.disabled = true;
    const key = JSON.stringify(profile); const candidate = { ...profile };
    $('copy-link').disabled = true; note.textContent = 'Allègement des images en cours…';
    try {
      const tiers = [[720, 128, .65, 48], [480, 96, .52, 32], [320, 72, .42, 24], [240, 56, .35, 16]];
      let best = null;
      for (const [bg, avatar, quality, frames] of tiers) {
        candidate.avatar = await shrink(profile.avatar, avatar, quality, frames);
        candidate.background = await shrink(profile.background, bg, quality, frames);
        const payload = await encodeProfile(candidate);
        if (payload.length <= 1500000 && (!best || payload.length < best.length)) best = { profile: { ...candidate }, length: payload.length };
        if (best && best.length <= 180000) break;
      }
      if (!best) throw new Error('Images encore trop lourdes');
      copy = { key, profile: best.profile }; await updateShareLink();
    } catch (_) {
      note.textContent = 'Impossible d’alléger suffisamment ces images ici. Utilise un lien direct de GIF ou Exporter dans l’éditeur.';
    } finally { optimizing = false; optimize.disabled = false; }
  });
})();
