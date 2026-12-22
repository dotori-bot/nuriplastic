import test from 'node:test';
import assert from 'node:assert/strict';
import { pageKind, parseDetail, parseSearch, tagRanking, toCsv } from '../lib/collect.js';
import { chart, chartDay, isoDay, nextDate, timing } from '../lib/trend.js';
import { EVENTS, TYPES } from '../lib/season-data.js';
import { FORMATS, LAYOUTS, PALETTES, aiPrompt, contrast, drafts, parseAi, render, wrap } from '../lib/design.js';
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
  assert.equal(timing(40).score, 100);
  for (let i = 0; i < 366; i += 7) {
    const c = chart(D('2026-12-22') + i);
    assert.deepEqual(c.map((x) => x.rank), c.map((_, j) => j + 1));
    assert.ok(c.every((x) => Number.isFinite(x.score) && x.history.length === 30));
    for (const t of TYPES) assert.ok(c.some((x) => x.type === t));
  }
  const keys = EVENTS.flatMap((e) => e[3].map((x) => x[0]));
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(EVENTS.every((e) => e[3].every((x) => TYPES.includes(x[1]) && x.length === 6)));
});
test('시안: 모든 종류·배치가 안전한 SVG', () => {
  for (const format of Object.keys(FORMATS)) for (const layout of Object.keys(LAYOUTS)) {
    const s = render({ format, layout, palette: PALETTES[0], title: '<script>&"\u0001', sub: 'x'.repeat(80), body: ['가'.repeat(80)], cta: '확인', bg: 'b', els: ['e'] }, { b: 'data:b', e: 'data:e' });
    assert.ok(!/<script|NaN|undefined|\u0001/.test(s)); assert.match(s, /data:e/); assert.match(s, /data:b/);
  }
  assert.ok(PALETTES.every((p) => contrast(p.ink, p.bg) >= 7));
  assert.deepEqual(wrap('가나 다라', 10, 25), ['가나', '다라']);
});
test('자동 시안은 고른 소재만 쓴다', () => {
  const out = drafts({ format: 'SNS', title: 't', sub: '', els: ['a', 'b'], bgs: ['c'] }, 7);
  assert.equal(out.length, 6); assert.equal(new Set(out.map((d) => d.layout)).size, 6);
  assert.ok(out.every((d) => d.bg === 'c' && d.els.length && d.els.every((e) => ['a', 'b'].includes(e))));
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
