// 시안 만들기: 배치 + 색 + 문구 + 내 소재 → SVG

export const FORMATS = {
  카드뉴스: { w: 1080, h: 1080, body: ['핵심 내용을 한 줄로 적어요', '두 번째 내용을 적어요', '세 번째 내용을 적어요'], cta: '자세히 보기' },
  포스터: { w: 1240, h: 1754, body: ['일시  0월 0일 (요일)', '장소  장소를 입력하세요', '문의  000-0000-0000'], cta: '지금 참여하기' },
  안내문: { w: 1240, h: 1754, body: ['기간  0월 0일 ~ 0월 0일', '대상  대상을 입력하세요', '문의  000-0000-0000'], cta: '' },
  발표자료: { w: 1920, h: 1080, body: ['작성일  0000.00.00', '작성자  이름을 입력하세요'], cta: '' },
  SNS: { w: 1080, h: 1080, body: [], cta: '' },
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
};

const HEX = /^#[0-9a-f]{6}$/i;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '');
const units = (s) => [...s].reduce((n, c) => n + (/[\u1100-\uffff]/.test(c) ? 0.96 : c === ' ' ? 0.3 : /[A-Z0-9%]/.test(c) ? 0.68 : 0.56), 0);

export function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  return .2126 * r + .7152 * g + .0722 * b;
}
export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + .05) / (y + .05);
}
const readable = (want, on, min = 4.5) =>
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
  const tb = box(L.text);
  if (L.card) { on = p.bg; if (!bgImg) s = rect([0, 0, W, H], p.soft); s += rect(box(L.card), p.bg, `rx="${W * .03}"`); }
  else if (L.band) { on = p.accent; s += rect(box(L.band), p.accent); }
  else if (bgImg) { const m = Math.min(W, H) * .035; s += rect([tb[0] - m, tb[1] - m, tb[2] + 2 * m, tb[3] + 2 * m], p.bg, `rx="${m}" fill-opacity=".9"`); }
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
  const accent = L.band ? p.bg : p.accent;
  s += textBlock({ ...d, subFirst: L.subFirst, point: readable(accent, on, 3), body: L.foot ? [] : d.body }, tb, L.align, ink, accent, W, H);
  if (L.foot) {
    const px = Math.min(W, H) * .026, x = L.foot === 'end' ? W * .94 : W * .07;
    d.body.forEach((b, i) => { s += `<text x="${x.toFixed(1)}" y="${(H * .94 - (d.body.length - 1 - i) * px * 1.5).toFixed(1)}" font-size="${px.toFixed(1)}" fill="${ink}" text-anchor="${L.foot}">${esc(b)}</text>`; });
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Pretendard,'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif">${s}</svg>`;
}

function rng(seed) {
  return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** 추천 배치마다 색이 다른 시안을 만든다 */
export function drafts({ format, title, sub, emphasis = '', els = [], bgs = [], layouts, palettes, rules = {} }, seed, per = 2) {
  const r = rng(seed);
  return layouts.flatMap((layout, i) => Array.from({ length: per }, (_, j) => {
    const n = i * per + j;
    return { format, layout, rank: i + 1, palette: palettes[n % palettes.length], title, sub, emphasis, big: rules.level !== '제목이 조금 큼',
      body: rules.space === '넉넉함' ? FORMATS[format].body.slice(0, 2) : FORMATS[format].body, cta: FORMATS[format].cta,
      bg: bgs.length ? bgs[n % bgs.length] : null, els: shuffle(els, r).slice(0, slotCount(layout)), compact: els.length > 0 };
  }));
}

export function aiPrompt({ format, title, sub, tags = [], assets = [], emphasis = '', topic = '', principle = '', layouts = [], n = 6 }) {
  const f = FORMATS[format];
  const list = assets.map((a, i) => `${i + 1}번 [${a.kind === 'bg' ? '배경' : '요소'}] ${a.name.replace(/\s+/g, ' ')}`).join('\n') || '(없음)';
  return `당신은 한국 템플릿 판매 작가를 돕는 디자이너입니다. 아래 주제로 서로 뚜렷하게 다른 템플릿 시안 ${n}개를 기획해 주세요.

주제: ${title.replace(/\n/g, ' ')}
보조 문구: ${sub}
종류와 크기: ${format} (${f.w}x${f.h})
주제 분위기: ${topic || '자유'}
가장 먼저 읽혀야 할 것: ${emphasis || '제목'}
제작 원칙: ${principle || '(없음)'}
참고 태그: ${tags.join(', ') || '(없음)'}

사용할 수 있는 내 소재:
${list}
(번호표 이미지를 첨부했다면 그림을 보고 어울리는 조합을 고르세요.)

고를 수 있는 배치 (추천: ${layouts.join(', ') || '없음'}. 추천 배치를 우선 쓰세요):
${Object.entries(LAYOUTS).map(([k, v]) => `- ${k}: ${v.name}, 요소 최대 ${v.els.length}개`).join('\n')}

규칙:
- 제작 원칙을 지키되 기존 템플릿의 배치·색·그림을 흉내 내지 말고 새로 만듭니다.
- 가장 먼저 읽혀야 할 것이 한눈에 들어오고, 시선이 위에서 아래로 흐르게 합니다.
- 구매자가 내용만 바꿔 쓸 수 있도록 문구는 자연스러운 예시로 씁니다. 날짜와 전화번호는 0으로 둡니다.
- 제목은 16자 이내, 줄바꿈은 \\n, body는 0~4줄입니다.
- 글자색(ink)과 바탕색(bg)은 밝기 차이가 뚜렷해야 합니다. 색은 #RRGGBB 형식입니다.
- 실제 상표, 캐릭터, 유명인 이름은 쓰지 않습니다.
- 설명 없이 아래 형식의 JSON만 코드 블록으로 답합니다. background와 elements에는 위 소재 번호만 씁니다. 배경이 필요 없으면 null입니다.

{"designs":[{"layout":"center","emphasis":"30%처럼 가장 크게 쓸 말, 없으면 빈칸","title":"제목","sub":"보조 문구","body":["내용"],"cta":"버튼 문구","colors":{"bg":"#FFF6EA","ink":"#3A1D1A","accent":"#C8372D","soft":"#F6D9C4"},"background":null,"elements":[1]}]}`;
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
  return list.map((d, i) => {
    const layout = Object.hasOwn(LAYOUTS, d.layout) ? d.layout : Object.keys(LAYOUTS)[i % Object.keys(LAYOUTS).length];
    const c = d.colors ?? {}, def = PALETTES[i % PALETTES.length];
    const palette = ['bg', 'ink', 'accent', 'soft'].every((k) => HEX.test(c[k])) ? { name: 'AI 추천', bg: c.bg, ink: c.ink, accent: c.accent, soft: c.soft } : def;
    return { format, layout, palette, title: str(d.title, 60), emphasis: str(d.emphasis, 12), sub: str(d.sub, 80), body: (Array.isArray(d.body) ? d.body : []).slice(0, 4).map((x) => str(x, 80)).filter(Boolean),
      cta: str(d.cta, 24), bg: idOf(d.background, 'bg'), els: (Array.isArray(d.elements) ? d.elements : []).map((n) => idOf(n, 'el')).filter(Boolean).slice(0, slotCount(layout)), compact: assets.some((x) => x.kind === 'el') };
  });
}
