// 레퍼런스 7단계: 같은 유형의 표지를 비교해 '반복되는 규칙'만 찾고, 그 규칙으로 배치를 추천한다.
// 원본의 그림·색·배치 좌표는 저장하지 않는다.
import { LAYOUTS, PALETTES, layoutsFor, luminance, slotCount } from './design.js';

export const TYPE_PAGE = { 카드뉴스: 'card_news', 포스터: 'web_post_ver_poster', 안내문: 'general_document_ver', 발표자료: 'presentation', SNS: 'social_media_square' };
export const MIN = 5;

export const CHECKS = {
  align: { name: '정렬 방식', options: ['중앙', '좌측', '비대칭'] },
  level: { name: '크기 계층', options: ['제목이 아주 큼', '제목이 조금 큼'] },
  color: { name: '컬러 사용', options: ['밝은 바탕 + 강조색 1~2개', '밝은 바탕 + 여러 색', '진한 바탕'] },
  style: { name: '이미지/요소', options: ['글자 위주', '그림·사진 함께', '사진이 가득'] },
  space: { name: '여백과 밀도', options: ['넉넉함', '보통', '촘촘함'] },
  contrast: { name: '시각적 대비', options: ['뚜렷함', '부드러움'] },
};

export const shape = (w, h) => (w / h > 1.15 ? 'wide' : w / h < 0.87 ? 'tall' : 'square');

const lum = (r, g, b) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

/** 밝기가 급히 바뀌는 점이 촘촘히 이어진 가로 구간 = 글자 줄로 본다 */
function textLines(px, w, h) {
  const L = new Float32Array(w * h), edge = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) L[i] = lum(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]);
  for (let y = 0; y < h; y++) for (let x = 1; x < w; x++) if (Math.abs(L[y * w + x] - L[y * w + x - 1]) > 0.16) edge[y * w + x] = 1;
  // 세로로 길게 이어진 선은 테두리이므로 뺀다
  for (let x = 1; x < w; x++) {
    let n = 0;
    for (let y = 0; y < h; y++) n += edge[y * w + x];
    if (n > h * 0.5) for (let y = 0; y < h; y++) edge[y * w + x] = 0;
  }
  const out = [], gap = w * 0.055;
  for (let y = 0; y < h; y++) {
    let start = -1, last = -1, n = 0;
    const close = () => { const len = last - start; if (start >= 0 && len > w * 0.1 && n / len > 0.16) out.push({ left: start / w, right: last / w, n }); };
    for (let x = 1; x < w; x++) if (edge[y * w + x]) {
      if (start < 0 || x - last > gap) { close(); start = x; n = 0; }
      last = x; n++;
    }
    close();
  }
  return out;
}

function alignment(lines) {
  if (!lines.length) return '중앙';
  const sum = (a) => a.reduce((t, l) => t + l.right - l.left, 0), all = sum(lines);
  const center = sum(lines.filter((l) => Math.abs((l.left + l.right) / 2 - 0.5) < 0.045));
  let left = 0;
  for (let x = 0.03; x < 0.4; x += 0.01) left = Math.max(left, sum(lines.filter((l) => Math.abs(l.left - x) < 0.02 && (l.left + l.right) / 2 < 0.455)));
  if (Math.max(left, center) / all < 0.2) return '비대칭';
  return left > center ? '좌측' : '중앙';
}

