// 시안 만들기: 배치 + 색 + 문구 + 내 소재 → SVG

export const FORMATS = {
  카드뉴스: { w: 1080, h: 1080, body: ['핵심 내용을 한 줄로 적어요', '두 번째 내용을 적어요', '세 번째 내용을 적어요'], cta: '자세히 보기' },
  포스터: { w: 1240, h: 1754, body: ['일시  0월 0일 (요일)', '장소  장소를 입력하세요', '문의  000-0000-0000'], cta: '지금 참여하기' },
  안내문: { w: 1240, h: 1754, body: ['기간  0월 0일 ~ 0월 0일', '대상  대상을 입력하세요', '문의  000-0000-0000'], cta: '' },
  발표자료: { w: 1920, h: 1080, body: ['작성일  0000.00.00', '작성자  이름을 입력하세요'], cta: '' },
  SNS: { w: 1080, h: 1080, body: [], cta: '', info: ['일시  0월 0일 (요일)', '장소  장소를 입력하세요', '문의  000-0000-0000'] },
};

export const PALETTES = [
  { name: '크림 레드', bg: '#FFF6EA', ink: '#3A1D1A', accent: '#C8372D', soft: '#F6D9C4', topics: ['할인', '시즌'] },
  { name: '숲 초록', bg: '#EFF5EC', ink: '#17352A', accent: '#2C7A55', soft: '#CFE3CF', topics: ['시즌', '정보'] },
  { name: '하늘 파랑', bg: '#EDF5FD', ink: '#142B4A', accent: '#2667C9', soft: '#CBE0F7', topics: ['공지', '정보'] },
  { name: '벚꽃 분홍', bg: '#FFF1F3', ink: '#4A1E2C', accent: '#C9476B', soft: '#FAD3DC', topics: ['시즌'] },
  { name: '햇살 노랑', bg: '#FFF9E0', ink: '#3B2F0B', accent: '#A86A00', soft: '#FFE796', topics: ['할인'] },
  { name: '밤 남색', bg: '#16213E', ink: '#FFF8E7', accent: '#F2C14E', soft: '#2A3A66', topics: ['공지', '정보'] },
  { name: '차분한 회색', bg: '#F4F4F2', ink: '#222426', accent: '#50606E', soft: '#DADEDF', topics: ['공지', '정보'] },
  { name: '와인 레드', bg: '#5A1622', ink: '#FFF3E6', accent: '#FFC857', soft: '#74273A', topics: ['할인', '시즌'] },
  { name: '깊은 숲', bg: '#12352B', ink: '#F3FAF1', accent: '#F4D58D', soft: '#1F4A3D', topics: ['시즌', '정보'] },
];

