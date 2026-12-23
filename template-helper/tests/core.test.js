import test from 'node:test';
import assert from 'node:assert/strict';
import { pageKind, parseDetail, parseSearch, tagRanking, toCsv } from '../lib/collect.js';
import { EVENTS, chart, chartDay, deadlineText, isoDay, nextDate, timing } from '../lib/trend.js';
import { TYPES } from '../lib/season-data.js';
import { FORMATS, LAYOUTS, PALETTES, aiPrompt, contrast, layoutsFor, slotCount, drafts, parseAi, render, wrap } from '../lib/design.js';
import { CHECKS, DEFAULT_RULES, TOPICS, TYPE_PAGE, analyze, compare, palettesFor, principle, recommend, topicOf } from '../lib/reference.js';
import { PAGES, cleanContent, contentFor, deckOf, draw, familyOf, pageText } from '../lib/deck.js';
import { EYE, SOURCES, checkSize, cleanKeywords, inspect, splitKeywords, suggestName } from '../lib/guide.js';
import { extraOrigins } from '../lib/assets.js';

const page = (queries, query = {}) => `<script id="__NEXT_DATA__" type="application/json">${JSON.stringify({ query, props: { pageProps: { dehydratedState: { queries } } } })}</script>`;
const D = (s) => Date.parse(s) / 86400000;

