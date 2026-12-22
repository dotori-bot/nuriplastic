// 내 소재: 미리캔버스 화면이나 PC 파일에서 요소·배경을 가져와 이 PC에만 저장

/** 미리캔버스 탭 안에서 실행된다. 바깥 변수를 쓰면 안 된다. */
export function scanPage() {
  const out = [], seen = new Set();
  const add = (url, name, w, h) => {
    if (!url || seen.has(url) || out.length >= 300) return;
    seen.add(url);
    out.push({ url, name: (name || '').trim().replace(/\s+/g, ' ').slice(0, 60), w: Math.round(w), h: Math.round(h) });
  };
  for (const el of document.querySelectorAll('img, [style*="background"], [class*="thumb" i], [class*="image" i]')) {
    const r = el.getBoundingClientRect();
    if (r.width < 48 || r.height < 48) continue;
    if (el.closest('header, footer, nav')) continue;
    const card = el.closest('li, figure, button, a, [role="listitem"], tr');
    const name = el.alt || el.title || el.getAttribute('aria-label') || card?.querySelector('figcaption')?.innerText || card?.innerText?.split('\n')[0];
    if (el.tagName === 'IMG') {
      let url = el.currentSrc || el.src;
      if (!el.complete || !el.naturalWidth) continue;
      if (url.startsWith('blob:')) {
        try {
          const c = document.createElement('canvas'), k = Math.min(1, 900 / Math.max(el.naturalWidth, el.naturalHeight));
          c.width = Math.max(1, el.naturalWidth * k); c.height = Math.max(1, el.naturalHeight * k);
          c.getContext('2d').drawImage(el, 0, 0, c.width, c.height);
          url = c.toDataURL('image/webp', .9);
        } catch { continue; }
      }
      add(url, name, r.width, r.height);
    } else {
      const m = getComputedStyle(el).backgroundImage.match(/^url\("?(.*?)"?\)/);
      if (m && /^(https:|data:image)/.test(m[1])) add(m[1], name, r.width, r.height);
    }
  }
  return out;
}

export const allowed = (url) => /^(https:|data:image\/)/.test(url);

/** 권한을 따로 받아야 하는 이미지 서버 목록 */
export function extraOrigins(urls) {
  return [...new Set(urls.filter((u) => u.startsWith('https:')).map((u) => new URL(u))
    .filter((u) => !(u.hostname === 'miricanvas.com' || u.hostname.endsWith('.miricanvas.com'))).map((u) => u.origin + '/*'))];
}

function loadImage(src) {
  return new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => no(new Error('이미지를 열 수 없음'));
    i.src = src;
  });
}

/** 크기를 줄이고, 투명한 부분이 있으면 요소 / 없으면 배경으로 추정 */
export async function toAsset(blob, name) {
  if (blob.size > 40e6) throw new Error('파일이 너무 큼');
  const url = URL.createObjectURL(blob);
  try {
    const img = await loadImage(url);
    const w0 = img.naturalWidth || 800, h0 = img.naturalHeight || 800, k = Math.min(1, 1400 / Math.max(w0, h0));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, c.width, c.height);
    const px = g.getImageData(0, 0, c.width, c.height).data;
    let clear = 0;
    for (let i = 3; i < px.length; i += 4) if (px[i] < 128) clear++;
    const kind = clear / (px.length / 4) > .02 ? 'el' : 'bg';
    return { meta: { id: crypto.randomUUID(), name: name || '이름 없는 소재', kind, w: c.width, h: c.height }, data: c.toDataURL('image/webp', .9) };
  } finally { URL.revokeObjectURL(url); }
}

export async function download(url) {
  if (!allowed(url)) throw new Error('지원하지 않는 주소');
  const res = await fetch(url, { credentials: 'include' });
  if (!res.ok) throw new Error('다운로드 실패 ' + res.status);
  const blob = await res.blob();
  if (!blob.type.startsWith('image/')) throw new Error('이미지가 아님');
  return blob;
}

export async function svgToPng(svg, w, h) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = await loadImage(url), c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    return await new Promise((ok) => c.toBlob(ok, 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}

/** AI에게 첨부할 번호표 이미지 */
export async function numberSheet(assets, images) {
  const cols = Math.min(5, assets.length), S = 220, rows = Math.ceil(assets.length / cols);
  const c = document.createElement('canvas');
  c.width = cols * S; c.height = rows * (S + 40);
  const g = c.getContext('2d');
  g.fillStyle = '#e9ecef'; g.fillRect(0, 0, c.width, c.height);
  g.font = 'bold 24px sans-serif'; g.textAlign = 'center';
  for (const [i, a] of assets.entries()) {
    const x = (i % cols) * S, y = Math.floor(i / cols) * (S + 40), img = await loadImage(images[a.id]);
    const k = Math.min((S - 20) / img.width, (S - 20) / img.height);
    g.drawImage(img, x + (S - img.width * k) / 2, y + (S - img.height * k) / 2, img.width * k, img.height * k);
    g.fillStyle = '#111'; g.fillText(`${i + 1}번`, x + S / 2, y + S + 26);
  }
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