// 위치는 모두 화면 대비 비율. text: [x, y, 너비, 높이], els: [x, y, 너비, 높이, 회전]
export const LAYOUTS = {
  center: { name: '가운데 제목', traits: { align: '중앙', style: '그림·사진 함께', space: '보통' }, text: [.14, .27, .72, .46], align: 'middle', els: [[.04, .03, .27, .22, -8], [.69, .03, .27, .22, 8], [.04, .75, .27, .22, 6], [.69, .75, .27, .22, -6]] },
  hero: { name: '큰 소재 아래', traits: { align: '중앙', style: '그림·사진 함께', space: '보통' }, best: ['포스터'], text: [.1, .06, .8, .42], align: 'middle', els: [[.2, .5, .6, .45, 0], [.03, .74, .18, .2, -8], [.79, .74, .18, .2, 8]] },
  split: { name: '반반 나눔', traits: { align: '좌측', style: '그림·사진 함께', space: '보통' }, best: ['발표자료'], text: [.07, .14, .44, .72], align: 'start', half: 'right', els: [[.59, .2, .37, .42, 0], [.63, .66, .29, .26, 6]],
    tall: { text: [.08, .53, .84, .42], half: 'top', els: [[.22, .05, .56, .4, 0], [.03, .28, .2, .18, -6]] } },
  card: { name: '카드 겹침', traits: { align: '중앙', style: '그림·사진 함께', space: '촘촘함' }, best: ['카드뉴스'], text: [.18, .25, .64, .5], align: 'middle', card: [.1, .17, .8, .66], els: [[.02, .04, .26, .22, -8], [.72, .74, .26, .22, 8], [.74, .06, .2, .16, 10]] },
  band: { name: '아래 색띠', traits: { align: '중앙', style: '그림·사진 함께', space: '촘촘함' }, best: ['포스터'], text: [.08, .59, .84, .36], align: 'middle', band: [0, .55, 1, .45], els: [[.27, .06, .46, .46, 0], [.05, .2, .19, .3, -6], [.76, .2, .19, .3, 6]] },
  frame: { name: '테두리 안', traits: { align: '중앙', style: '글자 위주', space: '넉넉함' }, best: ['안내문'], text: [.17, .3, .66, .4], align: 'middle', frame: true, els: [[.36, .08, .28, .19, 0], [.36, .73, .28, .19, 0]] },
  list: { name: '왼쪽 정렬', traits: { align: '좌측', style: '글자 위주', space: '넉넉함' }, best: ['안내문'], text: [.09, .1, .68, .52], align: 'start', bar: true, els: [[.52, .6, .44, .36, 0], [.78, .06, .18, .18, 8]] },
  cover: { name: '중앙 표지', traits: { align: '중앙', style: '글자 위주', space: '넉넉함' }, best: ['발표자료'], text: [.14, .24, .72, .46], align: 'middle', subFirst: true, foot: 'end', els: [[.03, .04, .15, .2, 0], [.82, .04, .15, .2, 0]] },
  coverLeft: { name: '왼쪽 표지', traits: { align: '좌측', style: '글자 위주', space: '넉넉함' }, best: ['발표자료'], text: [.07, .2, .56, .5], align: 'start', subFirst: true, foot: 'start', els: [[.66, .24, .29, .5, 0]] },
  focus: { name: '핵심 숫자 강조', traits: { align: '중앙', style: '그림·사진 함께', space: '넉넉함' }, best: ['SNS', '카드뉴스'], text: [.1, .3, .8, .62], align: 'middle', els: [[.38, .07, .24, .2, 0]] },
  diagonal: { name: '대각선 흐름', traits: { align: '비대칭', style: '그림·사진 함께', space: '보통' }, text: [.07, .5, .58, .43], align: 'start', els: [[.42, .05, .53, .43, 0], [.71, .68, .24, .24, 8]] },
  coverBar: { name: '아래 정보띠', traits: { align: '좌측', style: '그림·사진 함께', space: '보통' }, best: ['발표자료'], only: ['wide'], text: [.07, .14, .5, .56], align: 'start', subFirst: true, info: ['bar', .05, .8, .9, .12], els: [[.62, .12, .32, .6, 0]] },
  coverCircle: { name: '원형 그림', traits: { align: '좌측', style: '그림·사진 함께', space: '넉넉함' }, best: ['발표자료'], only: ['wide'], text: [.07, .16, .46, .54], align: 'start', foot: 'start', circles: [[.77, .48, .36, 'soft'], [.6, .84, .06, 'accent']], els: [[.63, .22, .28, .52, 0]] },
  coverPanel: { name: '왼쪽 색면', traits: { align: '좌측', style: '그림·사진 함께', space: '촘촘함' }, best: ['발표자료'], only: ['wide'], shapes: [[0, 0, .5, 1, 'accent']], on: 'accent', text: [.06, .16, .38, .6], align: 'start', subFirst: true, foot: 'start', els: [[.56, .14, .38, .72, 0]] },
  coverStage: { name: '위 제목·아래 그림 3개', traits: { align: '중앙', style: '그림·사진 함께', space: '보통' }, best: ['발표자료'], only: ['wide'], text: [.12, .07, .76, .4], align: 'middle', foot: 'end', footOn: 'soft', shapes: [[0, .72, 1, .28, 'soft']], els: [[.4, .5, .2, .4, 0], [.17, .54, .17, .34, 0], [.66, .54, .17, .34, 0]] },
  coverWindow: { name: '문서 창', traits: { align: '중앙', style: '글자 위주', space: '넉넉함' }, best: ['발표자료'], only: ['wide'], shapes: [[0, 0, 1, 1, 'soft'], [.07, .1, .86, .8, 'bg', .02], [.07, .1, .86, .07, 'accent', .02]], on: 'bg', solid: true, text: [.16, .22, .68, .5], align: 'middle', subFirst: true, info: ['line', .16, .76, .68, .08], els: [[.8, .66, .16, .28, 6]] },
  coverCorner: { name: '비대칭 큰 그림', traits: { align: '비대칭', style: '그림·사진 함께', space: '보통' }, best: ['발표자료'], only: ['wide'], shapes: [[.56, 0, .44, .72, 'soft']], text: [.06, .42, .46, .48], align: 'start', foot: 'end', els: [[.52, .06, .42, .72, 0], [.06, .08, .13, .22, 0]] },
  snsCards: { name: '정보 카드 3칸', traits: { align: '중앙', style: '그림·사진 함께', space: '촘촘함' }, best: ['SNS', '카드뉴스'], only: ['square'], text: [.08, .06, .84, .36], align: 'middle', info: ['cards', .06, .74, .88, .2], els: [[.33, .43, .34, .29, 0], [.08, .47, .19, .22, -6], [.73, .47, .19, .22, 6]] },
  snsTop: { name: '위 색면 제목', traits: { align: '중앙', style: '그림·사진 함께', space: '보통' }, best: ['SNS', '카드뉴스'], only: ['square'], shapes: [[0, 0, 1, .46, 'accent']], on: 'accent', text: [.08, .05, .84, .36], align: 'middle', els: [[.27, .4, .46, .54, 0], [.04, .66, .19, .24, -6], [.77, .66, .19, .24, 6]] },
  snsLeft: { name: '왼쪽 제목·오른쪽 아래 그림', traits: { align: '좌측', style: '그림·사진 함께', space: '넉넉함' }, best: ['SNS', '카드뉴스'], only: ['square'], text: [.08, .08, .72, .44], align: 'start', circles: [[.78, .8, .34, 'soft']], els: [[.48, .5, .48, .46, 0]] },
  snsBubble: { name: '말풍선', traits: { align: '중앙', style: '그림·사진 함께', space: '보통' }, best: ['SNS', '카드뉴스'], only: ['square'], shapes: [[0, 0, 1, 1, 'soft'], [.08, .07, .84, .47, 'bg', .06]], tail: [.46, .535, .1, .06], on: 'bg', solid: true, text: [.14, .1, .72, .41], align: 'middle', els: [[.3, .6, .4, .38, 0], [.06, .7, .18, .22, -6], [.76, .7, .18, .22, 6]] },
  snsTicket: { name: '쿠폰', traits: { align: '중앙', style: '그림·사진 함께', space: '촘촘함' }, best: ['SNS', '카드뉴스'], only: ['square'], topics: ['할인'], shapes: [[0, 0, 1, 1, 'accent'], [.08, .1, .84, .8, 'bg', .03]], cut: .68, on: 'bg', solid: true, text: [.14, .28, .72, .37], align: 'middle', info: ['line', .14, .72, .72, .13], els: [[.4, .12, .2, .16, 0]] },
  snsNotice: { name: '공지 목록', traits: { align: '좌측', style: '글자 위주', space: '넉넉함' }, best: ['SNS', '카드뉴스'], only: ['square'], topics: ['공지', '정보'], shapes: [[0, 0, 1, .035, 'accent']], veil: [.05, .07, .9, .82], text: [.09, .1, .74, .36], align: 'start', info: ['rows', .09, .52, .82, .34], els: [[.74, .08, .19, .19, 0]] },
};