/** 작게 줄인 표지의 픽셀(RGBA)로 6가지 항목을 추정한다 */
export function analyze(px, w, h) {
  const n = w * h, at = (i) => [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]];
  const bins = new Map();
  for (let i = 0; i < n; i++) {
    const [r, g, b] = at(i), k = (r >> 5) << 6 | (g >> 5) << 3 | (b >> 5), v = bins.get(k) ?? [0, 0, 0, 0];
    v[0]++; v[1] += r; v[2] += g; v[3] += b; bins.set(k, v);
  }
  const top = [...bins.values()].sort((a, b) => b[0] - a[0]);
  const bg = top[0].slice(1).map((v) => v / top[0][0]);
  const mask = new Uint8Array(n);
  let content = 0, hard = 0;
  for (let i = 0; i < n; i++) {
    const [r, g, b] = at(i), d = Math.hypot(r - bg[0], g - bg[1], b - bg[2]);
    if (d > 45) { mask[i] = 1; content++; }
    if (Math.abs(lum(r, g, b) - lum(...bg)) > 0.45) hard++;
  }
  const runs = [];
  let run = 0;
  for (let y = 0; y < h; y++) {
    let count = 0;
    for (let x = 0; x < w; x++) count += mask[y * w + x];
    if (count > w * 0.06) run++; else { if (run) runs.push(run / h); run = 0; }
  }
  if (run) runs.push(run / h);
  const align = alignment(textLines(px, w, h));

  const fill = content / n, big = top.filter((v) => v[0] / n > 0.004).length;
  const hues = new Array(12).fill(0);
  for (const v of top) {
    const [r, g, b] = v.slice(1).map((x) => x / v[0] / 255), max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    if (d < 0.25) continue;
    const deg = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    hues[Math.floor(deg * 2) % 12] += v[0] / n;
  }
  const hueCount = hues.filter((v) => v > 0.02).length;
  const flat = top[0][0] / n;
  return {
    align,
    level: Math.max(0, ...runs) > 0.13 ? '제목이 아주 큼' : '제목이 조금 큼',
    color: lum(...bg) < 0.5 ? '진한 바탕' : hueCount <= 2 ? '밝은 바탕 + 강조색 1~2개' : '밝은 바탕 + 여러 색',
    style: big > 34 && flat < 0.35 ? '사진이 가득' : fill > 0.2 || big > 14 ? '그림·사진 함께' : '글자 위주',
    space: fill < 0.3 ? '넉넉함' : fill < 0.55 ? '보통' : '촘촘함',
    contrast: hard / n > 0.04 ? '뚜렷함' : '부드러움',
  };
}

/** 여러 표지에서 60% 이상 반복되면 공통 규칙, 아니면 개별 특징 */
export function compare(list) {
  return Object.fromEntries(Object.keys(CHECKS).map((k) => {
    const n = new Map();
    for (const x of list) n.set(x[k], (n.get(x[k]) ?? 0) + 1);
    const [value, count] = [...n].sort((a, b) => b[1] - a[1])[0] ?? [null, 0];
    return [k, { value, count, total: list.length, common: list.length >= MIN && count / list.length >= 0.6 }];
  }));
}

/** 비교 표본이 없을 때 쓰는 기본 규칙. 2026-12 미리캔버스 유형별 첫 화면 30개를 훑어본 경향 */
export const DEFAULT_RULES = {
  발표자료: { align: '좌측', level: '제목이 아주 큼', color: '밝은 바탕 + 강조색 1~2개', space: '넉넉함' },
  포스터: { align: '중앙', level: '제목이 아주 큼', color: '밝은 바탕 + 강조색 1~2개', style: '그림·사진 함께' },
  SNS: { align: '중앙', level: '제목이 아주 큼', color: '밝은 바탕 + 강조색 1~2개', style: '그림·사진 함께' },
  카드뉴스: { align: '중앙', level: '제목이 아주 큼', color: '밝은 바탕 + 강조색 1~2개', style: '그림·사진 함께' },
  안내문: { level: '제목이 아주 큼', color: '밝은 바탕 + 강조색 1~2개', style: '그림·사진 함께', space: '넉넉함' },
};

export const TOPICS = { 할인: '할인·이벤트', 공지: '공지·안내', 시즌: '시즌·축하', 정보: '정보·교육' };
export const topicOf = (text) =>
  /할인|세일|특가|프로모션|홍보|이벤트/.test(text) ? '할인' : /휴무|안내|공지|모집|채용/.test(text) ? '공지' : /건강|교육|보고|계획|소개|수칙|캠페인/.test(text) ? '정보' : '시즌';

