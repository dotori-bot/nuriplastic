import { EVENTS } from './season-data.js';

const DAY = 86400000;
const day = (y, m, d) => Date.UTC(y, m - 1, d) / DAY;
export const isoDay = (n) => new Date(n * DAY).toISOString().slice(0, 10);

/** 한국시간 오전 9시에 날짜가 바뀌는 기준일. KST 09:00 = UTC 00:00 */
export const chartDay = (now = Date.now()) => Math.floor(now / DAY);

const lunarFmt = new Intl.DateTimeFormat('en-u-ca-dangi', { timeZone: 'UTC', month: 'numeric', day: 'numeric' });
const cache = new Map();

function dateIn(year, rule) {
  const key = year + rule.join();
  if (cache.has(key)) return cache.get(key);
  const [kind, a, b, c] = rule;
  let out = null;
  if (kind === 'fixed') out = day(year, a, b);
  if (kind === 'nth') {
    const first = day(year, a, 1);
    const wd = new Date(first * DAY).getUTCDay();
    out = first + ((c - wd + 7) % 7) + (b - 1) * 7;
  }
  if (kind === 'lunar') {
    const start = day(year, 1, 1);
    for (let i = 0; i < 366 && out === null; i++) {
      if (lunarFmt.format((start + i) * DAY) === `${a}/${b}`) out = start + i;
    }
  }
  if (kind === 'easter') {
    const g = year % 19, k = Math.floor(year / 100), h = (k - Math.floor(k / 4) - Math.floor((8 * k + 13) / 25) + 19 * g + 15) % 30;
    const i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11));
    const j = (year + Math.floor(year / 4) + i + 2 - k + Math.floor(k / 4)) % 7;
    const l = i - j, m = 3 + Math.floor((l + 40) / 44);
    out = day(year, m, l + 28 - 31 * Math.floor(m / 4));
  }
  cache.set(key, out);
  return out;
}

export function nextDate(rule, today) {
  if (rule[0] === 'always') return null;
  const y = new Date(today * DAY).getUTCFullYear();
  return [y, y + 1].map((n) => dateIn(n, rule)).find((d) => d !== null && d >= today) ?? null;
}

/** 행사까지 남은 날 → 제작 시기 점수. 30~50일 전이 100점 */
export function timing(left) {
  if (left === null) return { score: 50, label: '상시', tone: 'always' };
  const line = (x0, y0, x1, y1) => y0 + ((left - x0) / (x1 - x0)) * (y1 - y0);
  if (left < 10) return { score: line(0, 5, 10, 35), label: '늦음', tone: 'late' };
  if (left < 30) return { score: line(10, 35, 30, 95), label: '마감 임박', tone: 'soon' };
  if (left <= 50) return { score: 100, label: '지금 제작', tone: 'gold' };
  if (left <= 90) return { score: line(50, 98, 90, 45), label: '준비 시작', tone: 'prep' };
  return { score: Math.max(0, line(90, 45, 200, 0)), label: '여유', tone: 'far' };
}

const grade = (s) => (s >= 90 ? 'S' : s >= 75 ? 'A' : s >= 55 ? 'B' : 'C');

export function rankOn(today) {
  const all = [];
  for (const [event, rule, weight, items] of EVENTS) {
    const date = nextDate(rule, today);
    const left = date === null ? null : date - today;
    const t = timing(left);
    items.forEach(([keyword, type, title, sub, tags, tip], i) => {
      const score = t.score * 0.7 + weight * 0.3 - i * 1.5;
      all.push({ keyword, type, title, sub, tip, tags: tags.split(','), event, left,
        date: date === null ? null : isoDay(date), label: t.label, tone: t.tone, score, grade: grade(score) });
    });
  }
  all.sort((a, b) => b.score - a.score || a.keyword.localeCompare(b.keyword, 'ko'));
  all.forEach((x, i) => { x.rank = i + 1; });
  return all;
}

export function chart(today = chartDay(), days = 30, top = 20) {
  const past = [];
  for (let i = days - 1; i >= 0; i--) past.push(new Map(rankOn(today - i).map((x) => [x.keyword, x.rank])));
  return rankOn(today).map((x) => {
    const history = past.map((m) => m.get(x.keyword));
    const before = history.at(-2);
    let streak = 0;
    for (let i = history.length - 1; i >= 0 && history[i] <= top; i--) streak++;
    return { ...x, history, streak, isNew: before > top && x.rank <= top, delta: before - x.rank };
  });
}