const HEX = /^#[0-9a-f]{6}$/i;
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '');
export const units = (s) => [...s].reduce((n, c) => n + (/[\u1100-\uffff]/.test(c) ? 0.96 : c === ' ' ? 0.3 : /[A-Z0-9%]/.test(c) ? 0.68 : 0.56), 0);

export function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  return .2126 * r + .7152 * g + .0722 * b;
}
export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + .05) / (y + .05);
}
export const readable = (want, on, min = 4.5) =>
  contrast(want, on) >= min ? want : contrast('#FFFFFF', on) > contrast('#1B1B1B', on) ? '#FFFFFF' : '#1B1B1B';

export function wrap(text, size, width) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? line + ' ' + word : word;
      if (units(next) * size <= width) { line = next; continue; }
      if (line) out.push(line);
      line = '';
      for (const ch of word) {
        if (line && units(line + ch) * size > width) { out.push(line); line = ''; }
        line += ch;
      }
    }
    out.push(line);
  }
  return out;
}

function textBlock(d, [x, y, w, h], align, ink, accent, W, H) {
  const base = Math.min(W, H);
  const scale = (d.big === false ? .8 : 1) * (W > H * 1.15 ? 1.25 : 1);
  const title = ['title', d.title, (d.emphasis ? .066 : .108) * scale, 800, ink, 1.18, d.emphasis ? .012 : d.subFirst ? .02 : 0];
  const sub = ['sub', d.sub, .038, 500, ink, 1.45, .028];
  const parts = [
    ...(d.subFirst ? [sub] : []),
    ['emphasis', d.emphasis, .2 * scale, 900, d.point, 1.12, .01],
    title,
    ...(d.subFirst ? [] : [sub]),
    ...d.body.map((b, i) => ['body', b, .031, 400, ink, 1.5, i ? .008 : .034]),
  ].filter((p) => p[1]);
  // 단어 하나만 다음 줄로 떨어지지 않게, 조금 줄여서 맞으면 줄인다
  const widest = Math.max(...String(d.title).split('\n').map(units)), shrink = w / (widest * base * title[2] * 1.01);
  if (shrink < 1 && shrink > .7) title[2] *= shrink;
  let k = 1, rows, total;
  for (; ; k *= .94) {
    rows = []; total = 0;
    for (const [, text, size, weight, color, lh, gap] of parts) {
      const px = base * size * k;
      total += rows.length ? base * gap * k : 0;
      for (const line of wrap(text, px, w)) { rows.push({ line, px, weight, color, y: total + px * .86 }); total += px * lh; }
    }
    if (d.cta) total += base * .115 * k;
    if (total <= h || k < .25) break;
  }
  const top = y + Math.max(0, (h - total) / 2);
  const ax = align === 'middle' ? x + w / 2 : x;
  let out = rows.map((r) => `<text x="${ax.toFixed(1)}" y="${(top + r.y).toFixed(1)}" font-size="${r.px.toFixed(1)}" font-weight="${r.weight}" fill="${r.color}" text-anchor="${align}">${esc(r.line)}</text>`).join('');
  if (d.cta) {
    const px = base * .034 * k, bw = Math.min(w, units(d.cta) * px + px * 2.6), bh = px * 2.1;
    const bx = align === 'middle' ? ax - bw / 2 : x, by = top + total - bh;
    out += `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${(bh / 2).toFixed(1)}" fill="${accent}"/>` +
      `<text x="${(bx + bw / 2).toFixed(1)}" y="${(by + bh * .66).toFixed(1)}" font-size="${px.toFixed(1)}" font-weight="700" fill="${readable('#FFFFFF', accent)}" text-anchor="middle">${esc(d.cta)}</text>`;
  }
  return out;
}

