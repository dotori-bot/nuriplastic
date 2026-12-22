// 발표자료 세트: 표지의 색·정렬·장식을 이어받은 속지 5장
import { FORMATS, LAYOUTS, esc, readable, render, units, wrap } from './design.js';

const { w: W, h: H } = FORMATS.발표자료;
export const PAGES = { toc: '목차', body: '본문', compare: '비교', number: '숫자 강조', closing: '마무리' };

// 표지 배치 → 속지 틀. panel: 왼쪽 색면, sheet: 바탕 위 흰 종이, line: 여백과 강조선
const FAMILY = {
  split: 'panel', coverPanel: 'panel', band: 'panel', coverCorner: 'panel', diagonal: 'panel',
  coverBar: 'sheet', coverWindow: 'sheet', card: 'sheet', coverStage: 'sheet', focus: 'sheet',
};
export const familyOf = (layout) => FAMILY[layout] ?? 'line';

const P = (heading, desc) => ({ heading, desc });
// toc의 1~3번째가 본문·비교·숫자 속지의 제목이 된다. 숫자는 모두 바꿔 쓸 빈 값이다.
const PRESETS = [
  [/소개|포트폴리오|브랜드|회사/, { toc: ['회사 개요', '우리의 강점', '주요 성과', '함께할 계획'],
    points: [P('비전', '우리가 이루고 싶은 목표를 적어요'), P('핵심 가치', '일하는 기준을 한 줄로 적어요'), P('주요 서비스', '대표 서비스를 간단히 적어요')],
    left: { title: '일반적인 방식', lines: ['기존 방식의 특징', '고객이 느끼는 불편', '걸리는 시간과 비용'] }, right: { title: '우리의 방식', lines: ['우리만의 차별점', '고객이 얻는 이점', '줄어드는 시간과 비용'] },
    numbers: [['00년', '업력'], ['000곳', '함께한 고객'], ['00%', '재계약률']], closing: '감사합니다' }],
  [/보고|결산|성과|실적/, { toc: ['주요 활동', '전후 비교', '핵심 성과', '향후 과제'],
    points: [P('활동 1', '진행한 일을 한 줄로 적어요'), P('활동 2', '결과가 드러나게 적어요'), P('활동 3', '배운 점을 함께 적어요')],
    left: { title: '시작 전', lines: ['당시 상황', '주요 문제', '목표 수준'] }, right: { title: '진행 후', lines: ['달라진 상황', '해결한 문제', '달성 수준'] },
    numbers: [['00%', '목표 달성률'], ['00건', '완료한 과제'], ['0.0배', '전년 대비']], closing: '감사합니다' }],
  [/교육|강의|수업|특강|건강|안전|예방/, { toc: ['꼭 알아둘 내용', '올바른 방법', '숫자로 보기', '정리와 질문'],
    points: [P('첫째', '가장 중요한 내용을 적어요'), P('둘째', '예시를 들어 설명해요'), P('셋째', '실천 방법을 적어요')],
    left: { title: '이렇게 하지 마세요', lines: ['잘못된 예 1', '잘못된 예 2', '잘못된 예 3'] }, right: { title: '이렇게 하세요', lines: ['올바른 예 1', '올바른 예 2', '올바른 예 3'] },
    numbers: [['0명 중 0명', '관련 통계'], ['00%', '예방 효과'], ['0분', '하루 실천 시간']], closing: '질문 있으신가요?' }],
];
const PLAN = { toc: ['추진 배경', '현황과 개선 방향', '핵심 목표', '실행 계획'],
  points: [P('배경', '왜 필요한지 한 줄로 적어요'), P('목적', '무엇을 이루려는지 적어요'), P('기대 효과', '달라질 점을 적어요')],
  left: { title: '현재', lines: ['지금의 상황', '주요 문제점', '한계와 비용'] }, right: { title: '개선 후', lines: ['바뀌는 모습', '해결되는 문제', '기대 효과'] },
  numbers: [['00%', '목표 성장률'], ['000명', '목표 고객'], ['0억 원', '필요 예산']], closing: '감사합니다' };

