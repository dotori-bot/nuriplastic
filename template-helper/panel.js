import { pageKind, parseDetail, parseSearch, tagRanking, toCsv } from './lib/collect.js';
import { TYPES } from './lib/season-data.js';
import { chart, chartDay, isoDay } from './lib/trend.js';
import { PAGES, cleanContent, contentFor, deckOf, draw, pageText } from './lib/deck.js';
import { FORMATS, LAYOUTS, aiPrompt, drafts, parseAi } from './lib/design.js';
import { CHECKS, DEFAULT_RULES, MIN, TOPICS, TYPE_PAGE, analyze, compare, palettesFor, principle, recommend, scanCovers, shape, topicOf } from './lib/reference.js';
import { EYE, SOURCES, SPEC, cleanKeywords, cleanName, inspect, splitKeywords, suggestName } from './lib/guide.js';
import { allowed, download, extraOrigins, numberSheet, scanPage, svgToPng, toAsset } from './lib/assets.js';

const $ = (id) => document.getElementById(id);
const h = (tag, props = {}, ...kids) => {
  const { aria, ...rest } = props, el = Object.assign(document.createElement(tag), rest);
  for (const [k, v] of Object.entries(aria ?? {})) el.setAttribute('aria-' + k, v);
  el.append(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false));
  return el;
};
const store = chrome.storage.local;
const S = { byDue: false, saved: [], assets: [], history: [], picked: new Set(), images: {}, refs: new Map(), rules: {}, kept: {}, type: '전체', shown: null, view: null };