/** '항목  내용' 형태의 줄을 정보띠·카드·목록으로 그린다 */
function infoBlock(d, [kind, ...rel], W, H, p, ink) {
  const rows = d.body.filter(Boolean).slice(0, 4), n = rows.length;
  if (!n) return '';
  const [x, y, w, h] = [rel[0] * W, rel[1] * H, rel[2] * W, rel[3] * H], base = Math.min(W, H);
  const text = (t, tx, ty, px, fill, room, anchor = 'middle', weight = 500) => {
    const fit = Math.min(px, room / Math.max(1, units(t)));
    return `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-size="${fit.toFixed(1)}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(t)}</text>`;
  };
  const box = (bx, by, bw, bh, fill, r) => `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${r.toFixed(1)}" fill="${fill}"/>`;
  const cw = w / n, gap = base * .02;
  let s = kind === 'bar' ? box(x, y, w, h, p.accent, h * .2) : '';
  rows.forEach((row, i) => {
    const m = row.match(/^(\S{1,6})\s{2,}(.+)$/), label = m?.[1] ?? '', value = m?.[2] ?? row, cx = x + cw * (i + .5);
    if (kind === 'rows') {
      const rh = Math.min(h / n, h / 3), ry = y + rh * i, lw = base * .13, bh = rh * .62;
      if (label) s += box(x, ry, lw, bh, p.accent, bh * .3) + text(label, x + lw / 2, ry + bh * .67, base * .034, readable('#FFFFFF', p.accent), lw * .84, 'middle', 700);
      s += text(value, x + (label ? lw + gap * 1.4 : 0), ry + bh * .69, base * .04, ink, w - (label ? lw + gap * 1.4 : 0), 'start');
    } else if (kind === 'cards') {
      s += box(x + cw * i + gap / 2, y, cw - gap, h, p.soft, base * .02);
      const fill = readable(p.ink, p.soft), room = cw - gap * 2.4;
      if (label) s += text(label, cx, y + h * .4, base * .034, readable(p.accent, p.soft, 3), room, 'middle', 800);
      s += text(value, cx, y + h * (label ? .72 : .57), base * .03, fill, room);
    } else {
      const fill = kind === 'bar' ? readable('#FFFFFF', p.accent) : ink, px = Math.min(h * .3, base * .028);
      if (label) s += text(label, cx, y + h * .4, px * .9, fill, cw - gap * 2, 'middle', 800);
      s += text(value, cx, y + h * (label ? .75 : .6), px, fill, cw - gap * 2);
    }
  });
  return s;
}

