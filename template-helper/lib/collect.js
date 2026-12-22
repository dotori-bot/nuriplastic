// 미리캔버스 공개 페이지에서 템플릿 태그를 읽는 부분

const LISTS = new Set(['pages', 'type']);

export function pageKind(url) {
  let u;
  try { u = new URL(url); } catch { return null; }
  if (u.protocol !== 'https:' || u.hostname !== 'www.miricanvas.com') return null;
  const p = u.pathname.split('/').filter(Boolean);
  if (/^[a-z]{2}$/.test(p[0] || '')) p.shift();
  if (p[0] === 'templates' && p.length === 3 && !LISTS.has(p[1])) return 'detail';
  if (p[0] === 'template' && p.length === 3) return 'search';
  return null;
}

function nextData(html) {
  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) return null;
  try { return JSON.parse(m[1]); } catch { return null; }
}

export const uniq = (list) =>
  [...new Set(list.map((s) => String(s).trim().replace(/^#/, '')).filter(Boolean))];

export function parseDetail(html) {
  const queries = nextData(html)?.props?.pageProps?.dehydratedState?.queries ?? [];
  const d = queries.find((q) => q.queryKey?.[0] === 'template' && q.queryKey?.[1] === 'detail')?.state?.data;
  if (!d?.title) return null;
  const types = queries.find((q) => q.queryKey?.[0] === 'getTemplateTypesByIdList')?.state?.data;
  const tags = uniq(Array.isArray(d.keywordList) ? d.keywordList : String(d.keywords ?? '').split('|'));
  return {
    id: String(d.idx),
    title: d.title,
    type: (Array.isArray(types) && types[0]?.title) || d.templateTypeIdList?.[0] || '',
    pages: d.pageList?.length ?? 1,
    tags,
  };
}

export function parseSearch(html) {
  const data = nextData(html);
  const queries = data?.props?.pageProps?.dehydratedState?.queries;
  if (!queries) return null;
  const related = [];
  const titles = new Map();
  for (const q of queries) {
    const body = q.state?.data?.data;
    if (q.queryKey?.[1] === 'related_term_list') related.push(...(body?.relatedSearchTermList ?? []));
    if (q.queryKey?.[1] === 'page_recommend_list' || q.queryKey?.[1] === 'search') {
      for (const t of body?.list ?? []) if (t?.title) titles.set(t.idx, t.title);
    }
  }
  const words = countWords([...titles.values()]);
  return { keyword: data.query?.keyword ?? '', related: uniq(related), words, count: titles.size };
}

export function countWords(titles) {
  const n = new Map();
  for (const t of titles) {
    for (const w of new Set(t.split(/[\s,·/()]+/).filter((x) => x.length > 1))) n.set(w, (n.get(w) ?? 0) + 1);
  }
  return [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ko')).slice(0, 20);
}

export function tagRanking(saved) {
  const n = new Map();
  for (const s of saved) for (const t of new Set(s.tags)) n.set(t, (n.get(t) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ko'));
}

export function toCsv(saved) {
  // 엑셀이 = + - @ 로 시작하는 칸을 수식으로 실행하지 않도록 막는다
  const cell = (v) => `"${String(v).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
  const rows = saved.map((s) => [s.title, s.type, s.tags.join(', '), s.url, s.savedAt.slice(0, 10)]);
  return '\ufeff' + [['제목', '종류', '태그', '주소', '저장일'], ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
}