export function contentFor(title, toc = []) {
  const base = PRESETS.find(([re]) => re.test(title))?.[1] ?? PLAN;
  const own = toc.map((t) => t.trim().slice(0, 24)).filter(Boolean).slice(0, 6);
  return { ...base, toc: [...own, ...base.toc.slice(own.length)] };
}

/** AI 답변의 속지 내용을 검사하고 빠진 부분은 기본 문구로 채운다 */
export function cleanContent(raw, title) {
  const base = contentFor(title), str = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');
  const list = (v, n) => (Array.isArray(v) ? v : []).map((x) => str(x, n)).filter(Boolean);
  if (!raw || typeof raw !== 'object') return base;
  const side = (v, d) => { const lines = list(v?.lines, 40).slice(0, 4); return { title: str(v?.title, 20) || d.title, lines: lines.length ? lines : d.lines }; };
  const toc = list(raw.toc, 24).slice(0, 6);
  const points = (Array.isArray(raw.points) ? raw.points : []).map((p) => P(str(p?.heading, 24), str(p?.desc, 60))).filter((p) => p.heading).slice(0, 4);
  const numbers = (Array.isArray(raw.numbers) ? raw.numbers : []).map((n) => [str(n?.value, 12), str(n?.label, 24)]).filter((n) => n[0]).slice(0, 4);
  return { toc: toc.length >= 3 ? toc : base.toc, points: points.length >= 2 ? points : base.points, left: side(raw.left, base.left), right: side(raw.right, base.right),
    numbers: numbers.length >= 2 ? numbers : base.numbers, closing: str(raw.closing, 24) || base.closing };
}

/** 표지 1장 → [표지, 속지 5장] */
export function deckOf(cover) {
  if (!cover.content) return [cover];
  const pool = cover.pool ?? [], pick = (i) => (pool.length ? pool[i % pool.length] : null);
  const { format, layout, palette, bg, compact, content, rank } = cover, deck = cover.title.replace(/\n/g, ' ');
  const base = { format, layout, palette, compact, content, deck, rank };
  const [a, b, c] = content.toc;
  return [cover,
    { ...base, page: 'toc', no: 2, title: '목차', el: pick(1) }, { ...base, page: 'body', no: 3, title: a, el: pick(0) },
    { ...base, page: 'compare', no: 4, title: b, el: null }, { ...base, page: 'number', no: 5, title: c, el: null },
    { ...base, page: 'closing', no: 6, title: content.closing, bg, el: pick(2) }];
}

export function pageText(d) {
  const c = d.content;
  const inner = { toc: () => c.toc.map((t, i) => `${i + 1}. ${t}`), body: () => c.points.map((p) => `${p.heading}: ${p.desc}`),
    compare: () => [c.left, c.right].flatMap((s) => [`[${s.title}]`, ...s.lines]), number: () => c.numbers.map((n) => `${n[0]} ${n[1]}`), closing: () => [d.deck] };
  return d.page ? [d.title, ...inner[d.page]()].join('\n') : [d.emphasis, d.title, d.sub, ...d.body, d.cta].filter(Boolean).join('\n');
}

const f = (n) => n.toFixed(1);
const rect = (x, y, w, h, fill, r = 0, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(r)}" fill="${fill}" ${extra}/>`;
/** 너비 w, 최대 max줄에 맞을 때까지 글자를 줄여 쓴다. y는 첫 줄의 위쪽 */
function put(t, x, y, w, px, fill, { anchor = 'start', weight = 500, max = 1, mid = false } = {}) {
  let lines = wrap(t, px, w);
  while (lines.length > max && px > 12) { px *= .94; lines = wrap(t, px, w); }
  const top = mid ? y - (lines.length * px * 1.3) / 2 : y;
  return lines.map((l, i) => `<text x="${f(x)}" y="${f(top + px * (1 + i * 1.3))}" font-size="${f(px)}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(l)}</text>`).join('');
}
function picture(d, images, x, y, w, h, color) {
  const src = images[d.el];
  if (src) return `<image href="${esc(src)}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/>`;
  if (d.compact) return '';
  return `<g opacity=".5">${rect(x, y, w, h, 'none', 20, `stroke="${color}" stroke-width="3" stroke-dasharray="14 12"`)}${put('소재 자리', x + w / 2, y + h / 2, w, 24, color, { anchor: 'middle', mid: true })}</g>`;
}