const shapeOf = (f) => (f.w / f.h > 1.15 ? 'wide' : f.w / f.h < .87 ? 'tall' : 'square');
export const layoutsFor = (format) => Object.keys(LAYOUTS).filter((k) => LAYOUTS[k].only?.includes(shapeOf(FORMATS[format])) ?? true);

export const slotCount = (layout) => LAYOUTS[layout].els.length;

/** images: { 소재id: dataURL } */
export function render(d, images = {}) {
  const { w: W, h: H } = FORMATS[d.format];
  const L0 = LAYOUTS[d.layout], L = H > W && L0.tall ? { ...L0, ...L0.tall } : L0;
  const p = d.palette, box = (a) => [a[0] * W, a[1] * H, a[2] * W, a[3] * H];
  const rect = ([x, y, w, h], fill, extra = '') => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${fill}" ${extra}/>`;
  const bgImg = images[d.bg];
  let s = rect([0, 0, W, H], p.bg), on = p.bg;
  if (bgImg) s += `<image href="${esc(bgImg)}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>`;
  if (L.half && !bgImg) s += rect(L.half === 'right' ? [W * .55, 0, W * .45, H] : [0, 0, W, H * .49], p.soft);
  const tb = box(L.text), r = Math.min(W, H);
  for (const [x, y, w, h, color, round = 0] of L.shapes ?? []) {
    if (bgImg && w === 1 && h === 1) continue; // 배경 소재를 가리지 않는다
    s += rect(box([x, y, w, h]), p[color], `rx="${(round * r).toFixed(1)}"`);
  }
  for (const [x, y, size, color] of L.circles ?? []) s += `<circle cx="${x * W}" cy="${y * H}" r="${(size * r).toFixed(1)}" fill="${p[color]}"/>`;
  if (L.tail) { const [x, y, w, h] = box(L.tail); s += `<path d="M${x} ${y}h${w}l${-w * .7} ${h}z" fill="${p.bg}"/>`; }
  if (L.cut) s += `<path d="M${W * .11} ${H * L.cut}H${W * .89}" stroke="${p.accent}" stroke-width="${r * .004}" stroke-dasharray="${r * .014} ${r * .012}"/>`;
  if (L.on) on = p[L.on];
  if (L.card) { on = p.bg; if (!bgImg) s = rect([0, 0, W, H], p.soft); s += rect(box(L.card), p.bg, `rx="${W * .03}"`); }
  else if (L.band) { on = p.accent; s += rect(box(L.band), p.accent); }
  else if (bgImg && !L.solid && L.on !== 'accent') { const m = Math.min(W, H) * .035; s += rect(L.veil ? box(L.veil) : [tb[0] - m, tb[1] - m, tb[2] + 2 * m, tb[3] + 2 * m], p.bg, `rx="${m}" fill-opacity=".9"`); }
  if (L.frame) { const m = Math.min(W, H) * .04; s += rect([m, m, W - 2 * m, H - 2 * m], 'none', `stroke="${p.accent}" stroke-width="${m * .16}" rx="${m * .5}"`); }
  if (L.bar) s += rect([W * .045, tb[1], W * .012, tb[3]], p.accent);
  L.els.forEach((e, i) => {
    const [x, y, w, h] = box(e), img = images[d.els[i]];
    const turn = `transform="rotate(${e[4]} ${(x + w / 2).toFixed(1)} ${(y + h / 2).toFixed(1)})"`;
    if (img) s += `<image href="${esc(img)}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" ${turn}/>`;
    else if (!d.compact) {
      const px = Math.min(W, H) * .022, c = L.frame || !L.half ? p.accent : p.ink;
      s += `<g ${turn} opacity=".45">${rect([x, y, w, h], 'none', `rx="${px}" stroke="${c}" stroke-width="3" stroke-dasharray="14 12"`)}<text x="${x + w / 2}" y="${y + h / 2 + px * .35}" font-size="${px}" fill="${c}" text-anchor="middle">소재 자리</text></g>`;
    }
  });
  const ink = readable(p.ink, on);
  const accent = L.band || L.on === 'accent' ? p.bg : p.accent;
  s += textBlock({ ...d, subFirst: L.subFirst, point: readable(accent, on, 3), body: L.foot || L.info ? [] : d.body, cta: L.info ? '' : d.cta }, tb, L.align, ink, accent, W, H);
  if (L.info) {
    s += infoBlock(d, L.info, W, H, p, ink);
  }
  if (L.foot) {
    const px = Math.min(W, H) * .026, x = L.foot === 'end' ? W * .94 : W * .07;
    if (bgImg && d.body.length && on !== p.accent) {
      const fw = Math.max(...d.body.map(units)) * px + px * 1.6, fh = d.body.length * px * 1.5 + px;
      s += rect([L.foot === 'end' ? x - fw + px * .8 : x - px * .8, H * .94 + px * .8 - fh, fw, fh], p[L.foot === 'end' ? L.footOn ?? 'bg' : 'bg'], `rx="${px * .4}" fill-opacity=".9"`);
    }
    d.body.forEach((b, i) => { s += `<text x="${x.toFixed(1)}" y="${(H * .94 - (d.body.length - 1 - i) * px * 1.5).toFixed(1)}" font-size="${px.toFixed(1)}" fill="${readable(p.ink, L.foot === 'end' ? p[L.footOn ?? 'bg'] : on)}" text-anchor="${L.foot}">${esc(b)}</text>`; });
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Pretendard,'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif">${s}</svg>`;
}

function rng(seed) {
  return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** 추천 배치마다 색이 다른 시안을 만든다 */
export function drafts({ format, title, sub, emphasis = '', els = [], bgs = [], layouts, palettes, rules = {}, from = 0 }, seed, per = 2) {
  const r = rng(seed);
  return layouts.flatMap((layout, i) => Array.from({ length: per }, (_, j) => {
    const n = i * per + j;
    return { format, layout, rank: from + i + 1, palette: palettes[n % palettes.length], title, sub, emphasis, big: rules.level !== '제목이 조금 큼',
      body: LAYOUTS[layout].info ? FORMATS[format].info ?? FORMATS[format].body : rules.space === '넉넉함' ? FORMATS[format].body.slice(0, 2) : FORMATS[format].body, cta: FORMATS[format].cta,
      bg: bgs.length ? bgs[n % bgs.length] : null, els: shuffle(els, r).slice(0, slotCount(layout)), compact: els.length > 0, pool: shuffle(els, r).slice(0, 6) };
  }));
}

export function aiPrompt({ format, title, sub, tags = [], assets = [], emphasis = '', topic = '', principle = '', layouts = [], toc = [], n = format === '발표자료' ? 3 : 6 }) {
  const f = FORMATS[format];
  const list = assets.map((a, i) => `${i + 1}번 [${a.kind === 'bg' ? '배경' : '요소'}] ${a.name.replace(/\s+/g, ' ')}`).join('\n') || '(없음)';
  return `당신은 한국 템플릿 판매 작가를 돕는 디자이너입니다. 아래 주제로 서로 뚜렷하게 다른 템플릿 시안 ${n}개를 기획해 주세요.

주제: ${title.replace(/\n/g, ' ')}
보조 문구: ${sub}
종류와 크기: ${format} (${f.w}x${f.h})
주제 분위기: ${topic || '자유'}
가장 먼저 읽혀야 할 것: ${emphasis || '제목'}
제작 원칙: ${principle || '(없음)'}
${format === '발표자료' ? `목차: ${toc.join(', ') || '주제에 맞게 4개를 정해 주세요'}
` : ''}참고 태그: ${tags.join(', ') || '(없음)'}

사용할 수 있는 내 소재:
${list}
(번호표 이미지를 첨부했다면 그림을 보고 어울리는 조합을 고르세요.)

고를 수 있는 배치 (추천: ${layouts.join(', ') || '없음'}. 추천 배치를 우선 쓰세요):
${layoutsFor(format).map((k) => `- ${k}: ${LAYOUTS[k].name}, 요소 최대 ${LAYOUTS[k].els.length}개${LAYOUTS[k].info ? ', body를 "항목  내용" 형식(사이 공백 2칸)으로 3줄' : ''}`).join('\n')}

규칙:
- 제작 원칙을 지키되 기존 템플릿의 배치·색·그림을 흉내 내지 말고 새로 만듭니다.
- 가장 먼저 읽혀야 할 것이 한눈에 들어오고, 시선이 위에서 아래로 흐르게 합니다.
- 구매자가 내용만 바꿔 쓸 수 있도록 문구는 자연스러운 예시로 씁니다. 날짜와 전화번호는 0으로 둡니다.
- 제목은 16자 이내, 줄바꿈은 \\n, body는 0~4줄입니다.
- 글자색(ink)과 바탕색(bg)은 밝기 차이가 뚜렷해야 합니다. 색은 #RRGGBB 형식입니다.
- 실제 상표, 캐릭터, 유명인 이름은 쓰지 않습니다.
- 설명 없이 아래 형식의 JSON만 코드 블록으로 답합니다. background와 elements에는 위 소재 번호만 씁니다. 배경이 필요 없으면 null입니다.

{"designs":[{"layout":"center","emphasis":"30%처럼 가장 크게 쓸 말, 없으면 빈칸","title":"제목","sub":"보조 문구","body":["내용"],"cta":"버튼 문구","colors":{"bg":"#FFF6EA","ink":"#3A1D1A","accent":"#C8372D","soft":"#F6D9C4"},"background":null,"elements":[1]${format === '발표자료' ? ',"pages":{"toc":["목차 1","목차 2","목차 3","목차 4"],"points":[{"heading":"소제목","desc":"한 줄 설명"}],"left":{"title":"현재","lines":["내용"]},"right":{"title":"개선 후","lines":["내용"]},"numbers":[{"value":"00%","label":"설명"}],"closing":"감사합니다"}' : ''}}]}${format === '발표자료' ? `

발표자료는 표지마다 속지 5장(목차·본문·비교·숫자 강조·마무리)이 세트입니다. pages에 속지 문구를 쓰세요.
- 목차 1~3번째가 차례로 본문(points)·비교(left, right)·숫자(numbers) 속지의 제목이 됩니다.
- points 3개, lines 각 3개, numbers 3개로 하고, 실제 통계를 지어내지 말고 숫자는 0으로 두세요.` : ''}`;
}

export function parseAi(text, { format, assets = [] }) {
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  if (a < 0 || b < a) throw new Error('답변에서 시안 데이터를 찾지 못했어요. AI 답변 전체를 붙여넣어 주세요.');
  let data;
  try { data = JSON.parse(text.slice(a, b + 1).replace(/[“”]/g, '"')); }
  catch { throw new Error('답변이 중간에 잘렸거나 형식이 달라요. AI에게 "JSON만 다시 써 줘"라고 요청해 보세요.'); }
  const str = (v, n) => (typeof v === 'string' ? v.replace(/\\n/g, '\n').trim().slice(0, n) : '');
  const idOf = (n, kind) => { const x = assets[Number(n) - 1]; return x && x.kind === kind ? x.id : null; };
  const list = (Array.isArray(data.designs) ? data.designs : [data]).filter((d) => d && str(d.title, 60)).slice(0, 12);
  if (!list.length) throw new Error('답변에 시안이 없어요. 요청문을 다시 복사해 물어봐 주세요.');
  const usable = layoutsFor(format);
  return list.map((d, i) => {
    const layout = usable.includes(d.layout) ? d.layout : usable[i % usable.length];
    const c = d.colors ?? {}, def = PALETTES[i % PALETTES.length];
    const palette = ['bg', 'ink', 'accent', 'soft'].every((k) => HEX.test(c[k])) ? { name: 'AI 추천', bg: c.bg, ink: c.ink, accent: c.accent, soft: c.soft } : def;
    return { format, layout, palette, title: str(d.title, 60), emphasis: str(d.emphasis, 12), sub: str(d.sub, 80), body: (Array.isArray(d.body) ? d.body : []).slice(0, 4).map((x) => str(x, 80)).filter(Boolean),
      cta: str(d.cta, 24), bg: idOf(d.background, 'bg'), els: (Array.isArray(d.elements) ? d.elements : []).map((n) => idOf(n, 'el')).filter(Boolean).slice(0, slotCount(layout)), compact: assets.some((x) => x.kind === 'el'),
      pool: assets.filter((x) => x.kind === 'el').map((x) => x.id).slice(0, 6), pages: d.pages };
  });
}
