import { pageKind, parseDetail, parseSearch, tagRanking, toCsv } from './lib/collect.js';
import { TYPES } from './lib/season-data.js';
import { chart, chartDay, isoDay } from './lib/trend.js';
import { FORMATS, LAYOUTS, aiPrompt, drafts, parseAi, render } from './lib/design.js';
import { allowed, download, extraOrigins, numberSheet, scanPage, svgToPng, toAsset } from './lib/assets.js';

const $ = (id) => document.getElementById(id);
const h = (tag, props = {}, ...kids) => {
  const { aria, ...rest } = props, el = Object.assign(document.createElement(tag), rest);
  for (const [k, v] of Object.entries(aria ?? {})) el.setAttribute('aria-' + k, v);
  el.append(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false));
  return el;
};
const store = chrome.storage.local;
const S = { saved: [], assets: [], history: [], picked: new Set(), images: {}, type: '전체', shown: null, view: null };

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
  for (const n of ['collect', 'trend', 'draft']) { $(n).hidden = n !== name; $('t-' + n).setAttribute('aria-selected', n === name); $('t-' + n).tabIndex = n === name ? 0 : -1; }
  store.set({ tab: name });
}
document.querySelectorAll('nav button').forEach((b, i, all) => {
  b.onclick = () => open(b.id.slice(2));
  b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = all[(i + d + 3) % 3]; n.click(); n.focus(); } };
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
  $('types').replaceChildren(...['전체', ...TYPES].map((t) => h('button', { textContent: t, aria: { pressed: S.type === t }, onclick: () => { S.type = t; drawTrend(); } })));
  const rows = chart(today).filter((x) => S.type === '전체' || x.type === S.type).slice(0, 20);
  $('chart').replaceChildren(...rows.map((x) => h('li', { className: 'card' },
    h('div', { className: 'rank' }, String(x.rank), h('small', { textContent: x.isNew ? 'NEW' : x.delta > 0 ? `▲${x.delta}` : x.delta < 0 ? `▼${-x.delta}` : '변동 없음' })),
    h('div', {}, h('h3', { textContent: x.keyword }),
      h('p', { className: 'meta' }, h('span', { className: 'badge ' + x.tone, textContent: x.label }), ` ${x.grade}등급 · ${x.type} · ${x.left === null ? '1년 내내' : `${x.event} D-${x.left} (${x.date})`}${x.streak ? ` · ${x.streak >= 30 ? '30일 이상' : x.streak + '일'} 연속` : ''}`),
      h('div', { textContent: x.tip }), h('p', { className: 'meta', textContent: x.tags.map((t) => '#' + t).join(' ') }), spark(x.history),
      h('div', { className: 'row' }, btn('시안 만들기', () => startDraft({ title: x.title, sub: x.sub, format: x.type, tags: x.tags }), 'primary'),
        btn('태그 복사', () => copy(x.tags.join(', '), '태그를 복사했어요.')),
        btn('미리캔버스 검색', () => chrome.tabs.create({ url: 'https://www.miricanvas.com/ko/template/all-types/' + encodeURIComponent(x.event === '상시 수요' ? x.keyword : x.tags[0]) })))))));
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && drawnDay !== chartDay()) drawTrend(); });