export function draw(d, images = {}) {
  if (!d.page) return render(d, images);
  const p = d.palette, fam = familyOf(d.layout), center = LAYOUTS[d.layout].align === 'middle' && fam !== 'panel';
  const ink = readable(p.ink, p.bg), soft = readable(p.ink, p.soft), onAccent = readable('#FFFFFF', p.accent), point = readable(p.accent, p.bg, 3), pointSoft = readable(p.accent, p.soft, 3);
  const body = d.page === 'closing' ? closing() : inner();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Pretendard,'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif">${body}</svg>`;

  function closing() {
    const img = images[d.bg];
    let s = rect(0, 0, W, H, p.accent);
    if (img) s += `<image href="${esc(img)}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>`;
    const hasPic = images[d.el] || !d.compact;
    const x = center ? 360 : 130, w = 1200, y = 250, h = 580, tx = center ? W / 2 : x + 90, anchor = center ? 'middle' : 'start';
    if (img || fam !== 'panel') s += rect(x, y, w, h, p.bg, 32);
    const [c1, c2] = img || fam !== 'panel' ? [ink, point] : [onAccent, onAccent];
    s += put(d.title, tx, 440, w - 180, 120, c1, { anchor, weight: 800 }) + rect(center ? tx - 60 : tx, 610, 120, 8, c2, 4);
    s += put(d.deck, tx, 650, w - 180, 40, c1, { anchor }) + put('담당자 이름   |   000-0000-0000', tx, 715, w - 180, 32, c1, { anchor });
    if (hasPic) s += center ? picture(d, images, 860, 270, 200, 160, c1) : picture(d, images, 1390, 330, 420, 420, img || fam === 'panel' ? onAccent : onAccent);
    return s;
  }

  function inner() {
    let s, box, foot = ink;
    if (fam === 'panel') {
      s = rect(0, 0, W, H, p.bg) + rect(0, 0, 540, H, p.accent) + rect(80, 130, 80, 8, onAccent, 4) + put(d.title, 80, 170, 390, 76, onAccent, { weight: 800, max: 3 });
      box = [630, 140, 1200, 780]; foot = onAccent;
    } else if (fam === 'sheet') {
      s = rect(0, 0, W, H, p.soft) + rect(70, 70, W - 140, H - 170, p.bg, 24) + rect(70, 70, W - 140, 24, p.accent, 12);
      s += put(d.title, center ? W / 2 : 140, 145, W - 280, 68, ink, { weight: 800, anchor: center ? 'middle' : 'start' });
      box = [140, 285, W - 280, 630]; foot = soft;
    } else {
      s = rect(0, 0, W, H, p.bg);
      if (LAYOUTS[d.layout].circles) s += `<circle cx="${W - 60}" cy="50" r="190" fill="${p.soft}"/>`;
      s += put(d.title, center ? W / 2 : 130, 105, W - 420, 72, ink, { weight: 800, anchor: center ? 'middle' : 'start' }) + rect(center ? W / 2 - 50 : 130, 215, 100, 8, p.accent, 4);
      box = [130, 290, W - 260, 640];
    }
    s += { toc, body: points, compare, number }[d.page](...box);
    s += put(d.deck, 80, H - 70, 380, 24, foot) + put(String(d.no).padStart(2, '0'), W - 80, H - 70, 100, 24, fam === 'panel' ? ink : foot, { anchor: 'end', weight: 700 });
    return s;
  }

  function toc(x, y, w, h) {
    const items = d.content.toc, showPic = fam !== 'panel' && (images[d.el] || !d.compact), lw = showPic ? w * .66 : w;
    const rh = Math.min(150, h / items.length), top = y + (h - rh * items.length) / 2;
    let s = items.map((t, i) => {
      const cy = top + rh * (i + .5);
      return put(String(i + 1).padStart(2, '0'), x, cy, 120, Math.min(64, rh * .5), point, { weight: 800, mid: true }) + put(t, x + 150, cy, lw - 170, Math.min(46, rh * .4), ink, { weight: 600, mid: true }) +
        (i < items.length - 1 ? rect(x, cy + rh / 2 - 1, lw, 2, p.soft) : '');
    }).join('');
    if (showPic) s += picture(d, images, x + w * .72, y + h * .14, w * .28, h * .72, ink);
    return s;
  }

  function points(x, y, w, h) {
    const hasPic = images[d.el] || !d.compact, pw = hasPic ? w * .4 : 0, items = d.content.points, tx = x + (hasPic ? pw + 70 : 0), tw = w - (tx - x), rh = h / items.length;
    let s = hasPic ? rect(x, y, pw, h, p.soft, 24) + picture(d, images, x + 40, y + 40, pw - 80, h - 80, soft) : '';
    items.forEach((it, i) => {
      const cy = y + rh * (i + .5), bh = rh - 24;
      if (!hasPic) s += rect(tx, cy - bh / 2, tw, bh, p.soft, 20);
      const ix = tx + (hasPic ? 0 : 50), c = hasPic ? ink : soft;
      s += `<circle cx="${f(ix + 34)}" cy="${f(cy)}" r="34" fill="${p.accent}"/>` + put(String(i + 1), ix + 34, cy, 60, 34, onAccent, { anchor: 'middle', weight: 800, mid: true });
      s += put(it.heading, ix + 100, cy - 58, tw - 160, 44, c, { weight: 700 }) + put(it.desc, ix + 100, cy + 8, tw - 160, 30, c, { max: 2 });
    });
    return s;
  }

  function compare(x, y, w, h) {
    const gap = 60, cw = (w - gap) / 2;
    return [d.content.left, d.content.right].map((side, i) => {
      const bx = x + i * (cw + gap), fill = i ? p.accent : p.soft, c = i ? onAccent : soft, rh = (h - 190) / side.lines.length;
      return rect(bx, y, cw, h, fill, 28) + put(side.title, bx + cw / 2, y + 55, cw - 80, 50, c, { anchor: 'middle', weight: 800 }) + rect(bx + 60, y + 150, cw - 120, 2, c, 0, 'opacity=".4"') +
        side.lines.map((l, j) => { const cy = y + 165 + rh * (j + .5); return `<circle cx="${f(bx + 72)}" cy="${f(cy)}" r="8" fill="${c}"/>` + put(l, bx + 104, cy, cw - 160, 36, c, { mid: true, max: 2 }); }).join('');
    }).join('') + `<circle cx="${f(x + w / 2)}" cy="${f(y + h / 2)}" r="44" fill="${p.bg}"/><path d="M${f(x + w / 2 - 12)} ${f(y + h / 2 - 20)}l22 20l-22 20" fill="none" stroke="${point}" stroke-width="8"/>`;
  }

  function number(x, y, w, h) {
    const items = d.content.numbers, gap = 40, n = items.length, cw = (w - gap * (n - 1)) / n, ch = Math.min(h, 480), top = y + (h - ch) / 2;
    const px = Math.min(110, ...items.map(([v]) => (cw - 50) / units(v)));
    return items.map(([v, label], i) => { const bx = x + i * (cw + gap);
      return rect(bx, top, cw, ch, p.soft, 28) + rect(bx + cw / 2 - 30, top + 70, 60, 8, p.accent, 4) + put(v, bx + cw / 2, top + ch * .47, cw, px, pointSoft, { anchor: 'middle', weight: 900, mid: true }) +
        put(label, bx + cw / 2, top + ch * .74, cw - 40, 36, soft, { anchor: 'middle', weight: 600, mid: true, max: 2 }); }).join('');
  }
}