/** 규칙에 맞는 배치 순위와 이유 */
export function recommend({ format, rules, emphasis = '', elements = 0, topic = '' }) {
  return layoutsFor(format).map((id) => {
    const L = LAYOUTS[id];
    let score = 0;
    const why = [];
    if (rules.align && L.traits.align === rules.align) { score += 4; why.push(`${rules.align} 정렬`); }
    if (rules.style && L.traits.style === (rules.style === '글자 위주' ? '글자 위주' : '그림·사진 함께')) { score += 2; why.push(rules.style); }
    if (rules.space && L.traits.space === rules.space) { score += 2; why.push(`여백 ${rules.space}`); }
    if (L.best?.includes(format)) { score += 2; why.push(`${format}에 알맞은 구조`); }
    if (L.topics?.includes(topic)) { score += 2; why.push(`${TOPICS[topic]}에 어울림`); }
    if (id === 'focus') { if (emphasis) { score += 4; why.push(`'${emphasis}'이 가장 먼저 읽힘`); } else score -= 2; }
    if (elements && slotCount(id) >= Math.min(elements, 2)) score += 1;
    return { id, name: L.name, score, why: why.length ? why : ['다른 느낌의 비교용'] };
  }).sort((a, b) => b.score - a.score);
}

/** 주제에 어울리는 색을 앞에 두고, 바탕 밝기 규칙을 지킨다 */
export function palettesFor(topic, rules) {
  const dark = rules.color === '진한 바탕';
  return PALETTES.filter((p) => luminance(p.bg) < 0.25 === dark)
    .map((p, i) => [p, (p.topics.includes(topic) ? 0 : 100) + i]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
}

export function principle(format, rules) {
  const say = {
    align: { 중앙: '글자를 화면 중앙에 두고', 좌측: '글자를 왼쪽에 맞추고', 비대칭: '글자와 그림을 비대칭으로 놓고' },
    level: { '제목이 아주 큼': '제목을 아주 크게 하고', '제목이 조금 큼': '제목을 본문보다 조금 크게 하고' },
    color: { '밝은 바탕 + 강조색 1~2개': '밝은 바탕에 강조색 1~2개만 쓰고', '밝은 바탕 + 여러 색': '밝은 바탕에 여러 색을 쓰고', '진한 바탕': '진한 바탕을 쓰고' },
    style: { '글자 위주': '글자 위주로 구성하고', '그림·사진 함께': '그림을 함께 놓고', '사진이 가득': '사진을 크게 깔고' },
    space: { 넉넉함: '여백을 충분히 남기고', 보통: '여백을 적당히 남기고', 촘촘함: '정보를 촘촘히 담고' },
    contrast: { 뚜렷함: '핵심 문구를 뚜렷하게 대비시키고', 부드러움: '대비를 부드럽게 하고' },
  };
  const parts = Object.keys(CHECKS).map((k) => say[k][rules[k]]).filter(Boolean);
  if (!parts.length) return '';
  return `${format} 템플릿은 ${parts.join(', ').replace(/하고$/, '한다').replace(/남기고$/, '남긴다').replace(/시키고$/, '시킨다').replace(/담고$/, '담는다').replace(/쓰고$/, '쓴다').replace(/두고$/, '둔다').replace(/맞추고$/, '맞춘다').replace(/놓고$/, '놓는다').replace(/깔고$/, '깐다')}.`;
}

/** 미리캔버스 탭 안에서 실행된다. 바깥 변수를 쓰면 안 된다. 상세 화면이면 '비슷한 템플릿'만 찾는다 */
export function scanCovers(detail) {
  const root = detail ? document.querySelector('[data-f^="RecommendTemplateWrapper"]') : document;
  if (!root) return [];
  const seen = new Map();
  for (const el of root.querySelectorAll('img[src*="/template_json_thumb/"]')) {
    const url = el.src.split('?')[0], w = el.naturalWidth || +el.getAttribute('width'), h = el.naturalHeight || +el.getAttribute('height');
    if (w && h && !seen.has(url)) seen.set(url, { url, title: el.alt, w, h });
  }
  return [...seen.values()];
}