test('주소 구분', () => {
  assert.equal(pageKind('https://www.miricanvas.com/ko/templates/presentation/1md1y'), 'detail');
  assert.equal(pageKind('https://www.miricanvas.com/ko/template/all-types/크리스마스'), 'search');
  for (const u of ['https://www.miricanvas.com/ko/templates/pages/2', 'https://www.miricanvas.com/ko/templates', 'https://evil.com/ko/templates/a/b', '', 'chrome://x']) assert.equal(pageKind(u), null);
});
test('상세·검색 페이지 읽기', () => {
  const t = parseDetail(page([{ queryKey: ['template', 'detail', 1], state: { data: { idx: 1, title: '안내', keywordList: ['병원', '병원', ' 공지 '], pageList: [1, 2], templateTypeIdList: ['card'] } } }]));
  assert.deepEqual(t, { id: '1', title: '안내', type: 'card', pages: 2, tags: ['병원', '공지'] });
  const s = parseSearch(page([{ queryKey: ['template', 'related_term_list', 'x'], state: { data: { data: { relatedSearchTermList: ['가', '나'] } } } },
    { queryKey: ['template', 'page_recommend_list', {}], state: { data: { data: { list: [{ idx: 1, title: '빨강 안내' }, { idx: 2, title: '파랑 안내' }] } } } }], { keyword: 'x' }));
  assert.deepEqual(s.related, ['가', '나']); assert.deepEqual(s.words[0], ['안내', 2]);
  assert.equal(parseDetail('<html>'), null); assert.equal(parseSearch('<html>'), null);
});
test('태그 순위와 엑셀 파일', () => {
  const saved = [{ title: '=1+1', type: 'a', tags: ['x', 'y'], url: 'u', savedAt: '2026-12-22T' }, { title: 'b"c', type: 'a', tags: ['x'], url: 'u', savedAt: '2026-12-22T' }];
  assert.deepEqual(tagRanking(saved)[0], ['x', 2]);
  assert.match(toCsv(saved), /"'=1\+1"/); assert.match(toCsv(saved), /"b""c"/);
});
test('행사 날짜', () => {
  const at = (rule, from) => isoDay(nextDate(rule, D(from)));
  assert.equal(at(['lunar', 1, 1], '2026-12-22'), '2027-02-07');
  assert.equal(at(['lunar', 8, 15], '2026-12-22'), '2027-09-15');
  assert.equal(at(['lunar', 4, 8], '2028-01-01'), '2028-05-02');
  assert.equal(at(['easter'], '2027-01-01'), '2027-03-28');
  assert.equal(at(['easter'], '2028-01-01'), '2028-04-16');
  assert.equal(at(['nth', 11, 3, 4], '2027-01-01'), '2027-11-18');
  assert.equal(at(['fixed', 1, 1], '2026-12-22'), '2027-01-01');
});
test('오전 9시(한국)에 기준일이 바뀐다', () => {
  assert.equal(isoDay(chartDay(Date.parse('2026-12-22T08:59:00+09:00'))), '2026-12-21');
  assert.equal(isoDay(chartDay(Date.parse('2026-12-22T09:00:00+09:00'))), '2026-12-22');
});
test('순위표: 1년 내내 정상 계산', () => {
  assert.equal(timing(44).score, 100);
  for (let i = 0; i < 366; i += 7) {
    const c = chart(D('2026-12-22') + i);
    assert.deepEqual(c.map((x) => x.rank), c.map((_, j) => j + 1));
    assert.ok(c.every((x) => x.elements.length >= 4 && x.due && Number.isFinite(x.score) && x.history.length === 30));
    for (const t of TYPES) assert.ok(c.some((x) => x.type === t));
  }
  const keys = EVENTS.flatMap((e) => e[3].map((x) => x[0]));
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(EVENTS.every((e) => e[3].every((x) => TYPES.includes(x[1]) && x.length === 6)));
});
test('시안: 모든 종류·배치가 안전한 SVG', () => {
  for (const format of Object.keys(FORMATS)) for (const layout of Object.keys(LAYOUTS)) {
    const s = render({ format, layout, palette: PALETTES[0], emphasis: '30%', title: '<script>&"\u0001', sub: 'x'.repeat(80), body: ['가'.repeat(80)], cta: '확인', bg: 'b', els: ['e'] }, { b: 'data:b', e: 'data:e' });
    assert.ok(!/<script|NaN|undefined|\u0001/.test(s)); assert.match(s, /data:e/); assert.match(s, /data:b/);
  }
  assert.ok(PALETTES.every((p) => contrast(p.ink, p.bg) >= 7));
  assert.deepEqual(wrap('가나 다라', 10, 25), ['가나', '다라']);
});
test('시안은 추천 배치와 고른 소재만 쓴다', () => {
  const out = drafts({ format: 'SNS', title: 't', sub: '', els: ['a', 'b'], bgs: ['c'], layouts: ['center', 'focus', 'hero'], palettes: PALETTES }, 7);
  assert.equal(out.length, 6); assert.deepEqual([...new Set(out.map((d) => d.layout))], ['center', 'focus', 'hero']);
  assert.ok(out.every((d) => d.bg === 'c' && d.els.length && d.els.every((e) => ['a', 'b'].includes(e))));
});
const cover = (left) => {
  const w = 240, h = 135, px = new Uint8ClampedArray(w * h * 4).fill(255);
  for (const y0 of [40, 60, 80]) for (let y = y0; y < y0 + 10; y++) for (let x = left; x < left + 80; x++) if (x % 4 < 2) px.set([20, 20, 20, 255], (y * w + x) * 4);
  return analyze(px, w, h);
};
test('표지 분석: 정렬·바탕·여백', () => {
  assert.equal(cover(80).align, '중앙'); assert.equal(cover(16).align, '좌측');
  assert.equal(cover(16).space, '넉넉함'); assert.equal(cover(16).color, '밝은 바탕 + 강조색 1~2개');
  for (const [k, v] of Object.entries(cover(16))) assert.ok(CHECKS[k].options.includes(v));
  assert.equal(analyze(new Uint8ClampedArray(400), 10, 10).color, '진한 바탕');
});
test('5개 이상, 60% 이상일 때만 공통 규칙', () => {
  const L = cover(16), C = cover(80);
  assert.equal(compare([L, L, L, L]).align.common, false);
  assert.deepEqual(compare([L, L, L, C, C]).align, { value: '좌측', count: 3, total: 5, common: true });
  assert.equal(compare([L, L, C, C, { ...C, align: '비대칭' }]).align.common, false);
});
test('추천은 규칙을 따른다', () => {
  assert.equal(recommend({ format: '발표자료', rules: { align: '중앙', space: '넉넉함' } })[0].id, 'cover');
  assert.equal(recommend({ format: '발표자료', rules: DEFAULT_RULES.발표자료 })[0].id, 'coverLeft');
  assert.equal(recommend({ format: 'SNS', rules: DEFAULT_RULES.SNS, emphasis: '30%' })[0].id, 'focus');
  assert.equal(recommend({ format: 'SNS', rules: { align: '비대칭' } })[0].id, 'diagonal');
  for (const t of Object.keys(TOPICS)) for (const color of CHECKS.color.options) assert.ok(palettesFor(t, { color }).length >= 3);
  assert.equal(topicOf('여름세일'), '할인'); assert.equal(topicOf('설 연휴 휴무 안내'), '공지');
});
test('원칙 문장', () => {
  assert.equal(principle('SNS', { align: '중앙', color: '밝은 바탕 + 강조색 1~2개', space: '넉넉함' }), 'SNS 템플릿은 글자를 화면 중앙에 두고, 밝은 바탕에 강조색 1~2개만 쓰고, 여백을 충분히 남긴다.');
  assert.equal(principle('SNS', {}), '');
  for (const [k, { options }] of Object.entries(CHECKS)) for (const o of options) assert.match(principle('SNS', { [k]: o }), /다\.$/);
  for (const t of TYPES) assert.ok(TYPE_PAGE[t] && DEFAULT_RULES[t]);
});
test('AI 답변 읽기', () => {
  const assets = [{ id: 'A', kind: 'el', name: '꽃' }, { id: 'B', kind: 'bg', name: '하늘' }];
  assert.match(aiPrompt({ format: 'SNS', title: '봄', sub: '', assets }), /2번 \[배경\] 하늘/);
  const [d] = parseAi('네!\n```json\n{"designs":[{"layout":"constructor","title":"봄\\n축제","colors":{"bg":"red\\"/>"},"background":2,"elements":[1,2,99],"body":["a",3]}]}\n```', { format: 'SNS', assets });
  assert.equal(d.title, '봄\n축제'); assert.equal(d.bg, 'B'); assert.deepEqual(d.els, ['A']); assert.deepEqual(d.body, ['a']);
  assert.ok(LAYOUTS[d.layout] && PALETTES.includes(d.palette));
  assert.throws(() => parseAi('모르겠어요', { format: 'SNS' }), /찾지 못했어요/); assert.throws(() => parseAi('{"a":}', { format: 'SNS' }), /잘렸/);
});
test('이미지 서버 권한', () => assert.deepEqual(extraOrigins(['https://file.miricanvas.com/a', 'https://cdn.x.com/a', 'https://notmiricanvas.com/a', 'data:image/png']), ['https://cdn.x.com/*', 'https://notmiricanvas.com/*']));
test('유형별 배치 수와 글자 영역', () => {
  assert.equal(layoutsFor('발표자료').length, 17); assert.equal(layoutsFor('SNS').length, 17); assert.equal(layoutsFor('포스터').length, 11);
  assert.ok(!layoutsFor('SNS').some((k) => k.startsWith('cover') && LAYOUTS[k].only));
  assert.equal(recommend({ format: 'SNS', rules: { align: '좌측', space: '넉넉함' }, topic: '공지' })[0].id, 'snsNotice');
  assert.ok(recommend({ format: 'SNS', rules: DEFAULT_RULES.SNS, topic: '할인' }).slice(0, 3).some((x) => x.id === 'snsTicket'));
  const [d] = parseAi('{"designs":[{"layout":"coverBar","title":"a"}]}', { format: 'SNS' });
  assert.ok(layoutsFor('SNS').includes(d.layout));
  for (const L of Object.values(LAYOUTS)) for (const [x, y, w, h] of [L.text, ...L.els]) assert.ok(x >= 0 && y >= 0 && x + w <= 1.001 && y + h <= 1.001, L.name);
  for (const k of Object.keys(LAYOUTS)) assert.ok(slotCount(k) >= 1);
});
test('발표자료 세트: 표지와 속지 5장', () => {
  const families = new Set();
  for (const layout of layoutsFor('발표자료')) for (const els of [[], ['e']]) for (const bgs of [[], ['b']]) {
    const [c] = drafts({ format: '발표자료', title: '사업\n계획서', sub: 's', els, bgs, layouts: [layout], palettes: [PALETTES[5]] }, 1, 1);
    c.content = contentFor(c.title, ['<b>&', '둘']);
    const pages = deckOf(c); families.add(familyOf(layout));
    assert.deepEqual(pages.slice(1).map((p) => p.page), Object.keys(PAGES));
    assert.ok(pages.every((p) => p.palette === c.palette));
    assert.equal(pages[2].title, c.content.toc[0]); assert.equal(pages[3].title, '둘');
    for (const p of pages) { const s = draw(p, { e: 'data:e', b: 'data:b' }); assert.ok(!/<b>|NaN|undefined|null|Infinity/.test(s), layout + p.page); assert.ok(pageText(p)); }
  }
  assert.equal(families.size, 3);
  assert.equal(deckOf({ title: '옛 기록' }).length, 1);
});
test('AI 속지 내용 검사', () => {
  assert.deepEqual(cleanContent(undefined, '계획'), contentFor('계획'));
  const c = cleanContent({ toc: ['a', 3, 'b', 'c'], points: [{ heading: 'h' }, null, { heading: 'i', desc: 'd' }], left: 'x', right: { lines: ['r'] }, numbers: [{ value: '0%' }], closing: '끝' }, '교육');
  assert.deepEqual(c.toc, ['a', 'b', 'c']); assert.equal(c.points.length, 2); assert.deepEqual(c.right.lines, ['r']); assert.equal(c.left.lines.length, 3); assert.equal(c.numbers.length, 3); assert.equal(c.closing, '끝');
  assert.match(aiPrompt({ format: '발표자료', title: 'x', sub: '' }), /"pages"/); assert.doesNotMatch(aiPrompt({ format: 'SNS', title: 'x', sub: '' }), /"pages"/);
});
const base = { type: '발표자료', w: 1920, h: 1080, pages: 6, variants: 1, url: '', name: '파랑 모던 병원 운영 계획서', keywords: ['파랑', '병원'], text: '감사합니다', person: false, print: false, images: [] };
const levels = (v, l) => inspect({ ...base, ...v }).filter((x) => x.level === l).map((x) => x.title).join('|');
test('규격 검사: 바른 템플릿은 지적 없음', () => { assert.equal(levels({}, 'fix'), ''); assert.equal(levels({}, 'look'), ''); });
test('규격 검사: 공식 규칙 위반', () => {
  assert.match(levels({ w: 1080, h: 1080 }, 'fix'), /크기/); assert.match(levels({ w: 1280, h: 720 }, 'look'), /비율은 맞/);
  assert.match(levels({ variants: 2 }, 'fix'), /변형/); assert.equal(levels({ pages: 1, variants: 3 }, 'fix'), ''); assert.match(levels({ pages: 1, variants: 4 }, 'fix'), /너무 많음/);
  for (const n of ['빨강색의 귀여운 형태의 카드뉴스', '핑크색의 키치한 발레학원 모집 홍보 포스터', '파랑색과 핫핑크의 단순한 쇼핑몰 소셜 미디어 정사각형']) assert.match(levels({ name: n }, 'fix'), /유형 이름/);
  for (const n of ['베이지와 카키색의 빈티지한 파머스마켓 홍보', '빨강색의 레트로한 오픈행사 광고']) assert.equal(levels({ name: n }, 'fix') + levels({ name: n }, 'look'), '');
  assert.match(levels({ keywords: Array.from({ length: 26 }, (_, i) => 'k' + i) }, 'fix'), /26개/); assert.match(levels({ keywords: ['PPT', '병원'] }, 'fix'), /PPT/);
  assert.match(levels({ url: 'https://www.miricanvas.com/v/153fqcr' }, 'fix'), /공유/); assert.match(levels({ url: 'https://www.miricanvas.com/v2/ko/design2/v/0a9c-1' }, 'fix'), /공유/); assert.equal(levels({ url: 'https://www.miricanvas.com/v2/ko/design2/0a9cac30' }, 'fix'), '');
  assert.match(levels({ person: true }, 'fix'), /인물/); assert.equal(levels({ person: true, text: '*페이지 내 인물 사진은 샘플이미지 입니다.' }, 'fix'), ''); assert.equal(levels({ person: true, print: true }, 'fix'), '');
  assert.match(levels({ images: [{ name: 'a.png', w: 1080, h: 1080 }] }, 'fix'), /a?비율/); assert.match(levels({ images: [{ name: 'a.png', w: 3840, h: 2160, code: true }] }, 'fix'), /QR/);
  assert.match(levels({ text: 'www.test.com 010-1234-5678' }, 'look'), /링크.*번호/); assert.equal(levels({ text: '문의 010-0000-0000' }, 'look'), '');
  assert.equal(checkSize('안내문', 210, 297), 'ok'); assert.equal(checkSize('카드뉴스', 1080, 1350), 'ok');
  assert.deepEqual(cleanKeywords(splitKeywords('병원 템플릿, 병원, #겨울\n카드뉴스')), ['병원', '겨울']);
  assert.ok(EYE.every((x) => SOURCES[x.src]) && inspect({ ...base, name: '', text: '', keywords: [], w: 0 }).every((x) => SOURCES[x.src]));
});
test('절기·복날 날짜와 올릴 마감', () => {
  const at = (rule, from) => isoDay(nextDate(rule, D(from)));
  assert.equal(at(['term', 315], '2026-12-22'), '2027-02-04'); assert.equal(at(['term', 0], '2027-01-01'), '2027-03-21'); assert.equal(at(['term', 270], '2026-12-22'), '2026-12-22');
  assert.equal(at(['bok'], '2025-01-01'), '2025-07-20'); assert.equal(at(['bok'], '2026-01-01'), '2026-07-15'); assert.equal(at(['lunar', 1, 15], '2026-12-22'), '2027-02-21');
  assert.match(deadlineText(47, D('2027-02-07')), /12월 25일까지 올리세요 \(3일 남음/); assert.match(deadlineText(44, D('2027-02-07')), /오늘 마감/);
  assert.match(deadlineText(35, D('2027-02-07')), /1월 8일까지/); assert.match(deadlineText(3, D('2026-12-25')), /내년용/);
  const banned = chart(D('2026-12-22')).flatMap((x) => x.tags).filter((t) => cleanKeywords([t])[0] !== t); assert.deepEqual(banned, []);
});
test('이름 초안: 공식 순서로 만들고 유형 이름은 넣지 않는다', () => {
  const make = (subject, topic, palette = PALETTES[0]) => suggestName({ subject, topic, palette });
  assert.equal(make('벚꽃 축제 포스터', '시즌', PALETTES[3]), '분홍 따뜻한 벚꽃 축제 홍보'); assert.equal(make('설 연휴\n휴무 안내', '공지'), '크림 깔끔한 설 연휴 휴무 안내');
  assert.equal(make('화이트데이 이벤트', '할인'), '크림 강렬한 화이트데이 이벤트 홍보'); assert.equal(make('현충일 추모 카드', '시즌'), '크림 정갈한 현충일 추모');
  assert.equal(make('송년회 초대장', '시즌', PALETTES[7]), '버건디 따뜻한 송년회 초대');
  const ai = (bg, accent) => make('봄 세일', '할인', { name: 'AI 추천', bg, accent });
  assert.match(ai('#ffffff', '#2667c9'), /^파랑 /); assert.match(ai('#111111', '#ffcc00'), /^검정 /); assert.match(ai('#ffffff', '#c8372d'), /^빨강 /);
  for (const x of chart(D('2026-12-22'), 1, 999)) for (const p of PALETTES) { const name = make(x.keyword, topicOf([x.title, ...x.tags].join(' ')), p); assert.equal(levels({ name }, 'fix') + levels({ name }, 'look'), '', name); }
});