// ── 참고템플릿
$('format').append(...TYPES.map((t) => h('option', { value: t, textContent: `${t} (${FORMATS[t].w}×${FORMATS[t].h})` })));
function startDraft({ title, sub, format, tags }) {
  if (format) $('format').value = format;
  if (title) { $('title').value = title; $('sub').value = sub ?? ''; }
  $('tags').value = tags.slice(0, 20).join(', ');
  open('draft'); scrollTo(0, 0); $('title').focus();
}
const input = () => {
  const title = $('title').value.trim();
  if (!title) { $('title').focus(); throw new Error('제목을 입력해 주세요.'); }
  return { title, sub: $('sub').value.trim(), format: $('format').value, tags: $('tags').value.split(',').map((t) => t.trim()).filter(Boolean) };
};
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
function shots(designs) {
  return h('div', { className: 'shots' }, designs.map((d) => {
    const url = URL.createObjectURL(new Blob([render(d, S.images)], { type: 'image/svg+xml' })); urls.push(url);
    const name = `${LAYOUTS[d.layout].name} · ${d.palette.name}`;
    return h('button', { onclick: () => { S.view = d; const img = $('viewer').querySelector('img'); img.src = url; img.alt = `${d.title} 시안`; $('viewer').showModal(); }, aria: { label: name + ' 크게 보기' } }, h('img', { src: url, alt: '' }), h('span', { textContent: name }));
  }));
}
function showBatch(b) {
  urls.splice(0).forEach((u) => URL.revokeObjectURL(u));
  S.shown = b;
  $('result').replaceChildren(h('h2', { textContent: '완성한 시안' }), h('p', { className: 'note', textContent: '눌러서 크게 보고 저장할 수 있어요. 배치를 참고해 미리캔버스에서 완성하세요.' }), shots(b.designs));
  $('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
async function keep(designs, by) {
  const b = { id: crypto.randomUUID(), at: new Date().toISOString(), by, designs };
  S.history = [b, ...S.history].slice(0, 50);
  await store.set({ history: S.history }); drawHistory(); showBatch(b);
}
function drawHistory() {
  $('histN').textContent = S.history.length ? `최근 ${S.history.length}개` : '';
  $('history').replaceChildren(...(S.history.length ? S.history.map((b) => h('div', { className: 'card' }, h('h3', { textContent: b.designs[0].title.replace(/\n/g, ' ') }),
    h('p', { className: 'meta', textContent: `${new Date(b.at).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' })} · ${b.designs[0].format} ${b.designs.length}개 · ${b.by}` }),
    h('div', { className: 'row' }, btn('다시 열기', () => showBatch(b)), btn('삭제', async () => { S.history = S.history.filter((x) => x !== b); await store.set({ history: S.history }); drawHistory(); if (S.shown === b) $('result').replaceChildren(); }, 'quiet'))))
    : [h('p', { className: 'empty', textContent: '만든 시안이 여기에 남아요.' })]));
}
on('make', () => {
  const v = input(), a = chosenAssets(), ids = (k) => a.filter((x) => x.kind === k).map((x) => x.id);
  return keep(drafts({ ...v, els: ids('el'), bgs: ids('bg') }, crypto.getRandomValues(new Uint32Array(1))[0]), '자동 배치');
});
// 요청문을 만들 때의 소재 번호를 기억해, 나중에 선택이 바뀌어도 답변과 어긋나지 않게 한다
async function copyPrompt() {
  const v = input(), assets = chosenAssets();
  await copy(aiPrompt({ ...v, assets }), '요청문을 복사했어요. AI 대화창에 붙여넣으세요.');
  S.asked = { format: v.format, assets: assets.map(({ id, kind, name }) => ({ id, kind, name })) };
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
on('useAi', async () => {
  const text = $('answer').value.trim();
  if (!text) throw new Error('AI 답변을 붙여넣어 주세요.');
  await keep(parseAi(text, S.asked ?? { format: $('format').value, assets: [] }), 'AI 구독');
  $('answer').value = '';
});

on('close', () => $('viewer').close());
on('text', () => copy([S.view.title, S.view.sub, ...S.view.body, S.view.cta].filter(Boolean).join('\n'), '문구를 복사했어요.'));
on('colors', () => { const p = S.view.palette; return copy(`배경 ${p.bg}\n글자 ${p.ink}\n강조 ${p.accent}\n보조 ${p.soft}`, '색상 코드를 복사했어요.'); });
on('png', async () => { const f = FORMATS[S.view.format]; saveFile(await svgToPng(render(S.view, S.images), f.w, f.h), `${S.view.title}_시안.png`); });

// ── 시작
const got = await store.get(['saved', 'assets', 'history', 'asked', 'mode', 'tab']);
S.saved = got.saved ?? []; S.assets = got.assets ?? []; S.history = got.history ?? []; S.asked = got.asked;
$('mode').checked = got.mode ?? true;
const blobs = await store.get(S.assets.map((a) => 'asset:' + a.id));
for (const a of S.assets) S.images[a.id] = blobs['asset:' + a.id];
$('title').value = '제목을 입력하세요'; $('sub').value = '보조 문구를 입력하세요';
drawSaved(); drawTrend(); drawAssets(); drawHistory(); open(['trend', 'draft'].includes(got.tab) ? got.tab : 'collect');
document.body.dataset.ready = '1';