let timer;
function toast(msg) {
  $('toast').textContent = msg; $('toast').classList.add('on');
  clearTimeout(timer); timer = setTimeout(() => $('toast').classList.remove('on'), 4000);
}
/** 버튼 처리 중 중복 클릭을 막고 오류를 화면에 알린다 */
const on = (id, fn) => $(id).addEventListener('click', (e) => run(e.currentTarget, fn));
async function run(btn, fn) {
  btn.disabled = true;
  try { await fn(); } catch (e) { console.error(e); toast(e.message || '처리하지 못했어요.'); } finally { btn.disabled = false; }
}
const copy = async (text, msg) => { await navigator.clipboard.writeText(text); toast(msg); };
function saveFile(blob, name) {
  const url = URL.createObjectURL(blob);
  h('a', { href: url, download: name.replace(/[\\/:*?"<>|\n]+/g, ' ') }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
const activeTab = async () => (await chrome.tabs.query({ active: true, currentWindow: true }))[0];

// ── 탭
function open(name) {
  for (const n of ['collect', 'trend', 'draft', 'check']) { $(n).hidden = n !== name; $('t-' + n).setAttribute('aria-selected', n === name); $('t-' + n).tabIndex = n === name ? 0 : -1; }
  store.set({ tab: name });
}
document.querySelectorAll('nav button').forEach((b, i, all) => {
  b.onclick = () => open(b.id.slice(2));
  b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = all[(i + d + all.length) % all.length]; n.click(); n.focus(); } };
});

// ── 키워드 콜렉터
let reading = 0;
async function readPage(tab) {
  const kind = pageKind(tab?.url ?? '');
  if (!kind) throw new Error('미리캔버스 템플릿 검색 화면이나 템플릿을 눌러 연 화면에서 사용해 주세요.');
  const mine = ++reading;
  const res = await fetch(tab.url, { credentials: 'omit' });
  if (!res.ok) throw new Error(`미리캔버스 응답 오류 (${res.status}). 잠시 뒤 다시 해 주세요.`);
  const html = await res.text();
  if (mine !== reading) return;
  if (kind === 'detail') {
    const t = parseDetail(html);
    if (!t) throw new Error('태그를 찾지 못했어요. 미리캔버스 화면 구조가 바뀌었을 수 있어요.');
    showTemplate({ ...t, url: tab.url.split(/[?#]/)[0] });
  } else {
    const s = parseSearch(html);
    if (!s || (!s.related.length && !s.words.length)) throw new Error('이 화면에서는 연관 검색어를 찾지 못했어요.');
    showSearch(s);
  }
}
function chips(words, chosen, counts) {
  return h('div', { className: 'chips' }, words.map((w, i) => {
    const b = h('button', { type: 'button', textContent: counts ? `${w} ${counts[i]}` : w, aria: { pressed: chosen.has(w) } });
    b.onclick = () => { chosen.has(w) ? chosen.delete(w) : chosen.add(w); b.setAttribute('aria-pressed', chosen.has(w)); };
    return b;
  }));
}
const need = (set) => { if (!set.size) throw new Error('태그를 하나 이상 골라 주세요.'); return [...set]; };
const btn = (text, fn, cls = '') => { const b = h('button', { textContent: text, className: cls }); b.onclick = () => run(b, fn); return b; };

function showTemplate(t) {
  const chosen = new Set(t.tags);
  $('found').replaceChildren(h('div', { className: 'card' }, h('h3', { textContent: t.title }),
    h('p', { className: 'meta', textContent: `${t.type} · ${t.pages}페이지 · 태그 ${t.tags.length}개` }),
    t.tags.length ? chips(t.tags, chosen) : h('p', { className: 'note', textContent: '이 템플릿에는 공개된 태그가 없어요.' }),
    t.tags.length ? h('div', { className: 'row' },
      btn('목록에 저장', async () => {
        const item = { ...t, tags: need(chosen), savedAt: new Date().toISOString() };
        S.saved = [item, ...S.saved.filter((x) => x.id !== t.id)];
        await store.set({ saved: S.saved }); drawSaved(); toast('저장했어요.');
      }, 'primary'), btn('복사', () => copy(need(chosen).join(', '), '태그를 복사했어요.'))) : null));
}
function showSearch(s) {
  const chosen = new Set(s.related);
  $('found').replaceChildren(h('div', { className: 'card' }, h('h3', { textContent: s.keyword ? `'${s.keyword}' 검색 분석` : '검색 화면 분석' }),
    s.related.length ? [h('p', { className: 'meta', textContent: '미리캔버스 연관 검색어' }), chips(s.related, chosen)] : null,
    s.words.length ? [h('p', { className: 'meta', textContent: `첫 화면 템플릿 ${s.count}개 제목에 자주 나온 단어` }), chips(s.words.map((w) => w[0]), chosen, s.words.map((w) => w[1]))] : null,
    h('div', { className: 'row' }, btn('고른 단어 복사', () => copy(need(chosen).join(', '), '복사했어요.'), 'primary'))));
}
function drawSaved() {
  $('savedN').textContent = S.saved.length || '';
  $('savedTools').hidden = !S.saved.length;
  const top = tagRanking(S.saved).slice(0, 20);
  $('ranking').replaceChildren(...(S.saved.length > 1 ? [h('div', { className: 'card' }, h('h3', { textContent: '저장한 템플릿에 자주 나온 태그' }),
    (() => { const set = new Set(top.slice(0, 10).map((t) => t[0])); return [chips(top.map((t) => t[0]), set, top.map((t) => t[1])),
      h('div', { className: 'row' }, btn('고른 태그 복사', () => copy(need(set).join(', '), '복사했어요.')), btn('이 태그로 시안', () => startDraft({ tags: need(set) })))]; })())] : []));
  $('saved').replaceChildren(...(S.saved.length ? S.saved.map((s) => h('div', { className: 'card' },
    h('h3', {}, h('a', { href: s.url, target: '_blank', rel: 'noopener', textContent: s.title })), h('p', { className: 'meta', textContent: s.type }), h('div', { textContent: s.tags.join(', ') }),
    h('div', { className: 'row' }, btn('복사', () => copy(s.tags.join(', '), '태그를 복사했어요.')), btn('시안 만들기', () => startDraft({ tags: s.tags })),
      btn('삭제', async () => { S.saved = S.saved.filter((x) => x !== s); await store.set({ saved: S.saved }); drawSaved(); }, 'quiet'))))
    : [h('p', { className: 'empty', textContent: '저장한 템플릿이 아직 없어요.' })]));
}
on('grab', async () => readPage(await activeTab()));
$('mode').onchange = (e) => { store.set({ mode: e.target.checked }); if (e.target.checked) toast('이제 템플릿을 누르면 태그를 바로 보여드려요.'); };
chrome.tabs.onUpdated.addListener(async (id, info) => {
  if (!info.url || !$('mode').checked || pageKind(info.url) !== 'detail') return;
  const tab = await activeTab();
  if (tab?.id === id) readPage({ url: info.url }).catch((e) => toast(e.message));
});
on('csv', () => saveFile(new Blob([toCsv(S.saved)], { type: 'text/csv' }), `템플릿태그_${isoDay(chartDay())}.csv`));
on('clear', async () => { if (confirm(`저장한 템플릿 ${S.saved.length}개를 모두 삭제할까요?`)) { S.saved = []; await store.set({ saved: [] }); drawSaved(); } });

// ── 스톡트렌드
function spark(history) {
  const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path');
  const pts = history.map((r, i) => `${(i / (history.length - 1)) * 100},${2 + (Math.min(r, 40) / 40) * 20}`);
  path.setAttribute('d', 'M' + pts.join('L')); svg.append(path);
  svg.setAttribute('viewBox', '0 0 100 24'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('class', 'spark');
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', `최근 30일 순위: ${history[0]}위에서 ${history.at(-1)}위`);
  return svg;
}
let drawnDay;
function drawTrend() {
  const today = drawnDay = chartDay();
  $('asof').textContent = isoDay(today);
  const chip = (textContent, pressed, onclick) => h('button', { textContent, aria: { pressed }, onclick: () => { onclick(); drawTrend(); } });
  $('types').replaceChildren(...['전체', '절기·세시', ...TYPES].map((t) => chip(t, S.type === t, () => { S.type = t; })));
  $('order').replaceChildren(chip('추천 순', !S.byDue, () => { S.byDue = false; }), chip('마감 빠른 순', S.byDue, () => { S.byDue = true; }));
  let rows = chart(today).filter((x) => S.type === '전체' || (S.type === '절기·세시' ? x.term : x.type === S.type));
  // 마감 순에서는 이미 늦은 것과 마감이 없는 것을 뺀다
  if (S.byDue) rows = rows.filter((x) => x.left !== null && x.tone !== 'late').sort((p, q) => p.deadline - q.deadline || p.rank - q.rank);
  rows = rows.slice(0, 20);
  $('chart').replaceChildren(...rows.map((x) => h('li', { className: 'card' },
    h('div', { className: 'rank' }, String(x.rank), h('small', { textContent: x.isNew ? 'NEW' : x.delta > 0 ? `▲${x.delta}` : x.delta < 0 ? `▼${-x.delta}` : '변동 없음' })),
    h('div', {}, h('h3', { textContent: x.keyword }),
      h('p', { className: 'meta' }, h('span', { className: 'badge ' + x.tone, textContent: x.label }), ` ${x.grade}등급 · ${x.type} · ${x.left === null ? '1년 내내' : `${x.event} D-${x.left} (${x.date})`}${x.streak ? ` · ${x.streak >= 30 ? '30일 이상' : x.streak + '일'} 연속` : ''}`),
      h('p', { className: 'due ' + x.tone }, h('b', { textContent: '올릴 마감 ' }), x.due),
      h('div', { textContent: x.tip }), h('p', { className: 'els' }, h('b', { textContent: '함께 만들 요소 ' }), x.elements.join(', ')), h('p', { className: 'meta', textContent: x.tags.map((t) => '#' + t).join(' ') }), spark(x.history),
      h('div', { className: 'row' }, btn('시안 만들기', () => startDraft({ keyword: x.keyword, title: x.title, sub: x.sub, format: x.type, tags: x.tags }), 'primary'),
        btn('태그 복사', () => copy(x.tags.join(', '), '태그를 복사했어요.')),
        btn('요소 복사', () => copy(x.elements.join(', '), '요소 목록을 복사했어요.')),
        btn('미리캔버스 검색', () => chrome.tabs.create({ url: 'https://www.miricanvas.com/ko/template/all-types/' + encodeURIComponent(x.event === '상시 수요' ? x.keyword : x.tags[0]) })))))));
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && drawnDay !== chartDay()) drawTrend(); });

// ── 참고템플릿
$('format').append(...TYPES.map((t) => h('option', { value: t, textContent: `${t} (${FORMATS[t].w}×${FORMATS[t].h})` })));
$('topic').append(...Object.entries(TOPICS).map(([value, textContent]) => h('option', { value, textContent })));
function startDraft({ title, sub, format, tags, keyword }) {
  S.subject = keyword && { title, keyword }; // 제목을 바꾸면 쓰지 않는다
  if (format && format !== $('format').value) { $('format').value = format; changeType(); }
  if (title) { $('title').value = title; $('sub').value = sub ?? ''; $('emphasis').value = ''; }
  $('topic').value = topicOf([title, ...tags].join(' '));
  $('tags').value = tags.slice(0, 20).join(', ');
  open('draft'); scrollTo(0, 0); $('format').focus();
}
const input = () => {
  const title = $('title').value.trim();
  if (!title) { $('title').focus(); throw new Error('제목을 입력해 주세요.'); }
  const format = $('format').value, els = chosenAssets().filter((a) => a.kind === 'el').length, emphasis = $('emphasis').value.trim();
  return { title, subject: S.subject?.title === title ? S.subject.keyword : title, sub: $('sub').value.trim(), format, emphasis, topic: $('topic').value, principle: $('principle').value.trim(), rules: S.rules, toc: $('toc').value.split(',').map((t) => t.trim()).filter(Boolean),
    tags: $('tags').value.split(',').map((t) => t.trim()).filter(Boolean), picks: recommend({ format, rules: S.rules, emphasis, topic: $('topic').value, elements: els }) };
};

// 1~4단계: 유형 → 비교 → 패턴 → 원칙
function changeType() {
  S.refs.clear(); $('coverList').replaceChildren();
  const f = $('format').value, kept = S.kept[f];
  $('tocRow').hidden = f !== '발표자료';
  S.rules = { ...(kept?.rules ?? DEFAULT_RULES[f]) };
  drawRefs(); drawChecks();
  $('principle').value = kept?.principle ?? principle(f, S.rules);
}
$('format').onchange = changeType;
on('openType', () => chrome.tabs.create({ url: 'https://www.miricanvas.com/ko/template/' + TYPE_PAGE[$('format').value] }));

async function coverPixels(url) {
  const src = URL.createObjectURL(await download(url + '?size=400'));
  try {
    const img = new Image(); img.src = src; await img.decode();
    const k = 240 / Math.max(img.naturalWidth, img.naturalHeight), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, c.width, c.height);
    return [g.getImageData(0, 0, c.width, c.height).data, c.width, c.height];
  } finally { URL.revokeObjectURL(src); }
}
function drawRefs() {
  $('refN').textContent = S.refs.size ? `${S.refs.size}개 비교 중` : '';
  $('refClear').hidden = !S.refs.size;
  $('refs').replaceChildren(...[...S.refs].map(([url, r]) => h('img', { src: url + '?size=240', alt: r.title, title: r.title })));
}
function learn() {
  drawRefs();
  if (S.refs.size >= MIN) {
    const c = compare([...S.refs.values()].map((r) => r.result));
    S.rules = Object.fromEntries(Object.entries(c).filter(([, v]) => v.common).map(([k, v]) => [k, v.value]));
    $('principle').value = principle($('format').value, S.rules);
  }
  drawChecks();
}
function drawChecks() {
  const n = S.refs.size, c = n >= MIN ? compare([...S.refs.values()].map((r) => r.result)) : null, kept = S.kept[$('format').value];
  $('checkHelp').textContent = c ? `${n}개에서 60% 이상 반복된 것만 공통 규칙으로 골랐어요. 자동 추정이라 틀릴 수 있으니 눈으로 보고 고쳐 주세요.`
    : n ? `${MIN - n}개 더 고르면 공통 규칙을 찾아드려요.` : kept ? '저장해 둔 내 원칙입니다. 표지를 비교하면 새로 찾아드려요.' : '아직 비교 전이라 기본 규칙을 넣어 두었어요.';
  $('checks').replaceChildren(...Object.entries(CHECKS).map(([k, { name, options }]) => {
    const sel = h('select', {}, h('option', { value: '', textContent: '쓰지 않음 (개별 특징)' }), options.map((o) => h('option', { value: o, textContent: o })));
    sel.value = S.rules[k] ?? '';
    sel.onchange = () => { if (sel.value) S.rules[k] = sel.value; else delete S.rules[k]; $('principle').value = principle($('format').value, S.rules); };
    return h('label', { className: 'check' }, name, sel, c && h('small', { textContent: `${c[k].total}개 중 ${c[k].count}개가 '${c[k].value}' → ${c[k].common ? '공통 규칙' : '개별 특징'}` }));
  }));
}
on('covers', async () => {
  const tab = await activeTab(), kind = pageKind(tab?.url ?? '');
  if (!/^https:\/\/www\.miricanvas\.com\//.test(tab?.url ?? '')) throw new Error("먼저 '미리캔버스에서 이 유형만 보기'를 눌러 주세요.");
  const [{ result }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: scanCovers, args: [kind === 'detail'] });
  const f = FORMATS[$('format').value], want = shape(f.w, f.h);
  const list = (result ?? []).filter((x) => allowed(x.url) && shape(x.w, x.h) === want).slice(0, 60);
  if (!list.length) throw new Error(`이 화면에서 ${$('format').value} 비율의 표지를 찾지 못했어요. 화면을 조금 내린 뒤 다시 눌러 주세요.`);
  $('coverList').replaceChildren(h('div', { className: 'card' }, h('h3', { textContent: kind === 'detail' ? `비슷한 템플릿 ${list.length}개` : `이 화면의 표지 ${list.length}개` }),
    result.length > list.length && h('p', { className: 'note', textContent: '비율이 다른 템플릿은 뺐어요.' }),
    h('div', { className: 'tiles' }, list.map((x) => {
      const b = h('button', { className: 'pic', title: x.title, aria: { pressed: S.refs.has(x.url), label: x.title || '이름 없는 템플릿' } }, h('img', { src: x.url + '?size=240', alt: '', loading: 'lazy' }));
      b.onclick = () => run(b, async () => {
        if (S.refs.has(x.url)) S.refs.delete(x.url);
        else {
          const type = $('format').value, result = analyze(...await coverPixels(x.url));
          if (type !== $('format').value) return;
          S.refs.set(x.url, { title: x.title, result });
        }
        b.setAttribute('aria-pressed', S.refs.has(x.url)); learn();
      });
      return h('div', { className: 'tile' }, b);
    })), h('div', { className: 'row' }, btn('목록 닫기', () => $('coverList').replaceChildren(), 'quiet'))));
});
on('refClear', () => { S.refs.clear(); $('coverList').replaceChildren(); drawRefs(); drawChecks(); });
on('keepRule', async () => {
  const f = $('format').value;
  S.kept[f] = { rules: { ...S.rules }, principle: $('principle').value.trim() };
  await store.set({ kept: S.kept }); toast(`${f} 원칙을 저장했어요. 다음에도 불러옵니다.`);
});
const chosenAssets = () => S.assets.filter((a) => S.picked.has(a.id));

async function addAssets(jobs) {
  let ok = 0, bad = 0;
  for (const job of jobs) {
    try {
      const { meta, data } = await toAsset(await job.get(), job.name);
      await store.set({ ['asset:' + meta.id]: data, assets: [meta, ...S.assets] });
      S.assets.unshift(meta); S.images[meta.id] = data; S.picked.add(meta.id); ok++;
    } catch (e) { console.warn(job.name, e); bad++; }
  }
  drawAssets();
  toast(`소재 ${ok}개를 담았어요.${bad ? ` ${bad}개는 가져오지 못했어요.` : ''}`);
}
function drawAssets() {
  $('assetN').textContent = S.assets.length ? `${S.assets.length}개 중 ${chosenAssets().length}개 선택` : '';
  $('assetTools').hidden = !S.assets.length;
  $('assets').replaceChildren(...(S.assets.length ? S.assets.map((a) => h('div', { className: 'tile' },
    h('button', { className: 'pic', title: a.name, aria: { pressed: S.picked.has(a.id), label: a.name }, onclick: () => { S.picked.has(a.id) ? S.picked.delete(a.id) : S.picked.add(a.id); drawAssets(); } }, h('img', { src: S.images[a.id], alt: '' })),
    h('div', {}, h('button', { textContent: a.kind === 'bg' ? '배경' : '요소', title: '눌러서 요소/배경 바꾸기', onclick: async () => { a.kind = a.kind === 'bg' ? 'el' : 'bg'; await store.set({ assets: S.assets }); drawAssets(); } }),
      h('button', { textContent: '삭제', aria: { label: a.name + ' 삭제' }, onclick: async () => {
        S.assets = S.assets.filter((x) => x !== a); S.picked.delete(a.id); delete S.images[a.id];
        await store.set({ assets: S.assets }); await store.remove('asset:' + a.id); drawAssets(); drawHistory();
      } }))))
    : [h('p', { className: 'empty', style: 'grid-column:1/-1', textContent: '소재가 없어도 시안을 만들 수 있어요. 자리만 표시됩니다.' })]));
}
on('scan', async () => {
  const tab = await activeTab();
  let host = ''; try { host = new URL(tab.url).hostname; } catch { /* 주소를 볼 수 없는 탭 */ }
  if (!/(^|\.)miricanvas\.com$/.test(host)) throw new Error('미리캔버스에서 내 요소가 보이는 화면을 먼저 열어 주세요.');
  const res = await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, func: scanPage });
  const seen = new Set(), list = res.flatMap((r) => r.result ?? []).filter((x) => allowed(x.url) && !seen.has(x.url) && seen.add(x.url));
  if (!list.length) throw new Error('이 화면에서 이미지를 찾지 못했어요. 목록이 보이게 스크롤한 뒤 다시 눌러 주세요.');
  const picked = new Set();
  const count = h('span', { textContent: '담을 소재를 고르세요.' });
  const add = btn('고른 소재 담기', async () => {
    const items = list.filter((x) => picked.has(x.url));
    if (!items.length) throw new Error('담을 소재를 골라 주세요.');
    const origins = extraOrigins(items.map((x) => x.url));
    // 이미지 서버가 미리캔버스 주소가 아니면 Chrome이 허용 여부를 묻는다
    if (origins.length && !(await chrome.permissions.request({ origins }))) throw new Error('이미지 서버 접근을 허용해야 담을 수 있어요.');
    await addAssets(items.map((x) => ({ name: x.name, get: () => download(x.url) })));
    $('scanned').replaceChildren();
  }, 'primary');
  $('scanned').replaceChildren(h('div', { className: 'card' }, h('h3', { textContent: `화면에서 찾은 이미지 ${list.length}개` }),
    h('p', { className: 'note', textContent: '화면에 보이는 이미지를 모두 찾습니다. 본인이 등록한 소재만 골라 주세요.' }), count,
    h('div', { className: 'tiles' }, list.map((x) => {
      const b = h('button', { className: 'pic', title: x.name, aria: { pressed: 'false', label: x.name || '이름 없는 이미지' } }, h('img', { src: x.url, alt: '', loading: 'lazy' }));
      b.onclick = () => { picked.has(x.url) ? picked.delete(x.url) : picked.add(x.url); b.setAttribute('aria-pressed', picked.has(x.url)); count.textContent = `${picked.size}개 선택`; };
      return h('div', { className: 'tile' }, b);
    })), h('div', { className: 'row' }, add, btn('닫기', () => $('scanned').replaceChildren(), 'quiet'))));
});
$('file').onclick = () => $('files').click();
$('files').onchange = async (e) => { const f = [...e.target.files]; e.target.value = ''; await addAssets(f.map((x) => ({ name: x.name.replace(/\.[^.]+$/, ''), get: async () => x }))); };
on('allAssets', () => { S.assets.forEach((a) => S.picked.add(a.id)); drawAssets(); });
on('noAssets', () => { S.picked.clear(); drawAssets(); });

const urls = [];
const nameOf = (d) => (d.page ? PAGES[d.page] : d.content ? '표지' : `${d.rank ? d.rank + '순위 ' : ''}${LAYOUTS[d.layout].name} · ${d.palette.name}`);
function shots(designs) {
  return h('div', { className: 'shots' }, designs.map((d) => {
    const url = URL.createObjectURL(new Blob([draw(d, S.images)], { type: 'image/svg+xml' })), name = nameOf(d); urls.push(url);
    return h('button', { onclick: () => { S.view = d; const img = $('viewer').querySelector('img'); img.src = url; img.alt = `${d.title} 시안`; $('viewer').showModal(); }, aria: { label: name + ' 크게 보기' } }, h('img', { src: url, alt: '' }), h('span', { textContent: name }));
  }));
}
async function savePng(d) {
  const f = FORMATS[d.format], deck = d.deck ?? d.title;
  const tail = d.content ? `_${d.rank ? d.rank + '순위_' : ''}${String(d.no ?? 1).padStart(2, '0')}_${nameOf(d)}` : '_시안';
  saveFile(await svgToPng(draw(d, S.images), f.w, f.h), `${deck}${tail}.png`);
}
/** 표지와 속지 5장을 한 묶음으로 보여 준다 */
function sets(designs) {
  return designs.map((d, i) => {
    const pages = deckOf(d);
    return h('div', { className: 'card' }, h('h3', { textContent: `${d.rank ? d.rank + '순위' : i + 1 + '번'} 세트: ${LAYOUTS[d.layout].name} · ${d.palette.name}` }), shots(pages),
      h('div', { className: 'row' }, btn(`세트 ${pages.length}장 모두 저장`, async () => { for (const p of pages) { await savePng(p); await new Promise((ok) => setTimeout(ok, 250)); } toast(`${pages.length}장을 저장했어요.`); }),
        btn('세트 문구 복사', () => copy(pages.map((p) => `■ ${nameOf(p)}\n${pageText(p)}`).join('\n\n'), '세트 문구를 복사했어요.'))));
  });
}
function showBatch(b) {
  urls.splice(0).forEach((u) => URL.revokeObjectURL(u));
  S.shown = b;
  $('result').replaceChildren(...[h('h2', { textContent: b.picks ? '추천 레이아웃' : '완성한 시안' }), h('p', { className: 'note', textContent: '눌러서 크게 보고 저장할 수 있어요. 배치만 참고하고 미리캔버스에서 내 그림과 문구로 완성하세요.' }), b.picks && h('ol', { className: 'picks card', start: (b.range?.start ?? 0) + 1 }, b.picks.map((x) => h('li', {}, h('b', { textContent: x.name }), ' — ' + x.why.join(', ')))), ...(b.designs[0].content ? sets(b.designs) : [shots(b.designs)]),
    b.range && h('div', { className: 'row main' }, btn(`다른 배치 보기 (전체 ${b.range.total}종 중 ${b.range.start + 1}~${b.range.start + b.picks.length}위)`, () => suggest(b.range.start + PAGE)))].filter(Boolean));
  $('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
async function keep(designs, by, picks, range) {
  const b = { id: crypto.randomUUID(), at: new Date().toISOString(), by, designs, picks, range };
  S.history = [b, ...S.history].slice(0, 50);
  await store.set({ history: S.history }); drawHistory(); showBatch(b);
}
function drawHistory() {
  $('histN').textContent = S.history.length ? `최근 ${S.history.length}개` : '';
  $('history').replaceChildren(...(S.history.length ? S.history.map((b) => h('div', { className: 'card' }, h('h3', { textContent: b.designs[0].title.replace(/\n/g, ' ') }),
    h('p', { className: 'meta', textContent: `${new Date(b.at).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' })} · ${b.designs[0].format} ${b.designs.length}${b.designs[0].content ? '세트' : '개'} · ${b.by}` }),
    h('div', { className: 'row' }, btn('다시 열기', () => showBatch(b)), btn('삭제', async () => { S.history = S.history.filter((x) => x !== b); await store.set({ history: S.history }); drawHistory(); if (S.shown === b) $('result').replaceChildren(); }, 'quiet'))))
    : [h('p', { className: 'empty', textContent: '만든 시안이 여기에 남아요.' })]));
}
const PAGE = 3;
/** start번째 추천부터 3개를 시안으로 만든다. 끝까지 보면 처음으로 돌아간다 */
function suggest(start) {
  const v = input(), a = chosenAssets(), ids = (k) => a.filter((x) => x.kind === k).map((x) => x.id);
  if (start >= v.picks.length) start = 0;
  const picks = v.picks.slice(start, start + PAGE), palettes = palettesFor(v.topic, v.rules);
  const ppt = v.format === '발표자료';
  const designs = drafts({ ...v, layouts: picks.map((x) => x.id), palettes, els: ids('el'), bgs: ids('bg'), from: start }, crypto.getRandomValues(new Uint32Array(1))[0], ppt ? 1 : 2);
  for (const d of designs) Object.assign(d, { subject: v.subject, topic: v.topic });
  if (ppt) for (const d of designs) d.content = contentFor(v.title, v.toc);
  return keep(designs, '규칙 추천', picks.map(({ name, why }) => ({ name, why })), { start, total: v.picks.length });
}
on('make', () => suggest(0));
// 요청문을 만들 때의 소재 번호를 기억해, 나중에 선택이 바뀌어도 답변과 어긋나지 않게 한다
async function copyPrompt() {
  const v = input(), assets = chosenAssets();
  await copy(aiPrompt({ ...v, topic: TOPICS[v.topic], layouts: v.picks.slice(0, 5).map((x) => x.id), assets }), '요청문을 복사했어요. AI 대화창에 붙여넣으세요.');
  S.asked = { format: v.format, title: v.title, subject: v.subject, topic: v.topic, assets: assets.map(({ id, kind, name }) => ({ id, kind, name })) };
  await store.set({ asked: S.asked });
}
on('copyAi', copyPrompt);
document.querySelectorAll('[data-ai]').forEach((b) => { b.onclick = () => run(b, async () => { await copyPrompt(); await chrome.tabs.create({ url: b.dataset.ai }); }); });
on('sheet', async () => {
  const a = (S.asked?.assets ?? chosenAssets()).filter((x) => S.images[x.id]);
  if (S.asked && a.length !== S.asked.assets.length) throw new Error('삭제한 소재가 있어요. 요청문을 다시 복사해 주세요.');
  if (!a.length) throw new Error('소재를 고르고 요청문을 먼저 복사해 주세요.');
  saveFile(await numberSheet(a, S.images), '소재번호표.png');
});
// AI가 제목을 바꿨으면 요청할 때의 주제 대신 바뀐 제목으로 이름을 만든다
const sameTitle = (a, b) => !!b && a.replace(/\s+/g, '') === b.replace(/\s+/g, '');
on('useAi', async () => {
  const text = $('answer').value.trim();
  if (!text) throw new Error('AI 답변을 붙여넣어 주세요.');
  const designs = parseAi(text, S.asked ?? { format: $('format').value, assets: [] }).map(({ pages, ...d }) => ({ ...d, ...(sameTitle(d.title, S.asked?.title) && { subject: S.asked.subject, topic: S.asked.topic }), ...(d.format === '발표자료' && { content: cleanContent(pages, d.title) }) }));
  await keep(designs, 'AI 구독');
  $('answer').value = '';
});

on('close', () => $('viewer').close());
on('text', () => copy(pageText(S.view), '문구를 복사했어요.'));
on('colors', () => { const p = S.view.palette; return copy(`배경 ${p.bg}\n글자 ${p.ink}\n강조 ${p.accent}\n보조 ${p.soft}`, '색상 코드를 복사했어요.'); });
on('png', () => savePng(S.view));

// ── 규격 검사
$('cType').append(...[...Object.keys(SPEC), '그 밖의 유형'].map((t) => h('option', { value: t, textContent: t })));
let images = [];
function drawImages() {
  $('cImages').replaceChildren(...(images.length ? [`이미지 ${images.length}장을 읽었어요. `, 'BarcodeDetector' in window ? '' : '이 PC의 Chrome은 QR 자동 찾기를 지원하지 않아 눈으로 확인해야 해요. ', btn('비우기', () => { images = []; drawImages(); }, 'quiet')] : []));
}
on('cTab', async () => { $('cUrl').value = (await activeTab())?.url ?? ''; });
$('cPick').onclick = () => $('cFiles').click();
$('cFiles').onchange = (e) => {
  const files = [...e.target.files]; e.target.value = '';
  return run($('cPick'), async () => {
    const detector = 'BarcodeDetector' in window ? new BarcodeDetector() : null, list = [];
    for (const f of files) {
      let bmp; try { bmp = await createImageBitmap(f); } catch { throw new Error(`${f.name}을 열 수 없어요.`); }
      const code = detector ? (await detector.detect(bmp).catch(() => [])).length > 0 : false;
      list.push({ name: f.name, w: bmp.width, h: bmp.height, code }); bmp.close();
    }
    images = list; if (list.length) $('cPages').value = list.length; drawImages();
  });
};
on('cClean', () => { $('cName').value = cleanName($('cName').value); $('cKeys').value = cleanKeywords(splitKeywords($('cKeys').value)).join(', '); toast('금지어와 중복을 뺐어요. 말이 자연스러운지 봐 주세요.'); });
const source = (id) => h('a', { href: SOURCES[id][1], target: '_blank', rel: 'noopener', textContent: `근거: ${SOURCES[id][0]}` });
on('cRun', () => {
  const num = (id) => Number($(id).value) || 0, print = $('cPrint').checked;
  const res = inspect({ type: $('cType').value, w: num('cW'), h: num('cH'), pages: num('cPages') || 1, variants: num('cVar') || 1, url: $('cUrl').value.trim(), name: $('cName').value,
    keywords: splitKeywords($('cKeys').value), text: $('cText').value, person: $('cPerson').checked, print, images });
  const of = (l) => res.filter((x) => x.level === l), fix = of('fix'), look = of('look'), ok = of('ok'), eye = EYE.filter((x) => !x.print || print);
  const group = (title, list, cls = '') => list.length > 0 && h('div', { className: 'card ' + cls }, h('h3', { textContent: `${title} ${list.length}개` }),
    h('ul', { className: 'items' }, list.map((x) => h('li', {}, h('b', { textContent: x.title }), h('p', { textContent: x.how }), source(x.src)))));
  const left = h('h3', {}), boxes = [];
  const count = () => { const n = boxes.filter((b) => !b.checked).length; left.textContent = n ? `눈으로 확인할 것 ${n}개 남음` : '눈으로 확인할 것을 모두 마쳤어요'; };
  const list = h('ul', { className: 'items' }, eye.map((x) => { const box = h('input', { type: 'checkbox', onchange: count }); boxes.push(box); return h('li', {}, h('label', {}, box, x.title), h('p', { textContent: '아니라면: ' + x.how }), source(x.src)); }));
  count();
  $('cResult').replaceChildren(...[h('h2', { textContent: fix.length ? `고칠 것이 ${fix.length}개 있어요` : '자동 검사에서 고칠 것은 없어요' }), group('고칠 것', fix, 'fixes'), group('확인할 것', look),
    h('div', { className: 'card' }, left, h('p', { className: 'note', textContent: '에디터 안의 레이어 상태는 자동으로 읽을 수 없어요. 문서를 열고 하나씩 체크하세요.' }), list),
    ok.length > 0 && h('p', { className: 'note', textContent: '통과: ' + ok.map((x) => x.title).join(' · ') }),
    h('div', { className: 'row' }, btn('고칠 목록 복사', () => copy([...fix.map((x) => `[고칠 것] ${x.title}\n→ ${x.how}`), ...look.map((x) => `[확인] ${x.title}\n→ ${x.how}`), ...eye.filter((_, i) => !boxes[i].checked).map((x) => `[눈으로 확인] ${x.title}\n→ 아니라면: ${x.how}`)].join('\n\n'), '고칠 목록을 복사했어요.')))].filter(Boolean));
  $('cResult').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
on('toCheck', () => {
  const d = S.view, [w, hh] = SPEC[d.format].sizes[0], pages = d.page ? null : deckOf(d);
  $('cType').value = d.format; $('cW').value = w; $('cH').value = hh; $('cVar').value = 1; $('cPages').value = d.content ? 6 : 1; $('cUrl').value = '';
  $('cText').value = (pages ?? [d]).map(pageText).join('\n'); $('cKeys').value = $('tags').value;
  const subject = d.subject ?? d.deck ?? d.title;
  $('cName').value = suggestName({ subject, topic: d.topic ?? topicOf(subject), palette: d.palette });
  images = []; drawImages(); $('cResult').replaceChildren(); $('viewer').close(); open('check'); toast('시안 내용을 옮겼어요. 이름은 공식 순서(색상·느낌·주제·용도)로 만든 초안이니 디자인과 맞는지 보세요.');
});

// ── 시작
const got = await store.get(['saved', 'assets', 'history', 'asked', 'mode', 'tab', 'kept']);
S.saved = got.saved ?? []; S.assets = got.assets ?? []; S.history = got.history ?? []; S.asked = got.asked; S.kept = got.kept ?? {};
$('mode').checked = got.mode ?? true;
const blobs = await store.get(S.assets.map((a) => 'asset:' + a.id));
for (const a of S.assets) S.images[a.id] = blobs['asset:' + a.id];
$('title').value = '제목을 입력하세요'; $('sub').value = '보조 문구를 입력하세요';
changeType(); drawSaved(); drawTrend(); drawAssets(); drawHistory(); open(['trend', 'draft', 'check'].includes(got.tab) ? got.tab : 'collect');
document.body.dataset.ready = '1';
